import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  GENERATED_END,
  GENERATED_START,
  dedupeTasks,
  parsePlanning,
  updatePortfolioSection,
} from './portfolio-core.mjs';

function fixture(markdown) {
  const dir = mkdtempSync(join(tmpdir(), 'brain-dump-portfolio-'));
  const plan = join(dir, 'PLANNING.md');
  writeFileSync(plan, markdown);
  return {
    project: {
      name: 'fixture',
      workspace: 'personal',
      mode: 'active',
      plan,
      sourceRel: 'fixture/PLANNING.md',
    },
    plan,
  };
}

const config = {
  dedupeRules: [{ id: 'memory-eval', all: ['20-query'], any: ['eval'] }],
};

test('extracts active tasks, owners, tables, and future backlog', () => {
  const { project } = fixture(`# Project
## Status
**For Oren:**
- [ ] Decide the launch path
- [x] Already done

### For Codex
- [ ] Ship the approved path

### Blocked on Oren
| # | Task | Owner |
|---|---|---|
| 1 | Write rules.md by hand | Oren |

## Backlog
1. Add the later feature

## Session Log
- [ ] Historical checkbox
`);
  const tasks = parsePlanning(project, config);
  assert.deepEqual(
    tasks.map(({ text, bucket }) => [text, bucket]),
    [
      ['Decide the launch path', 'needs-oren'],
      ['Ship the approved path', 'agent-ready'],
      ['Write rules.md by hand', 'needs-oren'],
      ['Add the later feature', 'later'],
    ],
  );
});

test('ignores generated backlog content', () => {
  const { project } = fixture(`# Project
## Status
- [ ] This generic status box is not under a task heading
${GENERATED_START}
## Portfolio Backlog
### Needs Oren
- [ ] Generated duplicate
${GENERATED_END}
`);
  assert.equal(parsePlanning(project, config).length, 0);
});

test('queued projects keep ordinary next actions out of the active queue', () => {
  const { project } = fixture(`# Project
## Status
### Next
- Test this later
`);
  project.mode = 'queued';
  const [task] = parsePlanning(project, config);
  assert.equal(task.bucket, 'later');
});

test('source annotations override inferred owner and provide a stable id', () => {
  const { project } = fixture(`# Project
## Milestones
<!-- backlog-id: live-trial backlog-owner: oren -->
- [ ] Run the live trial
`);
  const [task] = parsePlanning(project, config);
  assert.equal(task.id, 'live-trial');
  assert.equal(task.owner, 'oren');
  assert.equal(task.bucket, 'needs-oren');
});

test('deduplicates configured cross-project tasks and preserves sources', () => {
  const tasks = [
    {
      id: 'memory-eval', project: 'workspace', bucket: 'needs-oren', sourceRel: 'PLANNING.md', line: 1, duplicateSources: [],
    },
    {
      id: 'memory-eval', project: 'memory', bucket: 'needs-oren', sourceRel: 'memory/PLANNING.md', line: 2, duplicateSources: [],
    },
  ];
  const [task] = dedupeTasks(tasks);
  assert.equal(task.project, 'memory');
  assert.deepEqual(task.duplicateSources, [{ sourceRel: 'PLANNING.md', line: 1 }]);
});

test('updates only the generated region and preserves surrounding edits', () => {
  const dir = mkdtempSync(join(tmpdir(), 'brain-dump-root-'));
  mkdirSync(join(dir, 'nested'));
  const plan = join(dir, 'PLANNING.md');
  writeFileSync(plan, `# Root
user-owned edit

${GENERATED_START}
old generated text
${GENERATED_END}

## Current Backlog
- [ ] Keep me
`);
  updatePortfolioSection(plan, `${GENERATED_START}\nnew generated text\n${GENERATED_END}`);
  const updated = readFileSync(plan, 'utf8');
  assert.match(updated, /user-owned edit/);
  assert.match(updated, /new generated text/);
  assert.match(updated, /- \[ \] Keep me/);
  assert.doesNotMatch(updated, /old generated text/);
});
