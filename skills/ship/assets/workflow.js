export const meta = {
  name: 'ship',
  description: 'Take a SPEC from prepare through TDD, review, verification, and a draft PR',
  phases: [
    { title: 'Prepare', detail: 'identify a preparatory refactor, then make it' },
    { title: 'Implement', detail: 'drive the SPEC out with TDD' },
    { title: 'Review', detail: 'five lenses in parallel, then synthesize and fix' },
    { title: 'Tidy', detail: 'one readability pass, undone if it breaks a limit' },
    { title: 'Verify', detail: 'run the real app against the criteria' },
    { title: 'Open', detail: 'open a draft PR, then have it checked' },
  ],
}

const SPEC = args && args.spec
if (!SPEC) throw new Error('ship: pass {spec: "<path to the SPEC>"} as args')

const ARTIFACTS =
  'The SPEC (' + SPEC + ') and anything made to report on the work, like ' +
  'screenshots, captured diffs, notes, HTML pages and logs, stay out of every commit. ' +
  'If they are untracked, leave them untracked.'

const COMMIT =
  'Then invoke the `commit` skill. Commit only what this step produced. ' + ARTIFACTS +
  ' Later steps read these messages instead of the sessions that wrote the code, so ' +
  'each message should state what the change does, what it does not cover, and ' +
  'anything left unverified.'

const AFTERWARD =
  'Also fill `assumptions`, `surprises` and `unsure`, one short line each, all about ' +
  'the change and the repo: what this step took as given that neither the SPEC nor the ' +
  'code confirms, what in the repo turned out different from what the SPEC or code ' +
  'suggested, and what is still unconfirmed. Empty lists are a real answer.'

const AFTERWARD_FIELDS = {
  assumptions: { type: 'array', items: { type: 'string' } },
  surprises: { type: 'array', items: { type: 'string' } },
  unsure: { type: 'array', items: { type: 'string' } },
}

// Everything the run has established so far. Every halt carries this out, because a
// halt is where a human picks the work up by hand and the reports are all they get.
const sofar = { spec: SPEC, suiteGreen: null, screenshots: [], afterward: [] }

function afterward(step, result) {
  if (!result) return
  sofar.afterward.push({
    step: step,
    assumptions: result.assumptions || [],
    surprises: result.surprises || [],
    unsure: result.unsure || [],
  })
}

function halt(phaseName, reason) {
  log('Halted at ' + phaseName + ' — ' + reason)
  return Object.assign({ haltedAt: phaseName, reason: reason }, sofar)
}

// ---------------------------------------------------------------- Prepare

phase('Prepare')

// The skill's step 2 is three searches in two waves. An agent here can't spawn them,
// so the script does, and hands the identify agent what they found.
const READ_ONLY =
  'Read and report only: no command that writes, stages, or checks anything out. ' +
  'Read whole files rather than sampling excerpts, give exact paths and line numbers ' +
  'over prose, and stop at the 10 files most worth reading. If you stop early, say so.'

const site = await agent(
  'Find where this SPEC\'s behavior would go in this repo: ' + SPEC + '\n\n' +
  'Report the site (the functions, modules, or files where the new behavior lands) and ' +
  'every caller of them. If the SPEC has a `## Where to look` section, start from ' +
  'those paths, but confirm them; they can be stale. ' + READ_ONLY,
  { label: 'prepare:site', phase: 'Prepare', schema: {
    type: 'object',
    properties: {
      report: { type: 'string' },
      sitePaths: { type: 'array', items: { type: 'string' } },
    },
    required: ['report', 'sitePaths'],
  } }
)

let recon = 'Not run: the site search returned nothing.'
if (site && site.sitePaths.length) {
  const paths = site.sitePaths.map(p => "'" + p + "'").join(' ')
  const [history, tests] = await parallel([
    () => agent(
      'Run `git log --oneline -20 -- ' + paths + '`, then read the two or three ' +
      'commits that added behavior rather than fixed it. Report each one\'s file list. ' +
      READ_ONLY,
      { label: 'prepare:history', phase: 'Prepare', schema: {
        type: 'object', properties: { report: { type: 'string' } }, required: ['report'],
      } }
    ),
    () => agent(
      'Find which tests cover these paths, what each exercises there, and the command ' +
      'that runs them: ' + paths + '\n\nSay plainly where nothing covers the code. ' +
      'Do not run the tests. ' + READ_ONLY,
      { label: 'prepare:tests', phase: 'Prepare', schema: {
        type: 'object', properties: { report: { type: 'string' } }, required: ['report'],
      } }
    ),
  ])
  recon =
    '## The site\n' + site.report + '\n\n' +
    '## Prior art\n' + (history ? history.report : 'Not run: this search died.') + '\n\n' +
    '## The safety net\n' + (tests ? tests.report : 'Not run: this search died.')
}

