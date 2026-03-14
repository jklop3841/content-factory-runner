#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const workspaceRoot = path.resolve(projectRoot, "..", "..");
const outputFile = path.join(workspaceRoot, "12-publish", "viral-article-agent-packet.md");

async function read(filePath) {
  return fs.readFile(filePath, "utf8");
}

async function main() {
  const protocol = await read(path.join(projectRoot, "workflow", "viral-article-agent-protocol.md"));
  const masterPrompt = await read(path.join(projectRoot, "workflow", "viral-article-master-prompt.md"));
  const stageGates = await read(path.join(projectRoot, "workflow", "viral-article-stage-gates.md"));
  const contracts = await read(path.join(projectRoot, "schemas", "viral-article-contracts.json"));
  const sampleBrief = await read(path.join(projectRoot, "config", "sample-viral-brief.json"));

  const packet = `# Viral Article Agent Packet

This packet is the specialized content-factory protocol for viral article generation.

It is intended for any text-based AI that can follow multi-step instructions, including:

- Codex
- Claude Code
- Cursor agents
- Qwen
- Doubao
- other future autonomous text agents

The point is not one-shot drafting. The point is stable stepwise execution.

## Governing Protocol

${protocol}

## Master Prompt

${masterPrompt}

## Stage Gates

${stageGates}

## Contracts

\`\`\`json
${contracts.trim()}
\`\`\`

## Sample Brief

\`\`\`json
${sampleBrief.trim()}
\`\`\`

## Usage

1. Give this packet to the agent as its working protocol.
2. Give a content brief in the sample JSON shape.
3. Require the agent to return each stage in order.
4. Do not allow the agent to skip directly to the final draft.
5. Require platform-specific outputs for every requested variant.

## Completion Standard

The result is only acceptable when:

- the stages are separate
- the hook is platform-specific
- the body is not generic across variants
- claims are source-traceable
- the checker names the strongest and weakest variant
`;

  await fs.mkdir(path.dirname(outputFile), { recursive: true });
  await fs.writeFile(outputFile, packet, "utf8");
  console.log(`Wrote viral article packet: ${outputFile}`);
}

main().catch((error) => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
