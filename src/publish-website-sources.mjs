import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const branch = 'filter-sources';
const ref = `refs/heads/${branch}`;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const profiles = ['tw-normal', 'tw-hard', 'tw_hell_CT', 'tw_hell_PT'];

if (process.argv.length !== 3) throw new Error('Usage: node src/publish-website-sources.mjs <verified artifact folder>');
const artifact = path.resolve(process.argv[2]);
const report = JSON.parse(readFileSync(path.join(artifact, 'last-update.json'), 'utf8'));
const hours = report.Hours?.map(hour => hour.StartUnix) ?? [];
const generated = Date.parse(report.GeneratedUtc);
if (report.League !== 'Conquerors of Wraeclast' || report.Offline !== false
  || !Array.isArray(report.AcceptedPrices) || report.AcceptedPrices.length === 0
  || hours.length < 2 || !hours.every(hour => Number.isSafeInteger(hour) && hour > 0)
  || !Number.isFinite(generated) || generated <= 0) {
  throw new Error('Expected a verified online Conquerors of Wraeclast build.');
}
const latestHour = Math.max(...hours);
const files = profiles.map(profile => {
  const filter = `${profile}.filter`;
  const name = `${filter}.txt`;
  const bytes = readFileSync(path.join(artifact, 'website-sources', name));
  if (!bytes.length || !bytes.equals(readFileSync(path.join(artifact, filter)))) {
    throw new Error(`Website source does not match the generated filter: ${name}`);
  }
  return { name, bytes };
});
const license = 'LICENSE-NeverSink.txt';
files.push({ name: license, bytes: readFileSync(license) });

if (git('status', '--porcelain', '--untracked-files=no')) throw new Error('Expected a clean checkout.');
const branchLookup = spawnSync('git', ['ls-remote', '--exit-code', '--heads', 'origin', ref], { stdio: ['ignore', 'ignore', 'inherit'] });
if (branchLookup.status === 0) {
  git('fetch', '--no-tags', 'origin', ref);
  // A retry of just the publishing job can reuse an older build artifact.
  const previous = /^FilterTales-Exchange: (\d+) (\d+)$/m.exec(git('log', '-1', '--format=%B', 'FETCH_HEAD'));
  if (previous && (latestHour < Number(previous[1])
    || (latestHour === Number(previous[1]) && generated < Number(previous[2])))) {
    console.log('The published branch already has newer verified filters.');
    process.exit(0);
  }
  git('switch', '--detach', 'FETCH_HEAD');
} else if (branchLookup.status === 2) {
  git('switch', '--orphan', branch);
} else {
  throw new Error('Could not check the website sources branch.', { cause: branchLookup.error });
}

for (const { name, bytes } of files) writeFileSync(name, bytes);
git('add', '--', ...files.map(x => x.name));
if (git('diff', '--cached', '--name-only')) {
  git('-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
    'commit', '-m', 'Publish verified Conquerors website filter sources',
    '-m', `FilterTales-Exchange: ${latestHour} ${generated}`);
  git('push', 'origin', `HEAD:${ref}`);
  console.log(`Published four website sources with ${report.AcceptedPrices.length} verified prices.`);
} else {
  console.log('The four website sources are already current.');
}