const prep = await agent(
  'Invoke the `preparatory-refactor` skill with this SPEC as its argument: ' + SPEC + '\n\n' +
  'The searches its step 2 dispatches already ran; their reports are below. Use them ' +
  'instead of dispatching, and still read the site files yourself, as the skill says. ' +
  'Where a report says "Not run", the skill\'s rule for a failed search applies.\n\n' +
  recon + '\n\n' +
  'The skill is right that you identify and do not edit. Change nothing. Nobody is ' +
  'watching this run, so there is no one to show the naive diff to: write it, use ' +
  'it, and fold what it proves into the report.\n\n' +
  'One deviation: ignore the skill\'s 80 floor. Report your best one to three moves ' +
  'whose sketch shows the feature\'s diff getting smaller, still scored, best first. ' +
  'The script decides from the files, not the score. For each, list in `landsToday` the files the feature touches without the ' +
  'move, and in `landsAfter` the files it touches after. Set `becomesOneBody` when the ' +
  'move turns edits threaded through existing lines into the body of one function.\n\n' +
  'Return the report verbatim in `report`. When the skill says no preparation is ' +
  'needed, `moves` is empty: "no refactor" is the absence of a move, never a move of ' +
  'its own. ' + AFTERWARD,
  { label: 'prepare:identify', phase: 'Prepare', schema: {
    type: 'object',
    properties: {
      report: { type: 'string' },
      moves: { type: 'array', items: { type: 'object', properties: {
        move: { type: 'string' },
        confidence: { type: 'number' },
        landsToday: { type: 'array', items: { type: 'string' } },
        landsAfter: { type: 'array', items: { type: 'string' } },
        becomesOneBody: { type: 'boolean' },
      }, required: ['move', 'confidence', 'landsToday', 'landsAfter', 'becomesOneBody'] } },
      testCommand: { type: 'string' },
      ...AFTERWARD_FIELDS,
    },
    required: ['report', 'moves'],
  } }
)

if (!prep) {
  // Distinct from "it found nothing". Saying "no move cleared the bar" here would be a
  // claim about the repo made by a run where nobody looked at it.
  return halt('Prepare', 'the preparatory-refactor agent returned nothing — the repo was never assessed')
}

afterward('Prepare: identify', prep)
sofar.preparatoryReport = prep.report

// A score clusters at 80-85 whether the move is good or not. The file lists are
// what the sketch actually showed, so they decide. They come from the agent arguing
// for the move, though, so a move it scores under 70 doesn't get made on them alone.
const shrinks = m => m.confidence >= 70 &&
  (m.becomesOneBody || m.landsAfter.length < m.landsToday.length)
const justified = (prep.moves || []).filter(shrinks)
let made = null

