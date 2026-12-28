import test from "node:test";
import assert from "node:assert/strict";
import { writeGitHubSummary } from "sf-augment";

test("GitHub summary writer is safe outside Actions", () => {
  assert.equal(writeGitHubSummary(["summary"], ""), false);
});
