#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const workspaceRoot = path.resolve(projectRoot, "..", "..");
const baselineZip = path.join(workspaceRoot, "02-baselines", "content-factory-baseline-v0.1.0.zip");
const outputFile = path.join(workspaceRoot, "12-publish", "content-factory-universal-agent-packet.md");

function runCommand(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk.toString(); });
    child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(stderr || stdout || `Command failed: ${command}`));
    });
  });
}

async function expandZip(zipPath) {
  const dest = path.join(os.tmpdir(), `content-factory-packet-${Date.now()}`);
  await fs.mkdir(dest, { recursive: true });
  await runCommand("powershell.exe", [
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-Command",
    `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`
  ]);
  return dest;
}

async function tryRead(filePath) {
  return fs.readFile(filePath, "utf8");
}

async function main() {
  const baselineExists = await fs.access(baselineZip).then(() => true).catch(() => false);
  if (!baselineExists) {
    throw new Error(`Baseline zip not found: ${baselineZip}`);
  }

  const extracted = await expandZip(baselineZip);
  const protocol = await tryRead(path.join(projectRoot, "workflow", "universal-agent-protocol.md"));
  const masterPrompt = await tryRead(path.join(projectRoot, "workflow", "universal-agent-master-prompt.md"));
  const contracts = await tryRead(path.join(projectRoot, "schemas", "module-contracts.json"));

  const packet = `# Content Factory Universal Agent Packet

This packet is designed for any text-based AI:

- Codex
- Claude Code
- Cursor
- Qwen
- Doubao
- any future autonomous text agent

If the agent can read text instructions and produce structured output, it can follow this workflow.

## Governing Protocol

${protocol}

## Master Prompt

${masterPrompt}

## Module Contracts

\`\`\`json
${contracts.trim()}
\`\`\`

## Baseline Contents

The following baseline files should be treated as source-of-truth references:

- README.md
- docs/CONSTITUTION.md
- docs/MODULES.md
- docs/ROADMAP.md
- docs/ACCEPTANCE.md
- prompts/01-router.md
- prompts/02-retriever.md
- prompts/03-pattern-extractor.md
- prompts/04-planner.md
- prompts/05-writer.md
- prompts/06-checker-auditor.md
- tasks/TASK-20260311-001.md
- handoffs/HANDOFF-TO-CODEX.md
- eval/METRICS.md

## How To Use

1. Give the agent this packet.
2. Give the agent a user intent JSON.
3. Require the agent to return the six stage outputs in order.
4. Require explicit source tracing and audit escalation when quality is weak.

## Runtime Expectation

Any executor may implement the workflow differently, but the stage order, contracts, and quality rules must remain stable.
`;

  await fs.mkdir(path.dirname(outputFile), { recursive: true });
  await fs.writeFile(outputFile, packet, "utf8");
  console.log(`Wrote universal agent packet: ${outputFile}`);
}

main().catch((error) => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