if (justified.length) {
  log(justified.length + ' preparatory move(s) shrink the feature\'s diff — making them')
  made = await agent(
    'Make these behavior-preserving refactors: ' +
    justified.map(m => m.move).join('; ') + '. They were proposed by a session that ' +
    'could not edit code, and you are not that session.\n\n' +
    'Make them one at a time, committing each before starting the next. If a move ' +
    'turns out not to be behavior-preserving once you are in the files, put the tree ' +
    'back to your last commit, list the move in `movesSkipped` with the reason, and ' +
    'go on to the next. Never reshape it into something that is. Set `made` true when ' +
    'at least one move is committed, and false with a `stopReason` when none is.\n\n' +
    'If the report below proposes no refactor at all — it says to skip preparation ' +
    'and go straight to the feature — set `nothingProposed` true, `made` false, and ' +
    'change nothing. A move you judged unsafe is a skip, not this.\n\n' +
    prep.report + '\n\n' +
    'The suite that covers the site: ' + (prep.testCommand || 'find it yourself') + '. ' +
    'Where the report says the code a move touches is not covered, first write tests ' +
    'that pin what it does today, and commit them on their own. Run them before you ' +
    'touch the code: they have to pass against it as it is, or they pin your guess ' +
    'instead of its behavior. Failing there, fix the tests, never the code, or skip ' +
    'the move. Record each move you wrote tests for in `pinned`, with whether they ' +
    'passed before the move. After the move they pass unchanged. A test that only ' +
    'passes once the code changes is the feature, not preparation — skip that move.' +
    '\n\n' + COMMIT + '\n\n' +
    'Return `git rev-parse HEAD` after your last commit in `headSha`: the refactor ' +
    'opens as its own PR, cut at that commit.\n\n' + AFTERWARD,
    { label: 'prepare:refactor', phase: 'Prepare', schema: {
      type: 'object',
      properties: {
        report: { type: 'string' },
        made: { type: 'boolean' },
        nothingProposed: { type: 'boolean' },
        movesMade: { type: 'array', items: { type: 'string' } },
        movesSkipped: { type: 'array', items: { type: 'object', properties: {
          move: { type: 'string' },
          reason: { type: 'string' },
        }, required: ['move', 'reason'] } },
        pinned: { type: 'array', items: { type: 'object', properties: {
          move: { type: 'string' },
          passedBeforeMove: { type: 'boolean' },
        }, required: ['move', 'passedBeforeMove'] } },
        stopReason: { type: 'string' },
        headSha: { type: 'string' },
        suiteGreen: { type: 'boolean' },
        ...AFTERWARD_FIELDS,
      },
      required: ['report', 'made', 'suiteGreen'],
    } }
  )

  afterward('Prepare: refactor', made)
  if (!made) {
    return halt('Prepare', 'the refactor agent was skipped or died — the tree may hold a ' +
                'partial refactor, so check it before rerunning')
  }
  if (made.suiteGreen === false) {
    return halt('Prepare', 'the suite is red after a refactor that was supposed to be ' +
                'behavior-preserving — that is the one thing it promised')
  }
  sofar.preparatorySkipped = made.movesSkipped || []
  if (made.nothingProposed && !made.made && !(made.movesMade || []).length) {
    log('The preparatory report proposed no refactor — going straight to the feature')
    sofar.preparatoryMoves = []
  } else if (!made.made) {
    return halt('Prepare', 'no refactor was made: ' + (made.stopReason || 'no reason given'))
  } else {
    // A green suite after the move can't tell pinned behavior from a guess the agent
    // wrote to match its own refactor. Only a run against the old code can.
    const unproven = (made.pinned || []).filter(p => !p.passedBeforeMove &&
      (made.movesMade || []).includes(p.move))
    if (unproven.length) {
      return halt('Prepare', 'tests written to pin today\'s behavior were not shown to ' +
                  'pass before the code moved, for: ' + unproven.map(p => p.move).join('; '))
    }
    if (sofar.preparatorySkipped.length) {
      log(sofar.preparatorySkipped.length + ' preparatory move(s) skipped as unsafe — ' +
          'the rest were made')
    }
    sofar.preparatoryMoves = made.movesMade || justified.map(m => m.move)
    sofar.preparatorySha = made.headSha || null
  }
} else {
  log('The preparatory pass found no move that shrinks the feature\'s diff — going straight to the feature')
  sofar.preparatoryMoves = []
}

// -------------------------------------------------------------- Implement

phase('Implement')

const impl = await agent(
  'Invoke the `implement-with-tdd` skill with this SPEC as its argument: ' + SPEC + '\n\n' +
  'One deviation from the skill, and only one: it tells you to leave everything ' +
  'uncommitted. Commit instead — a later step diffs against what you left. ' + COMMIT + '\n\n' +
  AFTERWARD + '\n\n' +
  'Its stop conditions still hold. Nobody is watching this run, so a stop you cannot ' +
  'resolve alone is a stop: set `stopped` and name what you would have asked. Do not ' +
  'decide a scope question by starting.\n\n' +
  '`suiteGreen` is the one machine-checkable fact this whole chain produces. Report it ' +
  'honestly, including a failure in code you never touched — say so in the report, but ' +
  'do not round it up to true.',
  { label: 'implement:tdd', phase: 'Implement', schema: {
    type: 'object',
    properties: {
      report: { type: 'string' },
      stopped: { type: 'boolean' },
      stopReason: { type: 'string' },
      criteriaUnbuilt: { type: 'array', items: { type: 'string' } },
      suiteGreen: { type: 'boolean' },
      ...AFTERWARD_FIELDS,
    },
    required: ['report', 'stopped', 'suiteGreen'],
  } }
)

if (!impl) return halt('Implement', 'the implementation agent returned nothing')

afterward('Implement', impl)
sofar.implementationReport = impl.report
sofar.criteriaUnbuilt = impl.criteriaUnbuilt || []
sofar.suiteGreen = impl.suiteGreen

if (impl.stopped) {
  return halt('Implement', impl.stopReason || 'the implementation stopped without naming a reason')
}
if (sofar.criteriaUnbuilt.length) {
  log(sofar.criteriaUnbuilt.length + ' criteria left unbuilt — the review and the ' +
      'walkthrough below cover a partial SPEC')
}

// ----------------------------------------------------------------- Review

phase('Review')

