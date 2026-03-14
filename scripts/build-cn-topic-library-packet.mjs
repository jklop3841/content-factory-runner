#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const libraryRoot = path.join(projectRoot, "config", "brief-library", "cn");
const outputFile = path.join(projectRoot, "..", "..", "12-publish", "viral-brief-library-cn-practical.md");

async function main() {
  const files = (await fs.readdir(libraryRoot)).filter((name) => name.endsWith(".json")).sort();
  const sections = [];

  for (const file of files) {
    const content = await fs.readFile(path.join(libraryRoot, file), "utf8");
    sections.push(`## ${file}\n\n\`\`\`json\n${content.trim()}\n\`\`\``);
  }

  const packet = `# 中文实战 Viral Brief Library

这是一套面向中文平台的爆款选题模板库。

包含 4 个类目，每个类目 10 个具体选题模板：

- AI 工具类爆款
- 赚钱副业类爆款
- 工作流效率类爆款
- 独立开发者案例类爆款

使用方式：

1. 先把 \`viral-article-agent-packet.md\` 作为工作协议给 AI。
2. 再从这里挑一个具体选题模板。
3. 把真实事实、时间、产品名、案例名补进去。
4. 要求 AI 严格按分步协议输出，不允许直接跳成稿。

${sections.join("\n\n")}
`;

  await fs.mkdir(path.dirname(outputFile), { recursive: true });
  await fs.writeFile(outputFile, packet, "utf8");
  console.log(`Wrote CN topic library packet: ${outputFile}`);
}

main().catch((error) => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
