import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildPrunePlan, detectActiveGate, parseArgs, runCleanup } from "./docker-disk-cleanup-core.mjs";

test("parseArgs defaults to audit and current workspace", () => {
  const options = parseArgs([]);
  assert.equal(options.command, "audit");
  assert.equal(options.dryRun, false);
  assert.ok(options.workspace);
});

test("detectActiveGate identifies running gate-like containers", () => {
  assert.equal(
    detectActiveGate([{ Names: "repo-pr-gate-review-1", State: "running", Status: "Up 2 minutes" }]),
    true
  );
  assert.equal(
    detectActiveGate([{ Names: "postgres-dev", State: "running", Status: "Up 2 hours" }]),
    false
  );
});

test("active gate mode adds age filters to image and builder prune", () => {
  const plan = buildPrunePlan({
    activeGateMode: true,
    ageFilter: "1h",
    skipVolumes: false,
    volumeAllSupported: true
  });
  const image = plan.find((step) => step.id === "image-prune");
  const builder = plan.find((step) => step.id === "builder-prune");
  assert.equal(image.type, "command");
  assert.equal(builder.type, "command");
  assert.deepEqual(image.args, ["image", "prune", "-a", "--filter", "until=1h", "-f"]);
  assert.deepEqual(builder.args, ["builder", "prune", "-a", "--filter", "until=1h", "-f"]);
});

test("skip volumes replaces volume prune with a skip step", () => {
  const plan = buildPrunePlan({
    activeGateMode: false,
    ageFilter: "1h",
    skipVolumes: true,
    volumeAllSupported: true
  });
  assert.equal(plan.some((step) => step.id === "volume-attachment-check"), false);
  assert.equal(plan.find((step) => step.id === "volume-prune").type, "skip");
});

/**
 * @typedef {{exitCode?: number, stdout?: string, stderr?: string}} Reply
 * @typedef {{args?: string[], all?: boolean, list?: Reply, lookup?: () => Reply, prune?: Reply}} Scenario
 * @param {import("node:test").TestContext} t
 * @param {Scenario} options
 */
async function simulate(t, { args = ["cleanup"], all = true, list, lookup, prune }) {
  const reportDir = await mkdtemp(join(tmpdir(), "cleanup-test-"));
  t.after(() => rm(reportDir, { recursive: true, force: true }));
  const calls = [];
  const runner = async (command, argv) => {
    const result = { command, args: argv, exitCode: 0, stdout: "", stderr: "" };
    if (command !== "docker") return result;
    const query = argv.join(" ");
    calls.push(query);
    if (query === "volume prune --help") return { ...result, stdout: all ? "--all" : "" };
    if (query === "volume ls -qf dangling=true") return { ...result, stdout: "one\ntwo\n", ...list };
    if (argv[0] === "ps" && argv.includes("volume=two")) return { ...result, ...lookup?.() };
    if (query.startsWith("volume prune ")) return { ...result, ...prune };
    return result;
  };
  const report = await runCleanup({ ...parseArgs(args), reportDir }, runner);
  const saved = JSON.parse(await readFile(report.reportPath, "utf8"));
  assert.deepEqual(saved.steps, report.steps);
  assert.deepEqual(saved.blockers, report.blockers);
  assert.equal(saved.status, report.status);
  const requests = calls.filter((call) => call.startsWith("volume prune ") && !call.includes("--help"));
  const outcomes = saved.steps.filter((step) => step.id === "volume-prune");
  return { saved, calls, requests, outcomes };
}

/** @type {Array<[string, Scenario, RegExp]>} */
const blockedCases = [
  ["a volume is attached", { lookup: () => ({ stdout: "container-id\n" }) }, /attached/],
  ["the volume list fails", { list: { exitCode: 1 } }, /volume ls/],
  ["the second inspection fails", { lookup: () => ({ exitCode: 1, stderr: "private detail" }) }, /inspection/],
  ["the second inspection throws", { lookup: () => { throw new Error("private detail"); } }, /inspection/]
];

for (const [label, response, reason] of blockedCases) {
  test(`never prune when ${label}`, async (t) => {
    const { saved, calls, requests, outcomes } = await simulate(t, response);
    assert.deepEqual(requests, []);
    assert.equal(outcomes.length, 1);
    assert.equal(outcomes[0].status, "skipped");
    assert.match(outcomes[0].reason, reason);
    assert.equal(saved.steps.find((step) => step.id === "volume-attachment-check").status, "blocked");
    assert.equal(saved.status, "completed_with_blockers");
    assert.equal(saved.blockers.length, 1);
    assert.match(saved.blockers[0], reason);
    assert.doesNotMatch(JSON.stringify(saved), /private detail/);
    assert.equal(saved.steps.at(-1).id, "final-image-prune");
    assert.equal(calls.at(-1), "system df");
  });
}

for (const all of [true, false]) {
  test(`prune once after both checks pass (all supported: ${all})`, async (t) => {
    const { saved, calls, requests, outcomes } = await simulate(t, { all });
    assert.deepEqual(requests, [all ? "volume prune -a -f" : "volume prune -f"]);
    assert.deepEqual(calls.filter((c) => c.includes("volume=")), [
      "ps -a --filter volume=one -q", "ps -a --filter volume=two -q"
    ]);
    assert.ok(calls.indexOf("ps -a --filter volume=two -q") < calls.indexOf(requests[0]));
    assert.equal(saved.status, "completed");
    assert.equal(outcomes.length, 1);
    assert.equal(outcomes[0].exitCode, 0);
  });
}

test("a failed prune is reported as an attempted command", async (t) => {
  const { saved, requests, outcomes } = await simulate(t, { prune: { exitCode: 1 } });
  assert.equal(requests.length, 1);
  assert.equal(outcomes.length, 1);
  assert.equal(outcomes[0].exitCode, 1);
  assert.equal(saved.status, "completed_with_blockers");
});

test("audit, dry run and explicit opt-out avoid volume checks and pruning", async (t) => {
  for (const args of [["audit"], ["cleanup", "--dry-run"], ["cleanup", "--skip-volumes"]]) {
    const { saved, calls, requests, outcomes } = await simulate(t, { args });
    assert.deepEqual(requests, []);
    assert.ok(!calls.some((call) => call.startsWith("volume ls") || call.includes("volume=")));
    assert.deepEqual(saved.blockers, []);
    assert.deepEqual(outcomes.map((s) => s.status), args.includes("--skip-volumes") ? ["skipped"] : []);
  }
});