const target = await agent(
  'Invoke the `multi-lens-review` skill, then carry out step 1 only — fix the target. Stop before ' +
  'the intent step and before dispatch; five reviewers run after you and they need the ' +
  'diff you capture.\n\n' +
  'The target is the working tree against its base. Capture the diff to a temp file ' +
  'exactly as the skill says, including the staging dance for untracked files. Leave ' +
  'the SPEC out of the diff with `\':!' + SPEC + '\'`; it is what the change is ' +
  'measured against, not part of it.\n\n' +
  'The skill tells you to ask when the base will not resolve. Nobody is here to ask, ' +
  'and the failure it warns about is silent — the substitution collapses `git diff ' +
  '$base` into unstaged changes only, which is empty on a tree where every step has ' +
  'committed. So if the base ladder comes back empty, set `baseUnresolved` and stop ' +
  'rather than proceeding on a bare diff.\n\n' +
  'Report `lines` as the length of the captured diff. Return the review skill\'s own ' +
  'absolute base directory in `skillDir`.',
  { label: 'review:target', phase: 'Review', schema: {
    type: 'object',
    properties: {
      diffPath: { type: 'string' },
      mergeBase: { type: 'string' },
      skillDir: { type: 'string' },
      empty: { type: 'boolean' },
      baseUnresolved: { type: 'boolean' },
      lines: { type: 'number' },
    },
    required: ['diffPath', 'mergeBase', 'skillDir', 'empty', 'baseUnresolved', 'lines'],
  } }
)

if (!target) return halt('Review', 'the review-target agent returned nothing — the diff was never captured')
if (target.baseUnresolved) {
  return halt('Review', 'no base branch resolved, so there is nothing to diff against. ' +
              'The repo has no origin/HEAD, origin/main, or origin/master — say which ' +
              'branch to diff against and rerun')
}
if (target.empty) {
  return halt('Review', 'the captured diff is empty. Every step commits, so this means ' +
              'the implementation produced no change, not that work is uncommitted')
}
if (target.lines > 1500) {
  // multi-lens-review/SKILL.md's own ceiling. Past it the agents review the first part and report
  // nothing to say they stopped, which reads exactly like a clean pass.
  return halt('Review', 'the diff is ' + target.lines + ' lines, past the 1500 the review ' +
              'skill will read. Five reviewers handed more than that silently review the ' +
              'front of it. Review by commit range instead')
}

const LENSES = ['defects', 'spec-fidelity', 'conventions', 'domains', 'compatibility']

const NOTE = {
  type: 'object',
  properties: { path: { type: 'string' }, line: { type: 'number' }, body: { type: 'string' } },
  required: ['path', 'line', 'body'],
}

const FINDINGS = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      claim: { type: 'string' },
      locator: { type: 'string' },
      confidence: { type: 'number' },
      evidence: { type: 'string' },
      cost: { type: 'string' },
      fix: { type: 'string' },
    }, required: ['claim', 'locator', 'confidence', 'evidence'] } },
    ranWithNothingToCheck: { type: 'string' },
  },
  required: ['findings'],
}

const reviews = await parallel(LENSES.map(lens => () => agent(
  'Read ' + target.skillDir + '/agents/' + lens + '.md and act only as that reviewer. ' +
  'Read no other file in that skill — its dispatch and synthesis steps are not yours, ' +
  'and they describe git commands that would write to a tree you are reviewing.\n\n' +
  'Wherever that file writes {skill_dir}, it means: ' + target.skillDir + '\n\n' +
  'The diff, already captured so every reviewer reads the same one: ' + target.diffPath + '\n' +
  'The acceptance criteria the change was measured against: ' + SPEC + '\n\n' +
  'Read the whole diff and whole files around it, not excerpts.\n\n' +
  (lens === 'defects'
    ? 'Your agent file states its own tool allowlist. It is tighter than the one the ' +
      'other four reviewers get, and it governs — follow it as written.\n\n'
    : 'Read and report only — no command that writes, stages, or checks anything out, ' +
      'and no fixing a finding instead of filing it.\n\n') +
  'Findings only. No summary, no verdict, nothing about how the run went. The one ' +
  'exception is `ranWithNothingToCheck`: if what you were handed is missing or empty, ' +
  'say so there. An empty findings list otherwise means you looked and found nothing, ' +
  'and the two must not look alike.',
  { label: 'review:' + lens, phase: 'Review', schema: FINDINGS }
)))

const roster = LENSES.map((lens, i) => ({
  lens: lens,
  ran: !!reviews[i],
  blocked: (reviews[i] && reviews[i].ranWithNothingToCheck) || null,
  findings: (reviews[i] && reviews[i].findings) || [],
}))

