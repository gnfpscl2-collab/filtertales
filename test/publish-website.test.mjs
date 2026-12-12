import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const publisher = fileURLToPath(new URL('../src/publish-website-sources.mjs', import.meta.url));
const profiles = ['tw-normal', 'tw-hard', 'tw_hell_CT', 'tw_hell_PT'];
const ref = 'refs/heads/filter-sources';

test('publishes the four verified sources together and rejects older or invalid artifacts', t => {
  const temp = realpathSync(os.tmpdir());
  const root = mkdtempSync(path.join(temp, 'poe2-website-test-'));
  t.after(() => {
    assert.equal(path.dirname(realpathSync(root)), temp);
    rmSync(root, { recursive: true, force: true });
  });
  const remote = path.join(root, 'remote.git');
  const work = path.join(root, 'work');
  const artifact = path.join(root, 'artifact');
  mkdirSync(work);
  mkdirSync(path.join(artifact, 'website-sources'), { recursive: true });
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
  git(root, 'init', '--bare', '--quiet', remote);
  git(work, 'init', '--quiet', '-b', 'main');
  writeFileSync(path.join(work, 'README.md'), 'Working sources\n');
  writeFileSync(path.join(work, 'LICENSE-NeverSink.txt'), 'MIT license fixture\n');
  git(work, 'add', 'README.md', 'LICENSE-NeverSink.txt');
  git(work, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'Main');
  git(work, 'remote', 'add', 'origin', remote);

  function build(label, hour, league = 'Conquerors of Wraeclast') {
    writeFileSync(path.join(artifact, 'last-update.json'), JSON.stringify({
      League: league, Offline: false, AcceptedPrices: [{}],
      Hours: [{ StartUnix: hour }, { StartUnix: hour - 3600 }],
      GeneratedUtc: new Date((hour + 3600) * 1000).toISOString(),
    }));
    for (const name of profiles) {
      const filter = `${name}.filter`;
      const text = `# ${name} ${label}\n`;
      writeFileSync(path.join(artifact, filter), text);
      writeFileSync(path.join(artifact, 'website-sources', `${filter}.txt`), text);
    }
  }
  const publish = () => spawnSync(process.execPath, [publisher, artifact], { cwd: work, encoding: 'utf8' });
  const head = () => git(root, `--git-dir=${remote}`, 'rev-parse', ref);
  const hour = 1797123600;
  build('first', hour);
  let run = publish();
  assert.equal(run.status, 0, run.stderr);
  const first = head();
  assert.deepEqual(git(root, `--git-dir=${remote}`, 'ls-tree', '--name-only', ref).split('\n').sort(),
    [...profiles.map(name => `${name}.filter.txt`), 'LICENSE-NeverSink.txt'].sort());

  build('newer', hour + 3600);
  run = publish();
  assert.equal(run.status, 0, run.stderr);
  const newer = head();
  assert.notEqual(newer, first);
  for (const name of profiles) {
    assert.equal(git(root, `--git-dir=${remote}`, 'show', `${ref}:${name}.filter.txt`), `# ${name} newer`);
  }

  build('stale', hour);
  run = publish();
  assert.equal(run.status, 0, run.stderr);
  assert.equal(head(), newer);

  build('other league', hour + 7200, 'Standard');
  assert.notEqual(publish().status, 0);
  build('mismatch', hour + 7200);
  writeFileSync(path.join(artifact, 'tw-normal.filter'), 'Wrong filter\n');
  assert.notEqual(publish().status, 0);
  assert.equal(head(), newer);
});
