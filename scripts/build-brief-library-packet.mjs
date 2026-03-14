#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const libraryRoot = path.join(projectRoot, "config", "brief-library");
const outputFile = path.join(projectRoot, "..", "..", "12-publish", "viral-brief-library.md");

async function main() {
  const files = (await fs.readdir(libraryRoot))
    .filter((name) => name.endsWith(".json"))
    .sort();

  const sections = [];
  for (const file of files) {
    const fullPath = path.join(libraryRoot, file);
    const content = await fs.readFile(fullPath, "utf8");
    sections.push(`## ${file}\n\n\`\`\`json\n${content.trim()}\n\`\`\``);
  }

  const packet = `# Viral Brief Library

This library contains reusable content briefs for the specialized viral article protocol.

Included categories:

- AI tools
- make-money side hustles
- workflow efficiency
- indie developer cases

Use each template as a starting brief, then fill in:

- core topic
- real facts
- platform rules
- audience
- desired payoff

${sections.join("\n\n")}
`;

  await fs.mkdir(path.dirname(outputFile), { recursive: true });
  await fs.writeFile(outputFile, packet, "utf8");
  console.log(`Wrote brief library packet: ${outputFile}`);
}

main().catch((error) => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