const dead = roster.filter(r => !r.ran)
if (dead.length) {
  log(dead.length + ' of 5 reviewers died — ' + dead.map(r => r.lens).join(', ') +
      ' went unchecked, and the report will say so')
}

const reviewed = await agent(
  'You are synthesizing a code review, then fixing what it found.\n\n' +
  'Invoke the `multi-lens-review` skill and follow step 4 — synthesize — against the roster ' +
  'below. Its dropping rules are the point: check every cited path against the ' +
  'merge-base ' + target.mergeBase + ', drop a finding whose evidence line is missing, ' +
  'move a misfiled one rather than dropping it, and keep the collisions it tells you ' +
  'to keep.\n\n' +
  'The roster carries a `ran` flag per lens. A lens with `ran: false` died and checked ' +
  'nothing; a lens with `blocked` set ran with nothing to check. Both are different ' +
  'from a lens that looked and found nothing, and step 4 opens by telling you to say ' +
  'so up front — a review missing a pass looks identical to one that passed it unless ' +
  'you name the difference.\n\n' +
  'Then step 5, with one deviation: there is nobody here to ask which findings to ' +
  'apply. Apply what you file under Defects and under Compatibility — those two cost ' +
  'something the moment this ships, which is why step 4 sorts them first. Leave ' +
  'Conventions, Domains and Fidelity for the human; those are judgment calls the ' +
  'author gets to make. Apply one at a time and stop on any fix that turns out bigger ' +
  'than its finding described. Say in `report` which you applied and which you left.\n\n' +
  'Each entry in `left` becomes a line note on the PR, at its `path` and `line` — the ' +
  'finding\'s own locator, a line this diff adds. For a finding with several ' +
  'locators, pick the one in the diff. Copy that line\'s text into `code`, verbatim: ' +
  'later steps still commit, so `line` can drift, and `code` is how the note finds ' +
  'its line again. Write `body` as the finding: its claim, the ' +
  'other places it cites, and the change you\'d make, in plain words. Keep the ' +
  'concept\'s name — "a Subscription spread across three files" is the finding, ' +
  '"consider refactoring" is not. No finding numbers.\n\n' +
  'Run the suite after and report `suiteGreen` honestly. ' + COMMIT + ' ' + AFTERWARD + '\n\n' +
  'Roster:\n' + JSON.stringify(roster, null, 2),
  { label: 'review:synthesize', phase: 'Review', schema: {
    type: 'object',
    properties: {
      report: { type: 'string' },
      applied: { type: 'array', items: { type: 'string' } },
      left: { type: 'array', items: {
        ...NOTE,
        properties: { ...NOTE.properties, code: { type: 'string' } },
        required: [...NOTE.required, 'code'],
      } },
      suiteGreen: { type: 'boolean' },
      ...AFTERWARD_FIELDS,
    },
    required: ['report', 'suiteGreen'],
  } }
)

if (!reviewed) return halt('Review', 'the synthesis agent returned nothing — five lenses ran and their findings are lost')

afterward('Review', reviewed)
sofar.reviewReport = reviewed.report
sofar.reviewApplied = reviewed.applied || []
sofar.reviewLeft = reviewed.left || []
sofar.lensesUnchecked = dead.map(r => r.lens)
sofar.suiteGreen = reviewed.suiteGreen

// ------------------------------------------------------------------- Tidy

phase('Tidy')

const TIDY_MAX_GROWTH = 5
const TEST_PATH = /(^|\/)(spec|specs|test|tests|__tests__)\/|[._-](spec|test)\.\w+$/

function measure(label, since) {
  return agent(
    'Change nothing: no edits, no commits, no checkout. Run each command below and copy ' +
    'its output exactly. A script reads these fields, not a person.\n\n' +
    '- `git rev-parse HEAD` into `head`\n' +
    '- `git status --porcelain --untracked-files=no` into `dirty`\n' +
    (since
      ? '- the project\'s full test suite; `suiteGreen` is whether it passed\n' +
        '- `git diff --numstat ' + since + ' HEAD` into `numstat`\n' +
        '- `git diff --name-only ' + target.mergeBase + ' ' + since + '` into `featureFiles`\n'
      : ''),
    { label: label, phase: 'Tidy', schema: {
      type: 'object',
      properties: {
        head: { type: 'string' },
        dirty: { type: 'string' },
        suiteGreen: { type: 'boolean' },
        numstat: { type: 'string' },
        featureFiles: { type: 'string' },
      },
      required: ['head', 'dirty'],
    } }
  )
}

function sha(text) {
  return (text || '').trim()
}

function lines(text) {
  return (text || '').split('\n').map(l => l.trim()).filter(Boolean)
}

