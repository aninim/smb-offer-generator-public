import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_CONFIG = join(HERE, '..', 'portfolio.config.json');

export const GENERATED_START = '<!-- portfolio-backlog:start -->';
export const GENERATED_END = '<!-- portfolio-backlog:end -->';

const TASK_HEADING = /(?:for oren|needs your call|needs oren|your call|blocked|awaiting|for codi|for codex|for agent|next(?: session| actions?)?|current backlog|backlog|milestones?|roadmap|open (?:items?|decisions?|questions?)|setup checklist)/i;
const OREN = /(?:for oren|needs your call|needs oren|your call|blocked on oren|owner:\s*oren)/i;
const AGENT = /(?:for codi|for codex|for agent|oren \+ codex agents?)/i;
const EXTERNAL = /(?:blocked on (?!oren)|awaiting (?:ilan|studio|external)|ilanel studio - ilan|ilanel studio - kris)/i;
const DEFINITELY_LATER = /(?:roadmap|milestones?|future|later|planned|v\d+ backlog|setup checklist|once .+ (?:done|says|passes)|if .+ published again)/i;
const IGNORE = /(?:session log|decisions log|product|architecture|locked decisions|already built|verified working|operating notes|known (?:issues|gaps)|not yet scheduled|phase status|current version|execution sequence|useful commands|token hygiene)/i;

function slash(path) {
  return path.replaceAll('\\', '/');
}

