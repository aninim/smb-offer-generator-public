import { join } from 'node:path';
import { buildPortfolio, renderPortfolio, updatePortfolioSection } from './portfolio-core.mjs';

const args = new Set(process.argv.slice(2));
const portfolio = buildPortfolio();
const rendered = renderPortfolio(portfolio);
const planningPath = join(portfolio.codeRoot, 'PLANNING.md');

if (args.has('--dry-run')) {
  console.log(rendered);
  process.exit(0);
}

const changed = updatePortfolioSection(planningPath, rendered);
const counts = Object.groupBy(portfolio.tasks, (task) => task.bucket);
const activeSources = portfolio.projects.filter(
  (project) => !['reference', 'retiring'].includes(project.mode),
).length;
console.log(
  `${changed ? 'updated' : 'unchanged'} ${planningPath}\n` +
    `${portfolio.tasks.length} tasks from ${activeSources} active planning files: ` +
    `${counts['needs-oren']?.length ?? 0} need Oren, ` +
    `${counts.blocked?.length ?? 0} blocked, ` +
    `${counts['agent-ready']?.length ?? 0} agent-ready, ` +
    `${counts.later?.length ?? 0} later`,
);