function tidyBroken(after) {
  if (!after) return 'nothing measured the tree after tidying'
  if (!after.suiteGreen) return 'the suite went red'
  if (lines(after.dirty).length) return 'it left uncommitted edits'
  const feature = lines(after.featureFiles)
  let growth = 0
  for (const row of lines(after.numstat)) {
    const [added, removed, path] = row.split('\t')
    if (!feature.includes(path)) return path + ' is outside the feature diff'
    if (TEST_PATH.test(path)) return path + ' is a test file'
    growth += (Number(added) || 0) - (Number(removed) || 0)
  }
  if (growth > TIDY_MAX_GROWTH) return 'it grew the diff by ' + growth + ' lines, past ' + TIDY_MAX_GROWTH
  return null
}

async function tidy() {
  if (sofar.suiteGreen === false) {
    return { kept: false, skipped: 'the suite was red after review, so a red suite after tidying would prove nothing' }
  }
  const before = await measure('tidy:before')
  if (!before) return { kept: false, skipped: 'the measuring agent returned nothing' }
  if (lines(before.dirty).length) {
    return { kept: false, skipped: 'the tree was dirty before tidying' }
  }

  const done = await agent(
    'Make the code this branch added easier to read, without changing what it does.\n\n' +
    'Run `git diff ' + target.mergeBase + ' HEAD -- \':!' + SPEC + '\'` and read it with ' +
    'the whole files around it. The SPEC it builds is ' + SPEC + '. Edit only lines that ' +
    'diff adds or changes. Look for:\n' +
    '- a name that sends the reader elsewhere to learn what it holds\n' +
    '- nesting a guard clause would flatten\n' +
    '- a bare number in an expression that stands for a rule in the SPEC\n' +
    '- a rule a reader can only recover by tracing arithmetic. Give it one place and a name\n\n' +
    'After you commit, a script checks your commit with `git diff --numstat` and throws ' +
    'all of it away if any of these fail:\n' +
    '- only files the feature diff already touches, and no new file\n' +
    '- no test file, so the tests stay the witness that behavior held\n' +
    '- at most ' + TIDY_MAX_GROWTH + ' lines added beyond those removed\n' +
    '- the suite stays green\n\n' +
    'Two it cannot check, so they are on you: no behavior change, and no rename whose ' +
    'callers sit outside the diff.\n\n' +
    '"Nothing worth changing" is a real result. Commit nothing and say why in ' +
    '`nothingReason`, naming what you looked at.\n\n' +
    'Otherwise make one commit. ' + COMMIT + ' List each change in `changed`, one line ' +
    'each. ' + AFTERWARD,
    { label: 'tidy:edit', phase: 'Tidy', schema: {
      type: 'object',
      properties: {
        report: { type: 'string' },
        changed: { type: 'array', items: { type: 'string' } },
        nothingReason: { type: 'string' },
        ...AFTERWARD_FIELDS,
      },
      required: ['report'],
    } }
  )
  afterward('Tidy', done)

  const after = await measure('tidy:after', sha(before.head))
  if (after && sha(after.head) === sha(before.head) && !lines(after.dirty).length) {
    return { kept: false, nothingReason: (done && (done.nothingReason || done.report)) || 'the tidy agent returned nothing' }
  }

  const broken = tidyBroken(after)
  if (!broken) return { kept: true, changed: (done && done.changed) || [] }

  log('Tidy undone: ' + broken)
  const undone = await agent(
    'Run `git reset --hard ' + sha(before.head) + '`, then `git rev-parse HEAD`. Nothing else. ' +
    'Return the sha in `head`.',
    { label: 'tidy:revert', phase: 'Tidy', schema: {
      type: 'object', properties: { head: { type: 'string' } }, required: ['head'],
    } }
  )
  return { kept: false, revertedBecause: broken, stuck: !undone || sha(undone.head) !== sha(before.head) }
}

sofar.tidy = await tidy()
if (sofar.tidy.stuck) {
  return halt('Tidy', 'the tidy commit broke a limit (' + sofar.tidy.revertedBecause + ') and ' +
              'could not be undone. Reset the branch to the last review commit by hand')
}

// ----------------------------------------------------------------- Verify

phase('Verify')

