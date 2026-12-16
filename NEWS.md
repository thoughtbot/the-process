## [Unreleased]

## [3.0.0] - 2026-12-16

- New `/architecture` skill: settle what a feature or critical path should
  allow, what must never happen, and what enforces it, before you slice it. It
  interviews you, then replies with a picture, the rules, and the decisions.
  It saves nothing, per
  [discussion #118](https://github.com/thoughtbot/the-process/discussions/118).
- `/build-slice` makes preparatory refactors it used to skip. It runs
  `/preparatory-refactor`'s three code searches itself instead of skimming,
  makes a move when it cuts the files the feature touches rather than when it
  scores 80, and writes tests that pin today's behavior before refactoring code
  that has none, per
  [#96](https://github.com/thoughtbot/the-process/issues/96). When it refactors,
  the refactor opens as its own draft PR and the feature PR stacks on it, so
  neither is too big to review.
- `/ship` is now `/build-slice`. Claude Code has its own `/ship`, and it
  refuses to load a personal or project skill with that name, per
  [#90](https://github.com/thoughtbot/the-process/issues/90).
- `/domain-model` no longer fires on plain Rails modeling questions, like
  STI versus a polymorphic association. It answered those with an interview
  about your business, per
  [#72](https://github.com/thoughtbot/the-process/issues/72).
- `/rubber-duck` holds back its verdict when you ask for one, and no longer
  slips it in as a problem it spotted or a leading question. Performance and
  design worries don't count as serious enough to step out of role, per
  [#75](https://github.com/thoughtbot/the-process/issues/75).
- `/understand` asks one question at a time, including its first. It used to
  ask what you think and what you're about to do in the same turn. It also
  fires on "help me understand how X works", even when X isn't built yet, per
  [#73](https://github.com/thoughtbot/the-process/issues/73).
- `/plain-english` reads a small target itself instead of sending subagents.
  Agents are for things too big to read whole, per
  [#74](https://github.com/thoughtbot/the-process/issues/74).
- `/slice --auto` is gone. The SPEC is the part worth slowing down for, so
  `/slice` always interviews you. The `## Assumptions` section went with it,
  per [#106](https://github.com/thoughtbot/the-process/issues/106). That also
  ends the `<!-- spec -->` markers that showed up as raw text outside GitHub,
  like in ClickUp, per
  [#80](https://github.com/thoughtbot/the-process/issues/80).
- `/eli5` is gone. Use `/plain-english`, which also fires on "eli5" or
  "explain like I'm 5", per
  [#109](https://github.com/thoughtbot/the-process/issues/109).
- `/pr` always works the way `/pr --auto` did: it writes a signed
  description, posts line notes, and opens a draft. The flag is gone, and so
  is the mode that waited for you to write the description. Write your own
  opener above its block instead, per
  [#105](https://github.com/thoughtbot/the-process/issues/105).
- `/build-slice` takes one readability pass after the review, as its own
  commit: names, nesting, bare numbers, rules hidden in arithmetic. It may only touch
  lines the feature added, grow the diff by 5 lines at most, and leave tests
  alone. The script checks that with `git diff --numstat` and a suite run, and
  undoes the commit if it doesn't hold. The PR says what happened.
- `/slice` is a guided interview. It asks what you'd lose without each part
  and lets you make the cuts, then builds the SPEC with you a section at a
  time: job story first, then one acceptance criterion per answer to "what
  would you see?" Per
  [discussion #86](https://github.com/thoughtbot/the-process/discussions/86).
- `/build-slice` posts the review findings it leaves for you (domains,
  conventions, fidelity) as line notes on the PR. Before, they got at most a mention in
  one terminal line, per
  [#97](https://github.com/thoughtbot/the-process/issues/97).
- `/understand` no longer offers suggested replies or answer buttons, even when
  the app asks for them. The user's own answer is the point, per
  [#89](https://github.com/thoughtbot/the-process/issues/89).
- `/slice` acceptance criteria stick to what a user sees and does. No more
  "each criterion is covered by a passing test", and no column or class
  names, per [#81](https://github.com/thoughtbot/the-process/issues/81).
- `/pr` writes a shorter description: one paragraph on why and a
  before-and-after picture from `/visualize`, inside a collapsed `<details>`
  block whose summary names the model. Nothing about testing. Screenshots and
  the issue link stay outside the block, per
  [discussion #83](https://github.com/thoughtbot/the-process/discussions/83).
- `/pr` line notes say each concern once, in plain English, instead of a
  technical sentence followed by a plain version and an analogy. When a concern
  has a shape, the note draws it the way `/visualize` would, per
  [#69](https://github.com/thoughtbot/the-process/issues/69). The description
  and notes no longer wrap at 72, since GitHub shows every line break.
- New `/visualize` skill: ask how something works, or how a branch changes it,
  and get one picture that engineering and product can both read. It picks a
  decision table, sequence diagram, or state diagram, and replies with Markdown
  that GitHub draws. More techniques will follow, per
  [discussion #92](https://github.com/thoughtbot/the-process/discussions/92).
- The plugin is now `the-process`, and the project is The Process. The skills
  stopped being Rails-specific in 2.0.0; the name catches up. Skills are invoked
  as `/the-process:<skill>`, so `/rails-consultant:slice` is now
  `/the-process:slice`.
- The `skills` marketplace maps `rails-consultant` to `the-process`, so
  Claude Code moves your settings to the new name. Until you install it once,
  it reports `Plugin "the-process" not cached`. To switch, run:

  ```
  /plugin marketplace update skills
  /plugin install the-process@skills
  ```

- The repository is now `thoughtbot/the-process`, so the install command is
  `npx skills@latest add thoughtbot/the-process`. GitHub redirects the old URL.
- Most skills have an eval baseline in `evals/baselines/`, from Opus 5.5 and
  Sonnet 5.5 at high effort, per
  [#71](https://github.com/thoughtbot/rails-consultant/pull/71). Newer cases
  have no score yet, including all of `/visualize`'s, and some scores are older
  than the skill they measure. We're tracking both in
  [#122](https://github.com/thoughtbot/the-process/issues/122).
  `bin/eval-summary` turns a `claude plugin eval --json` result into one, and
  `bin/eval-compare` lists the cases that dropped between two of them. It exits
  1 if any case dropped by more than 0.34.
- The cases Opus 5.5 scored 1.0 on are tagged `regression`, so
  `--tag regression` reruns only those after a skill change.
- `/ask-claude`'s eval cases moved to `evals/ask-claude/`, like every other
  skill's.
- 5 eval graders no longer fail runs that did the right thing, per
  [#76](https://github.com/thoughtbot/rails-consultant/pull/76). They covered
  `/implement-with-tdd`, `/pr`, `/eli5`, `/rubber-duck`, and `/risk-score`.
- Merging to `main` no longer ships a release. Marketplaces pin this plugin to
  a tag, and feature pull requests stop bumping the version.
  [CONTRIBUTING.md](CONTRIBUTING.md#versioning) has the new release steps.

## [2.1.0] - 2026-11-06

- `/diff-explainer` pages use thoughtbot's brand colors and type, per
  [#61](https://github.com/thoughtbot/rails-consultant/issues/61). Cosmica and
  PP Mori aren't on Google Fonts, so most readers get the same Helvetica
  fallback thoughtbot.com uses. Note kinds keep their blue, amber, and purple so
  they stay easy to tell apart.
- `/diff-explainer`'s "Start here" watch list is callouts now, matching the
  file notes, and the first file gets its gap back.

## [2.0.0] - 2026-11-06

- Replace every skill with the stack-agnostic set from
  [stevepolitodesign/skills](https://github.com/stevepolitodesign/skills), per
  [discussion #57](https://github.com/thoughtbot/rails-consultant/discussions/57).
- Removed, with the nearest replacement:
  - `/git-commit`: use `/commit`.
  - `/test-driven-development`: use `/implement-with-tdd`.
  - `/feature-dev`: use `/slice`, then `/ship`.
  - `/socratic-review`: use `/multi-lens-review`, then `/understand` to work
    through what it found.
  - `/explain`: use `/eli5`, or `/trace` for a flow.
  - `/challenge`: use `/rubber-duck`.
  - `/hard-news`, `/offboard`, `/prior-art`, `/standup`: no replacement.
- Added: `/ask-claude`, `/commit`, `/diff-explainer`, `/domain-model`, `/eli5`,
  `/implement-with-tdd`, `/multi-lens-review`, `/pr`, `/preparatory-refactor`,
  `/risk-score`, `/ship`, `/trace`, `/understand`.
- Replaced with new versions: `/rubber-duck`, `/slice`.
- New requirements:
  - `/risk-score` runs a Python script, so it needs `python3`.
  - `/ship` runs as a Claude Code workflow, so it needs the Workflow tool.
  - `/pr` and `/ship` open PRs with `gh`. Other skills use it for PR numbers
    and fall back to git without it.
- Add eval cases for every skill under `evals/`.
- `/pr --auto`, `/commit`, `/diff-explainer`, and `/slice --auto` write in
  thoughtbot's [voice and tone](https://thoughtbot.com/playbook/the-thoughtbot-way/brand/voice-and-tone),
  not one person's.

## [1.5.1] - 2026-07-30

- Fix `/slice` silently losing its examples in a plugin install. Four reads in
  `skills/slice/SKILL.md` pointed at `~/.claude/skills/slice/…`, which only
  exists if you installed the skills standalone; under the plugin the files sit
  in the plugin cache, so the reads failed and the skill carried on without the
  job story format or the full-stack slicing examples. The paths are now
  relative to the skill directory, which resolves in both installs.

## [1.5.0] - 2026-07-30

- Ground `/slice` in the codebase before it starts slicing. Phase 1 now ends with
  an optional step that fans out subagents to find whether the feature already
  exists, what's reusable, and how comparable features are tested — the last of
  which is what turns vague acceptance criteria into concrete ones. The findings
  are there to sharpen the Socratic questions, not to answer them, and the step
  stands down for greenfield work or when the conversation already carries a
  codebase map.
- Rework `/feature-dev`'s handoff into slicing now that `/slice` grounds itself.
  Phase 2 is that grounding, so Phase 3 explicitly skips `/slice`'s version of it
  rather than paying for the same exploration twice, and uses it as a checklist
  instead: if Phase 2 missed what already exists or what the real edge cases are,
  fill the gap before writing acceptance criteria.

## [1.4.0] - 2026-07-29

- Make `/socratic-review`'s Step 0 assessment concrete about how it fans out. It
  now names the `Agent` tool and the `general-purpose` agent type instead of
  vaguely saying "dispatch subagents," hands each subagent a bundled brief
  (`references/smell-explorer.md`) alongside its problem space, and requires the
  orchestrator to read the key files itself before opening the session — the
  session discusses and then changes that code, which can't be done from
  severity labels and `file:line` pointers alone.

## [1.3.1] - 2026-07-18

- Fix `/feature-dev` erroring at the slicing phase: it invoked `slice` and
  `test-driven-development` through the Skill tool, but both are user-invoke-only
  (`disable-model-invocation`) and the tool rejects them. Those phases now follow
  each skill's `SKILL.md` directly, and the workflow spells out which skills the
  Skill tool can reach and which must be followed inline.

## [1.3.0] - 2026-07-17

- Add the `/feature-dev` skill: a guided end-to-end workflow that takes a single
  feature slice from idea to reviewed, committed code, chaining `/slice` →
  `/test-driven-development` → code review → `/git-commit`. It stays scoped to one
  slice (an epic prompt makes it help you pick the slice to build now), keeps the
  implementation diff lean against a ~300-line production-code budget, and closes
  with Claude Code's built-in `/code-review --fix` before verifying the suite is
  green.

## [1.2.0] - 2026-07-17

- Add the `git-commit` skill: `/git-commit` reads the working tree, groups
  related changes into atomic commits, and writes each message in the thoughtbot
  style — explaining the why, flagging risks and surprises, and keeping a
  cohesive feature in one commit while splitting unrelated work apart.

## [1.1.0] - 2026-06-12

- Fan out subagents for the `socratic-review` skill's silent assessment: large or
  unfamiliar targets (multi-file PRs, SHAs, inherited code) are now explored by
  parallel subagents — one per problem space — whose findings are merged into the
  private ranked list, while small targets are still read inline.

- Strengthen the `test-driven-development` skill's outside-in workflow: run the
  affected test after every change and let the failure dictate the next move, and
  write a new failing test at each layer you drop into (e.g. a request spec before
  building a controller) rather than treating lower layers as covered by the
  feature spec.

## [1.0.0] - 2026-03-25

Initial release.
