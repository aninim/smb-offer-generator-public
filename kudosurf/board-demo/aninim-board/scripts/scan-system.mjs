/**
 * Domain 1 — AI system work.
 *
 * The shared portfolio parser reads the personal code and kids workspaces. It
 * generates the root Portfolio Backlog and provides the normalized tasks used
 * here. This scanner adds git/auth health and writes .local/signals.json for the
 * Brain Dump Next surface.
 *
 * Private paths and task text stay under .local/, outside public/ and dist/.
 *
 *   node scripts/scan-system.mjs [--root <path>] [--json]
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPortfolio } from './portfolio-core.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DAY = 86_400_000;
const args = process.argv.slice(2);
const rootArg = args.indexOf('--root');
const ROOT = resolve(rootArg === -1 ? join(HERE, '..', '..') : args[rootArg + 1]);
const PRINT_ONLY = args.includes('--json');

function git(dir, ...cmd) {
  try {
    return execFileSync('git', ['-C', dir, ...cmd], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

/** Stable across runs so a dismissal sticks to the same condition. */
function id(...parts) {
  let value = 5381;
  const text = parts.join('\0');
  for (let i = 0; i < text.length; i++) value = ((value * 33) ^ text.charCodeAt(i)) >>> 0;
  return `system:${parts[0]}:${value.toString(36)}`;
}

function gitSignals(repo, ageDays, branch, defaultBranch) {
  const out = [];
  const dirty = (git(repo.dir, 'status', '--porcelain') ?? '').split('\n').filter(Boolean).length;

  // Today's edits are just today's edits. Old uncommitted work is a signal.
  if (dirty > 0 && ageDays >= 2) {
    out.push({
      externalId: id(repo.name, 'dirty'),
      kind: 'uncommitted',
      title: `${dirty} uncommitted file${dirty === 1 ? '' : 's'}, untouched for ${Math.round(ageDays)} days`,
      body: `on ${branch}`,
      score: 25 + Math.min(dirty, 10),
    });
  }

  const ahead = Number(git(repo.dir, 'rev-list', '--count', '@{u}..HEAD') ?? '0');
  if (ahead > 0) {
    out.push({
      externalId: id(repo.name, 'unpushed'),
      kind: 'unpushed',
      title: `${ahead} commit${ahead === 1 ? '' : 's'} not pushed`,
      body: `${branch} is ahead of its remote — another machine cannot see this work`,
      score: 35 + Math.min(ahead, 10),
    });
  }

  if (branch && defaultBranch && branch !== defaultBranch && ageDays >= 7) {
    out.push({
      externalId: id(repo.name, 'stale-branch', branch),
      kind: 'stale-branch',
      title: `Still on ${branch}, no commit in ${Math.round(ageDays)} days`,
      body: `default branch is ${defaultBranch}`,
      score: 30,
    });
  }

  return out;
}

/** Credential checks are separate because git and gh use different stores. */
function authSignals(root) {
  const out = [];
  try {
    execFileSync('gh', ['auth', 'status'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 15_000,
    });
  } catch (error) {
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    if (/invalid|expired|not logged/i.test(output)) {
      out.push({
        externalId: id('auth', 'gh'),
        kind: 'auth',
        title: 'GitHub CLI token is invalid — anything using `gh` will fail',
        body: 'Fix: gh auth login -h github.com -w',
        score: 120,
      });
    }
  }

  const probe = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, '.git')))
    .map((entry) => join(root, entry.name))[0];
  if (probe) {
    try {
      execFileSync('git', ['-C', probe, 'ls-remote', '--exit-code', 'origin', 'HEAD'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 25_000,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      });
    } catch {
      out.push({
        externalId: id('auth', 'git-remote'),
        kind: 'auth',
        title: 'Git cannot authenticate to the remote — pushes will fail',
        body: 'Fix: git credential-manager github login',
        score: 130,
      });
    }
  }

  return out.map((signal) => ({ ...signal, repo: 'auth', path: root }));
}