const verified = await agent(
  'Invoke the `run` skill and drive this project\'s real app against the acceptance ' +
  'criteria in ' + SPEC + '. Passing tests are not the claim being checked here — ' +
  'reach the behavior the way a user would.\n\n' +
  (sofar.suiteGreen === false
    ? 'The suite is currently RED. Find out whether that is yours to fix or predates ' +
      'this branch, and say which in the report.\n\n' : '') +
  (sofar.criteriaUnbuilt.length
    ? 'These criteria were never built, so do not go looking for them: ' +
      sofar.criteriaUnbuilt.join('; ') + '\n\n' : '') +
  'Fix what is broken. ' + COMMIT + ' Report `suiteGreen` after any fix.\n\n' +
  'Where a criterion shows up on a screen, screenshot it once it holds. Save the ' +
  'images under a `ship-screenshots` directory in the system temp directory, never ' +
  'in the repo, and return their absolute paths in `screenshots`. Nothing on a ' +
  'screen to show, or no way to capture one: leave it empty and say why in the ' +
  'report.\n\n' +
  'If the app cannot be started from the repo\'s documented setup, say that plainly ' +
  'and set `ran` false. A verification that never ran and a verification that passed ' +
  'look identical in a summary unless you name the difference.\n\n' + AFTERWARD,
  { label: 'verify:app', phase: 'Verify', schema: {
    type: 'object',
    properties: {
      ran: { type: 'boolean' },
      report: { type: 'string' },
      criteriaConfirmed: { type: 'array', items: { type: 'string' } },
      fixed: { type: 'array', items: { type: 'string' } },
      screenshots: { type: 'array', items: { type: 'string' } },
      suiteGreen: { type: 'boolean' },
      ...AFTERWARD_FIELDS,
    },
    required: ['ran', 'report'],
  } }
)

afterward('Verify', verified)
if (verified) {
  sofar.verificationReport = verified.report
  sofar.verified = verified.ran
  sofar.screenshots = verified.screenshots || []
  if (typeof verified.suiteGreen === 'boolean') sofar.suiteGreen = verified.suiteGreen
  if (!verified.ran) log('The app was never driven — the criteria are unconfirmed outside the suite')
} else {
  sofar.verified = false
  log('The verify agent returned nothing — the criteria are unconfirmed outside the suite')
}

// ------------------------------------------------------------------- Open

phase('Open')

// A refactor and the feature it made room for, in one PR, is too big to review.
// The refactor goes up first, and the feature PR stacks on it.
let prepPr = null
if (sofar.preparatorySha) {
  prepPr = await agent(
    'This branch starts with a behavior-preserving refactor that ends at commit ' +
    sofar.preparatorySha + '. Everything after it is the feature. Open the refactor ' +
    'as its own draft PR, so the feature PR can stack on it.\n\n' +
    'Note the current branch. Create a branch named after it with `-prep` on the end, ' +
    'at ' + sofar.preparatorySha + ', and check it out. Invoke the `pr` skill with ' +
    '`--auto` and follow its Autonomous mode; it pushes and opens the PR against the ' +
    'repo\'s default branch. Its "Have it checked" step needs a subagent you do not ' +
    'have: skip that step only. Then check the original branch back out, whatever ' +
    'happened.\n\n' +
    'The PR changes no behavior, so its description says what it makes room for: ' +
    'the SPEC is ' + SPEC + '. No issue link; the feature PR closes the issue.\n\n' +
    ARTIFACTS + ' They are not the uncommitted changes the skill stops for.\n\n' +
    'Return the branch in `branch`, and the PR URL in `prUrl` or why it did not open ' +
    'in `notOpenedReason`.',
    { label: 'open:prep', phase: 'Open', schema: {
      type: 'object',
      properties: {
        branch: { type: 'string' },
        prUrl: { type: 'string' },
        notOpenedReason: { type: 'string' },
      },
      required: ['branch'],
    } }
  )
  if (prepPr && prepPr.prUrl) {
    sofar.preparatoryPrUrl = prepPr.prUrl
  } else {
    log('The refactor PR did not open (' + ((prepPr && prepPr.notOpenedReason) || 'agent ' +
        'returned nothing') + ') — opening refactor and feature as one PR')
    if (prepPr) sofar.strayBranch = prepPr.branch
    prepPr = null
  }
}