function originUrl(repoDir) {
  const configPath = join(repoDir, '.git', 'config');
  if (!existsSync(configPath)) return null;
  const config = readFileSync(configPath, 'utf8');
  const section = /\[remote "origin"\]([\s\S]*?)(?=\n\[|$)/.exec(config)?.[1];
  return /^\s*url\s*=\s*(.+)$/m.exec(section ?? '')?.[1]?.trim() ?? null;
}

function githubSource(origin, branch, repoRelativePath) {
  if (!origin) return null;
  const match = /github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?$/.exec(origin);
  if (!match) return null;
  return `https://github.com/${match[1]}/${match[2]}/blob/${branch}/${slash(repoRelativePath)}`;
}

function plain(text) {
  return text
    .replace(/<!--.*?-->/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[.;:]$/, '')
    .trim();
}

function slug(text) {
  return plain(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42);
}

function hash(text) {
  return createHash('sha1').update(text).digest('hex').slice(0, 10);
}

function stripGeneratedLines(lines) {
  let generated = false;
  return lines.map((line) => {
    if (line.includes(GENERATED_START)) generated = true;
    const out = generated ? '' : line;
    if (line.includes(GENERATED_END)) generated = false;
    return out;
  });
}

function gatherWrapped(lines, start, initial, indent) {
  const parts = [initial];
  let end = start;
  while (end + 1 < lines.length) {
    const next = lines[end + 1];
    if (!next.trim() || /^\s*(?:[-*]\s+|\d+\.\s+|#{1,6}\s+|\|)/.test(next)) break;
    const nextIndent = next.search(/\S/);
    if (nextIndent <= indent) break;
    parts.push(next.trim());
    end++;
  }
  return { text: parts.join(' '), end };
}

function contextText(headings, pseudoHeading) {
  return [...headings.map((h) => h.text), pseudoHeading].filter(Boolean).join(' / ');
}

function classify(context, text) {
  const joined = `${context} ${text}`;
  const owner = OREN.test(joined) ? 'oren' : AGENT.test(joined) ? 'agent' : 'agent';
  if (EXTERNAL.test(joined)) return { owner, bucket: 'blocked' };
  if (OREN.test(joined)) return { owner: 'oren', bucket: 'needs-oren' };
  if (/\bblocked\b|\bawaiting\b/i.test(joined)) return { owner, bucket: 'blocked' };
  if (DEFINITELY_LATER.test(context)) return { owner, bucket: 'later' };
  if (/\bbacklog\b/i.test(context) && !/current backlog/i.test(context)) return { owner, bucket: 'later' };
  return { owner, bucket: 'agent-ready' };
}

function explicitId(lines, lineIndex, text) {
  const around = `${lines[lineIndex - 1] ?? ''} ${lines[lineIndex] ?? ''} ${text}`;
  return /backlog-id:\s*([a-z0-9_-]+)/i.exec(around)?.[1] ?? null;
}

function annotation(lines, lineIndex, text, key) {
  const around = `${lines[lineIndex - 1] ?? ''} ${lines[lineIndex] ?? ''} ${text}`;
  return new RegExp(`backlog-${key}:\\s*([a-z-]+)`, 'i').exec(around)?.[1]?.toLowerCase() ?? null;
}

function makeTask(project, lines, lineIndex, text, context, config) {
  const cleaned = plain(text);
  if (!cleaned || /^no new\b/i.test(cleaned)) return null;
  if (/\bimplemented\b/i.test(cleaned) && /(?:←|already|done)/i.test(cleaned)) return null;
  const classification = classify(context, cleaned);
  const annotatedOwner = annotation(lines, lineIndex, text, 'owner');
  const annotatedBucket = annotation(lines, lineIndex, text, 'bucket');
  if (annotatedOwner === 'oren' || annotatedOwner === 'agent') classification.owner = annotatedOwner;
  if (['needs-oren', 'blocked', 'agent-ready', 'later'].includes(annotatedBucket)) {
    classification.bucket = annotatedBucket;
  } else if (annotatedOwner === 'oren') {
    classification.bucket = 'needs-oren';
  }
  if (project.mode === 'queued' && classification.bucket === 'agent-ready') {
    classification.bucket = 'later';
  }
  const lower = cleaned.toLowerCase();
  const rule = config.dedupeRules?.find(
    (candidate) =>
      candidate.all?.every((term) => lower.includes(term.toLowerCase())) &&
      (!candidate.any || candidate.any.some((term) => lower.includes(term.toLowerCase()))),
  );
  const sourceId = explicitId(lines, lineIndex, text);
  const id = sourceId ?? rule?.id ?? `${slug(project.name)}-${hash(`${project.sourceRel}\0${cleaned}`)}`;
  return {
    id,
    project: project.name,
    workspace: project.workspace,
    mode: project.mode,
    owner: classification.owner,
    bucket: classification.bucket,
    text: cleaned,
    sourcePath: project.plan,
    sourceRel: project.sourceRel,
    sourceUrl: project.sourceUrl ? `${project.sourceUrl}#L${lineIndex + 1}` : null,
    line: lineIndex + 1,
    heading: context,
    duplicateSources: [],
  };
}

export function parsePlanning(project, config) {
  if (project.mode === 'reference' || project.mode === 'retiring') return [];
  const rawLines = readFileSync(project.plan, 'utf8').split(/\r?\n/);
  const lines = stripGeneratedLines(rawLines);
  const headings = [];
  let pseudoHeading = '';
  const tasks = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      while (headings.length && headings.at(-1).level >= level) headings.pop();
      headings.push({ level, text: plain(heading[2]) });
      pseudoHeading = '';
      continue;
    }

    const bold = /^\s*\*\*(.+?)\*\*:?\s*$/.exec(line);
    if (bold) {
      pseudoHeading = plain(bold[1]);
      continue;
    }

    const context = contextText(headings, pseudoHeading);
    if (!TASK_HEADING.test(context) || IGNORE.test(context)) continue;

    const checkbox = /^(\s*)[-*]\s+\[([ xX])\]\s+(.+)$/.exec(line);
    if (checkbox) {
      if (checkbox[2].trim()) continue;
      const wrapped = gatherWrapped(lines, i, checkbox[3], checkbox[1].length);
      const task = makeTask(project, lines, i, wrapped.text, context, config);
      if (task) tasks.push(task);
      i = wrapped.end;
      continue;
    }

    const list = /^(\s*)(?:[-*]|\d+\.)\s+(.+)$/.exec(line);
    if (list && list[1].length === 0) {
      const wrapped = gatherWrapped(lines, i, list[2], 0);
      const task = makeTask(project, lines, i, wrapped.text, context, config);
      if (task) tasks.push(task);
      i = wrapped.end;
      continue;
    }

    if (/^\s*\|/.test(line) && OREN.test(context) && !/^\s*\|\s*[-:]+/.test(line)) {
      const cells = line
        .split('|')
        .slice(1, -1)
        .map((cell) => plain(cell));
      if (/^\d+$/.test(cells[0] ?? '') && cells[1] && !/^task$/i.test(cells[1])) {
        const task = makeTask(project, lines, i, cells[1], context, config);
        if (task) tasks.push(task);
      }
    }
  }

  return tasks;
}

export function loadConfig(configPath = DEFAULT_CONFIG) {
  return JSON.parse(readFileSync(configPath, 'utf8'));
}

export function discoverProjects({ codeRoot, config = loadConfig() }) {
  const projects = [];
  for (const workspace of config.workspaces) {
    const workspaceRoot = resolve(codeRoot, workspace.path);
    if (!existsSync(workspaceRoot)) continue;

    const candidates = [
      { name: workspace.rootProject, dir: workspaceRoot },
      ...readdirSync(workspaceRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
        .map((entry) => ({ name: entry.name, dir: join(workspaceRoot, entry.name) })),
    ];

    for (const candidate of candidates) {
      const plan = join(candidate.dir, 'PLANNING.md');
      if (!existsSync(plan)) continue;
      projects.push({
        ...candidate,
        plan,
        workspace: workspace.name,
        mode: config.projectModes?.[candidate.name] ?? 'active',
        sourceRel: slash(relative(codeRoot, plan) || 'PLANNING.md'),
        sourceUrl: githubSource(
          originUrl(existsSync(join(candidate.dir, '.git')) ? candidate.dir : workspaceRoot),
          'master',
          relative(existsSync(join(candidate.dir, '.git')) ? candidate.dir : workspaceRoot, plan),
        ),
        urgency: /\*\*Deadline:/i.test(readFileSync(plan, 'utf8')) ? 25 : 0,
      });
    }
  }

  const byPlan = new Map();
  for (const project of projects) byPlan.set(resolve(project.plan).toLowerCase(), project);
  return [...byPlan.values()];
}

const BUCKET_WEIGHT = {
  'needs-oren': 4,
  blocked: 3,
  'agent-ready': 2,
  later: 1,
};

export function dedupeTasks(tasks) {
  const groups = new Map();
  for (const task of tasks) {
    const existing = groups.get(task.id);
    if (!existing) {
      groups.set(task.id, task);
      continue;
    }
    const preferTask =
      BUCKET_WEIGHT[task.bucket] > BUCKET_WEIGHT[existing.bucket] ||
      (existing.project === 'workspace' && task.project !== 'workspace');
    const winner = preferTask ? task : existing;
    const duplicate = preferTask ? existing : task;
    winner.duplicateSources = [
      ...(winner.duplicateSources ?? []),
      { sourceRel: duplicate.sourceRel, line: duplicate.line },
      ...(duplicate.duplicateSources ?? []),
    ];
    groups.set(task.id, winner);
  }
  return [...groups.values()].sort(
    (a, b) =>
      BUCKET_WEIGHT[b.bucket] - BUCKET_WEIGHT[a.bucket] ||
      a.project.localeCompare(b.project) ||
      a.line - b.line,
  );
}

export function buildPortfolio({ codeRoot, configPath = DEFAULT_CONFIG } = {}) {
  const config = loadConfig(configPath);
  const resolvedCodeRoot = resolve(
    codeRoot ??
      (config.codeRoot ? resolve(dirname(configPath), config.codeRoot) : join(HERE, '..', '..')),
  );
  const projects = discoverProjects({ codeRoot: resolvedCodeRoot, config });
  const tasks = dedupeTasks(projects.flatMap((project) => parsePlanning(project, config)));
  return { codeRoot: resolvedCodeRoot, config, projects, tasks };
}

function sourceLink(task) {
  return task.sourceRel === 'PLANNING.md' ? task.sourceRel : `${task.sourceRel}#L${task.line}`;
}

function renderTask(task) {
  const duplicateNote = task.duplicateSources.length
    ? ` · ${task.duplicateSources.length} duplicate${task.duplicateSources.length === 1 ? '' : 's'} suppressed`
    : '';
  return `- [ ] **${task.project}** — ${task.text} ([source](${sourceLink(task)}))${duplicateNote} <!-- portfolio-task:${task.id} -->`;
}

export function renderPortfolio(portfolio) {
  const groups = {
    'needs-oren': portfolio.tasks.filter((task) => task.bucket === 'needs-oren'),
    blocked: portfolio.tasks.filter((task) => task.bucket === 'blocked'),
    'agent-ready': portfolio.tasks.filter((task) => task.bucket === 'agent-ready'),
    later: portfolio.tasks.filter((task) => task.bucket === 'later'),
  };
  const sourceCount = portfolio.projects.filter((project) => !['reference', 'retiring'].includes(project.mode)).length;
  const lines = [
    GENERATED_START,
    '## Portfolio Backlog',
    '',
    `> Generated by Brain Dump from ${sourceCount} active project planning files. Project \`PLANNING.md\` files remain canonical; complete or edit tasks at the linked source, then run \`npm run backlog\` in \`brain-dump/\`.`,
    '',
    `**Summary:** ${groups['needs-oren'].length} need Oren · ${groups.blocked.length} blocked · ${groups['agent-ready'].length} agent-ready · ${groups.later.length} later`,
    '',
    '### Needs Oren',
    '',
    ...(groups['needs-oren'].length ? groups['needs-oren'].map(renderTask) : ['_Nothing currently needs Oren._']),
    '',
    '### Blocked / awaiting external input',
    '',
    ...(groups.blocked.length ? groups.blocked.map(renderTask) : ['_Nothing is externally blocked._']),
    '',
    '<details>',
    `<summary>Agent-ready (${groups['agent-ready'].length})</summary>`,
    '',
    ...groups['agent-ready'].map(renderTask),
    '',
    '</details>',
    '',
    '<details>',
    `<summary>Later / project backlog (${groups.later.length})</summary>`,
    '',
    ...groups.later.map(renderTask),
    '',
    '</details>',
    GENERATED_END,
  ];
  return lines.join('\n');
}

export function updatePortfolioSection(planningPath, rendered) {
  const original = readFileSync(planningPath, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const normalized = rendered.replaceAll('\n', eol);
  const start = original.indexOf(GENERATED_START);
  const end = original.indexOf(GENERATED_END);
  let updated;

  if (start !== -1 && end !== -1 && end > start) {
    updated = `${original.slice(0, start)}${normalized}${original.slice(end + GENERATED_END.length)}`;
  } else {
    const anchor = /^## Current Backlog\s*$/m.exec(original);
    const index = anchor?.index ?? original.length;
    const before = original.slice(0, index).replace(/\s*$/, `${eol}${eol}`);
    const after = original.slice(index).replace(/^\s*/, '');
    updated = `${before}${normalized}${eol}${eol}${after}`;
  }

  if (updated === original) return false;
  writeFileSync(planningPath, updated, 'utf8');
  return true;
}