function scan(root) {
  const now = Date.now();
  const signals = [];
  const scanned = [];
  const portfolio = buildPortfolio({ codeRoot: root });
  const activeTasks = portfolio.tasks.filter(
    (task) => task.bucket === 'needs-oren' || task.bucket === 'blocked',
  );
  const tasksByProject = new Map();

  for (const task of activeTasks) {
    const found = tasksByProject.get(task.project) ?? [];
    found.push(task);
    tasksByProject.set(task.project, found);
    const project = portfolio.projects.find((candidate) => candidate.name === task.project);
    const explicitPriority = /(?:#1 priority|nothing moves|last thing blocking|urgent)/i.test(task.text)
      ? 15
      : 0;
    signals.push({
      externalId: `portfolio:${task.id}`,
      domain: 'system',
      repo: task.project,
      path: task.sourcePath,
      kind: task.bucket === 'needs-oren' ? 'awaiting-you' : 'blocked',
      title: task.text.length > 140 ? `${task.text.slice(0, 137)}…` : task.text,
      body: `${task.sourceRel}:${task.line}`,
      link: task.sourceUrl,
      score: (task.bucket === 'needs-oren' ? 90 : 70) + (project?.urgency ?? 0) + explicitPriority,
      firstSeenAt: now,
    });
  }

  for (const project of portfolio.projects) {
    if (project.mode === 'reference' || project.mode === 'retiring') continue;
    const repo = { name: project.name, dir: project.dir };
    if (!existsSync(join(repo.dir, '.git'))) {
      scanned.push({ repo: repo.name, ageDays: null, found: tasksByProject.get(repo.name)?.length ?? 0 });
      continue;
    }
    const head = git(repo.dir, 'log', '-1', '--format=%ct');
    if (head === null) continue;
    const ageDays = (now - Number(head) * 1000) / DAY;
    const branch = git(repo.dir, 'rev-parse', '--abbrev-ref', 'HEAD') ?? '';
    const originHead = git(repo.dir, 'symbolic-ref', '--quiet', 'refs/remotes/origin/HEAD');
    const defaultBranch = originHead ? originHead.split('/').pop() : null;
    const found = gitSignals(repo, ageDays, branch, defaultBranch);

    for (const signal of found) {
      signals.push({ ...signal, domain: 'system', repo: repo.name, path: repo.dir, firstSeenAt: now });
    }
    scanned.push({
      repo: repo.name,
      ageDays: Math.round(ageDays),
      found: found.length + (tasksByProject.get(repo.name)?.length ?? 0),
    });
  }

  for (const signal of authSignals(root)) {
    signals.push({ ...signal, domain: 'system', firstSeenAt: now });
  }

  signals.sort((a, b) => b.score - a.score);
  return {
    generatedAt: now,
    root,
    scanned,
    portfolio: {
      sources: portfolio.projects.filter(
        (project) => !['reference', 'retiring'].includes(project.mode),
      ).length,
      tasks: portfolio.tasks.length,
      active: activeTasks.length,
    },
    signals,
  };
}

function previewSurface(signals, limit = 7, perSourceLimit = 2) {
  const used = new Map();
  const surfaced = [];
  for (const signal of signals) {
    if (surfaced.length >= limit) break;
    const count = used.get(signal.repo) ?? 0;
    if (count >= perSourceLimit) continue;
    used.set(signal.repo, count + 1);
    surfaced.push(signal);
  }
  return surfaced;
}

const report = scan(ROOT);
if (PRINT_ONLY) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const directory = join(HERE, '..', '.local');
  mkdirSync(directory, { recursive: true });
  const output = join(directory, 'signals.json');
  writeFileSync(output, JSON.stringify(report, null, 2));
  const top = previewSurface(report.signals);
  console.log(
    `scanned ${report.scanned.length} repos under ${ROOT}\n` +
      `${report.signals.length} signals, top ${top.length} would surface:\n`,
  );
  for (const signal of top) {
    console.log(`  ${String(signal.score).padStart(3)}  ${signal.repo}: ${signal.title}`);
  }
  if (report.signals.length > top.length) {
    console.log(`\n  (${report.signals.length - top.length} suppressed)`);
  }
  console.log(`\nwrote ${output} (${statSync(output).size} bytes)`);
}