const opened = await agent(
  'Invoke the `pr` skill with `--auto` and follow its Autonomous mode. The SPEC this ' +
  'branch builds is ' + SPEC + '.\n\n' +
  (prepPr
    ? 'This branch stacks on ' + prepPr.branch + ', the refactor that made room for ' +
      'it, already open as ' + prepPr.prUrl + '. Pass ' + prepPr.branch + ' as the ' +
      'skill\'s base branch, so this PR shows only the feature, and put "Depends on ' +
      prepPr.prUrl + '" on its own line above the issue link.\n\n'
    : '') +
  'Its "Have it checked" step needs a subagent, and you have no tool for spawning ' +
  'one. Skip that step only; a fresh agent checks your work after you.\n\n' +
  'Post the line notes `/pr --auto` calls for. Post no other comment on the PR.\n\n' +
  (sofar.reviewLeft.length
    ? 'The review left these findings for the author. Each is one more line note, in ' +
      'the same review and the same voice, signed like the rest. Keep what each ' +
      'claims and where, and the other files it cites: those are its evidence, so ' +
      'they stay despite the no-code-names rule. Reword only for voice. Steps after ' +
      'the review committed, so `line` may be stale: find each `code` in its file ' +
      'now and post on the line where it sits. Gone or not in the diff? Use the ' +
      'nearest line that is. Leave `code` out of the note:\n' +
      JSON.stringify(sofar.reviewLeft, null, 2) + '\n\n'
    : '') +
  'After the review, a tidy step took one pass at readability. Say in one sentence ' +
  'what it changed, why it changed nothing, or why it was undone:\n' +
  JSON.stringify(sofar.tidy) + '\n\n' +
  ARTIFACTS + ' They are not the uncommitted changes the skill stops for, and not a ' +
  'risk to report. Anything else uncommitted still stops you.\n\n' +
  'Return what you sent in `title`, `body` and `notes` whether or not the PR opened, ' +
  'and the base branch you used. ' + AFTERWARD,
  { label: 'open:pr', phase: 'Open', schema: {
    type: 'object',
    properties: {
      prUrl: { type: 'string' },
      notOpenedReason: { type: 'string' },
      base: { type: 'string' },
      title: { type: 'string' },
      body: { type: 'string' },
      notes: { type: 'array', items: NOTE },
      ...AFTERWARD_FIELDS,
    },
    required: ['base', 'title', 'body', 'notes'],
  } }
)

afterward('Open', opened)
if (!opened) return halt('Open', 'the PR agent returned nothing — the work is committed, maybe pushed, but no PR was described')

sofar.prUrl = opened.prUrl || null
if (!opened.prUrl) {
  Object.assign(sofar, {
    notOpenedReason: opened.notOpenedReason || 'no reason given',
    title: opened.title,
    body: opened.body,
    notes: opened.notes,
  })
}

const checked = await agent(
  'Someone who never saw this code written described it for a reviewer. Check that ' +
  'description against the code. Run `git diff ' + opened.base + '...HEAD` and read ' +
  'it yourself; the SPEC is ' + SPEC + '.\n\n' +
  'Look for: a claim the diff does not back, a why with no source (a commit sha or ' +
  'the SPEC), a risk it missed, a note that would still be true with the diff ' +
  'hidden, and anything in the body or a note a non-technical reader would trip ' +
  'on. Skip wording. A picture that is wrong gets fixed, not cut.\n\n' +
  'Keep the line naming the model at the end of the body and of each note. A note ' +
  'you add or rewrite ends with your own model name and ID from your system prompt, ' +
  'like `_Claude Opus 5.5 (claude-opus-5-5)_`, and keeps the shape the others have: ' +
  'one plain paragraph a non-technical reader can follow, no code names, no ' +
  'analogy, and a picture only when the concern has a shape.\n\n' +
  (sofar.reviewLeft.length
    ? 'One exception: notes carrying the review\'s findings, below, keep the other ' +
      'files they cite. Those paths are the evidence; a finding that says "copied in ' +
      'three places" without naming them can\'t be checked.\n' +
      JSON.stringify(sofar.reviewLeft, null, 2) + '\n\n'
    : '') +
  (opened.prUrl
    ? 'Fix each one on ' + opened.prUrl + ' itself: the body with `gh pr edit ' +
      '--body-file`, a wrong note by editing that review comment, a missed risk as a ' +
      'new comment on its line. One pass, no second round.\n\n'
    : 'The PR was not opened, so return the corrected `title`, `body` and `notes`.\n\n') +
  'List each change in `changed`, one line each.\n\n' +
  JSON.stringify({ title: opened.title, body: opened.body, notes: opened.notes }, null, 2),
  { label: 'open:check', phase: 'Open', schema: {
    type: 'object',
    properties: {
      changed: { type: 'array', items: { type: 'string' } },
      title: { type: 'string' },
      body: { type: 'string' },
      notes: { type: 'array', items: NOTE },
    },
    required: ['changed'],
  } }
)

if (!checked) {
  log('The check agent returned nothing — the PR description went out unchecked')
  return Object.assign(sofar, { checkChanges: null })
}

sofar.checkChanges = checked.changed
// Once the PR is open the check edits it in place, and the PR is the only true copy.
if (opened.prUrl) return sofar

return Object.assign(sofar, {
  title: checked.title || opened.title,
  body: checked.body || opened.body,
  notes: checked.notes || opened.notes,
})
