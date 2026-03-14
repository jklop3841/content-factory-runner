#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const cnLibraryRoot = path.join(projectRoot, "config", "brief-library", "cn");
const outputRoot = path.join(projectRoot, "generated", "cn-execution-assets");
const publishRoot = path.join(projectRoot, "..", "..", "12-publish");

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildInputExample(category, template) {
  return {
    brief_id: `${template.id}-sample`,
    category,
    user_intent: template.title_seed,
    core_topic: template.core_topic,
    audience: template.audience,
    mode: "controlled-step",
    variants: ["xiaohongshu", "wechat", "video-script"],
    goal: template.goal,
    angle_candidates: template.angle_candidates,
    topic_facts: [
      {
        title: "请替换成真实事实标题",
        source: "请替换成真实来源",
        owner: "请替换成来源主体",
        timestamp: "YYYY-MM-DD",
        fact: "请替换成真实且可追溯的事实"
      }
    ],
    pattern_examples: [
      {
        hook: "请替换成你参考过的强开头结构",
        tension_pattern: "请替换成冲突推进方式",
        pacing: "请替换成节奏描述",
        cta_logic: "请替换成 CTA 逻辑",
        scene_entry: "请替换成具体场景切入口"
      }
    ],
    platform_rules: template.platform_rules
  };
}

function buildOutputSkeleton(template) {
  return {
    router: {
      module: "router",
      core_topic: template.core_topic,
      goal: template.goal,
      audience: template.audience,
      mode: "controlled-step",
      variants: ["xiaohongshu", "wechat", "video-script"],
      assumptions: ["如用户未补充事实，必须显式标记待验证项"]
    },
    retriever: {
      module: "retriever",
      fresh_topic_facts: [
        {
          title: "真实事实标题",
          source: "真实来源",
          owner: "来源主体",
          timestamp: "YYYY-MM-DD",
          fact: "真实事实"
        }
      ],
      traffic_logic_examples: [
        {
          hook: template.angle_candidates[0] ?? "请补 hook",
          tension_pattern: "旧方式 vs 新方式",
          pacing: "hook -> tension -> mechanism -> payoff",
          cta_logic: "收藏 / 转发 / 评论",
          scene_entry: "真实工作或生活场景"
        }
      ],
      platform_constraints: [
        { platform: "xiaohongshu", timestamp: "YYYY-MM-DD", owner: "manual", rule: template.platform_rules.xiaohongshu[0] },
        { platform: "wechat", timestamp: "YYYY-MM-DD", owner: "manual", rule: template.platform_rules.wechat[0] },
        { platform: "video-script", timestamp: "YYYY-MM-DD", owner: "manual", rule: template.platform_rules["video-script"][0] }
      ]
    },
    "pattern-extractor": {
      module: "pattern-extractor",
      reusable_logic: [
        {
          hook_mechanic: "反常识 / 冲突 / 结果前置",
          tension_pattern: "旧方式的问题被新方法解决",
          pacing_rhythm: "快开头 + 中段解释 + 结尾 CTA",
          scene_entry_method: "先给真实场景再给方法",
          cta_logic: "让用户产生收藏或转发动机"
        }
      ]
    },
    planner: {
      module: "planner",
      main_spine: [
        "开头钩子",
        "真实场景",
        "问题升级",
        "方法或机制",
        "结果或收益",
        "CTA"
      ],
      source_anchors: [
        {
          title: "请填真实事实标题",
          source: "请填来源",
          timestamp: "YYYY-MM-DD"
        }
      ],
      promise: "读者会快速理解这个主题为什么值得关注",
      payoff: "读者能得到一个明确方法、判断或行动方向",
      variant_adaptations: [
        {
          variant: "xiaohongshu",
          angle: template.angle_candidates[0] ?? "请填平台角度",
          hook_direction: "前 1 到 3 行快速抓人",
          structure_notes: template.platform_rules.xiaohongshu
        },
        {
          variant: "wechat",
          angle: template.angle_candidates[1] ?? template.angle_candidates[0] ?? "请填平台角度",
          hook_direction: "用 thesis 先立观点",
          structure_notes: template.platform_rules.wechat
        },
        {
          variant: "video-script",
          angle: template.angle_candidates[2] ?? template.angle_candidates[0] ?? "请填平台角度",
          hook_direction: "一句话 tension 先打出去",
          structure_notes: template.platform_rules["video-script"]
        }
      ]
    },
    writer: {
      module: "writer",
      drafts: [
        {
          variant: "xiaohongshu",
          title_candidates: ["标题 1", "标题 2", "标题 3"],
          hook_candidates: ["开头 1", "开头 2"],
          final_angle: template.angle_candidates[0] ?? "请填最终角度",
          body: "这里填写小红书正文",
          cta: "收藏 / 评论 / 私信 / 照着试",
          supporting_fields: {
            hashtags: ["#示例1", "#示例2"],
            cover_copy: "封面短句"
          }
        },
        {
          variant: "wechat",
          title_candidates: ["标题 1", "标题 2", "标题 3"],
          hook_candidates: ["开头 1", "开头 2"],
          final_angle: template.angle_candidates[1] ?? template.angle_candidates[0] ?? "请填最终角度",
          body: "这里填写公众号正文",
          cta: "总结 / 行动建议 / 下一步",
          supporting_fields: {
            summary: "摘要",
            section_headers: ["小标题 1", "小标题 2", "小标题 3"]
          }
        },
        {
          variant: "video-script",
          title_candidates: ["标题 1", "标题 2", "标题 3"],
          hook_candidates: ["开头 1", "开头 2"],
          final_angle: template.angle_candidates[2] ?? template.angle_candidates[0] ?? "请填最终角度",
          body: "这里填写口播稿正文",
          cta: "关注 / 收藏 / 转发 / 试一下",
          supporting_fields: {
            beat_outline: ["beat 1", "beat 2", "beat 3"],
            on_screen_text: ["屏幕字 1", "屏幕字 2"]
          }
        }
      ]
    },
    "checker-auditor": {
      module: "checker-auditor",
      quality: {
        hook_strength: "pass|warn|fail",
        platform_fit: "pass|warn|fail",
        freshness_confidence: "pass|warn|fail",
        source_traceability: "pass|warn|fail",
        originality: "pass|warn|fail",
        anti_generic_tone: "pass|warn|fail",
        promise_payoff_match: "pass|warn|fail"
      },
      issues: ["列出真实问题"],
      escalate_to_audit: false,
      strongest_variant: "xiaohongshu|wechat|video-script",
      weakest_variant: "xiaohongshu|wechat|video-script",
      recommendation: "这里填写是否需要人工复核"
    },
    summary: {
      produced: "已完成 6 阶段输出",
      remaining_validation: "事实、时间、平台规则是否最新",
      audit_recommended: false
    }
  };
}

