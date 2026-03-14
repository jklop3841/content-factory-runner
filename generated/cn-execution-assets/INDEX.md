# CN Execution Assets Index

This index helps a host agent jump from category intent to a concrete template directory.

## How To Use

1. Identify the user's content category.
2. If platform is explicit, open `PLATFORM-INDEX.md` first.
3. Choose the closest template family below.
4. Open `TEMPLATE-MAP.json`.
5. Pick the best template id.
6. Jump into that template folder and load:
   - `input-example.json`
   - `output-skeleton.json`
   - `README.md`
7. Run one self-attack loop before finalizing any generated copy.
8. Run one platform risk scan before finalizing any postable copy.

## Template Families

- `ai-tools-cn-topic-templates`
- `make-money-side-hustle-cn-topic-templates`
- `workflow-efficiency-cn-topic-templates`
- `indie-developer-case-cn-topic-templates`

## Default Rule

If the user mentions:

- AI tools, agents, automation, prompts, workflows:
  start with `ai-tools-cn-topic-templates`

- income, monetization, side hustle, service packaging:
  start with `make-money-side-hustle-cn-topic-templates`

- productivity, systems, SOP, task flow, focus, templates:
  start with `workflow-efficiency-cn-topic-templates`

- solo builders, launches, indie hackers, product lessons:
  start with `indie-developer-case-cn-topic-templates`

## Required Quality Rule

Before final copy, force the host agent to:

1. produce a first draft
2. attack the draft
3. falsify weak assumptions
4. rebuild the draft
5. audit whether the rewrite is actually stronger
6. scan for risky platform wording and rewrite if needed