async function main() {
  await fs.mkdir(outputRoot, { recursive: true });

  const files = (await fs.readdir(cnLibraryRoot)).filter((name) => name.endsWith(".json")).sort();
  const summarySections = [];
  let totalTemplates = 0;

  for (const file of files) {
    const categoryData = JSON.parse(await fs.readFile(path.join(cnLibraryRoot, file), "utf8"));
    const categorySlug = slugify(file.replace(/\.json$/i, ""));
    const categoryDir = path.join(outputRoot, categorySlug);
    await fs.mkdir(categoryDir, { recursive: true });

    summarySections.push(`## ${categoryData.category}`);

    for (const template of categoryData.templates) {
      totalTemplates += 1;
      const inputExample = buildInputExample(categoryData.category, template);
      const outputSkeleton = buildOutputSkeleton(template);

      const templateDir = path.join(categoryDir, template.id);
      await fs.mkdir(templateDir, { recursive: true });

      const inputPath = path.join(templateDir, "input-example.json");
      const outputPath = path.join(templateDir, "output-skeleton.json");
      const readmePath = path.join(templateDir, "README.md");

      await fs.writeFile(inputPath, `${JSON.stringify(inputExample, null, 2)}\n`, "utf8");
      await fs.writeFile(outputPath, `${JSON.stringify(outputSkeleton, null, 2)}\n`, "utf8");
      await fs.writeFile(
        readmePath,
        `# ${template.id}

## Title Seed
${template.title_seed}

## Core Topic
${template.core_topic}

## Audience
${template.audience}

## Goal
${template.goal}

## Usage
1. Fill real facts into \`input-example.json\`.
2. Feed the brief to the viral article protocol.
3. Require the agent to return outputs following \`output-skeleton.json\`.
`,
        "utf8"
      );

      summarySections.push(`- ${template.id}: ${template.title_seed}`);
    }
  }

  const publishFile = path.join(publishRoot, "viral-brief-library-cn-execution-pack.md");
  const publishContent = `# 中文实战执行包

这份执行包为 4 个类目、40 个具体选题模板生成了两种配套资产：

- 标准输入样例
- 预期输出骨架

资产目录：

\`${outputRoot.replace(/\\/g, "/")}\`

总模板数：${totalTemplates}

${summarySections.join("\n")}
`;

  await fs.mkdir(publishRoot, { recursive: true });
  await fs.writeFile(publishFile, publishContent, "utf8");
  console.log(`Generated CN execution assets in: ${outputRoot}`);
  console.log(`Wrote execution pack summary: ${publishFile}`);
}

main().catch((error) => {
  console.error(error.stack || String(error));
  process.exitCode = 1;
});
