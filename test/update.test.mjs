import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { ROOT, loadProject, publishFiles, update } from '../src/update.mjs';
import { DIVINE, EXALTED } from '../src/economy.mjs';
import { DEFAULT_SOUNDS, FADED_CRISIS_FRAGMENT, ABYSS_ITEMS, LEAGUE_ITEMS } from '../src/filter.mjs';

const SOUND_FILES = Object.values(DEFAULT_SOUNDS).sort();
async function scratch(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'poe2-github-test-'));
  t.after(async () => {
    const relative = path.relative(path.resolve(os.tmpdir()), path.resolve(directory));
    assert.ok(!relative.startsWith('..') && !path.isAbsolute(relative) && path.basename(directory).startsWith('poe2-github-test-'));
    await fs.rm(directory, { recursive: true, force: true });
  });
  return directory;
}

async function copyProject(t, customSounds, includeAssets = true) {
  const root = await scratch(t);
  const config = JSON.parse(await fs.readFile(path.join(ROOT, 'config.json'), 'utf8'));
  config.customSounds = customSounds;
  await fs.writeFile(path.join(root, 'config.json'), JSON.stringify(config));
  await fs.copyFile(path.join(ROOT, 'currency-map.json'), path.join(root, 'currency-map.json'));
  await fs.mkdir(path.join(root, 'upstream'));
  for (const entry of config.upstream.files) await fs.copyFile(path.join(ROOT, 'upstream', entry.file), path.join(root, 'upstream', entry.file));
  if (includeAssets) {
    await fs.mkdir(path.join(root, 'assets', 'sounds'), { recursive: true });
    for (const name of SOUND_FILES) await fs.copyFile(path.join(ROOT, 'assets', 'sounds', name), path.join(root, 'assets', 'sounds', name));
  }
  return root;
}

test('project validates pinned sources and all four profiles', async () => {
  const project = await loadProject();
  assert.equal(project.sources.size, 2);
  assert.equal(ABYSS_ITEMS.length, 26);
  assert.equal(LEAGUE_ITEMS.length, 657);
  assert.equal(project.mapping.length, 712);
  assert.equal(project.mapping.length, 55 + LEAGUE_ITEMS.length);
  for (const item of ABYSS_ITEMS) {
    const mapped = project.mapping.find(mapped => mapped.metadata_id === item.metadata_id);
    for (const key of ['base_type', 'metadata_id', 'item_class']) assert.equal(mapped?.[key], item[key]);
    assert.notEqual(item.item_class, 'Quest Items');
  }
  const contentClasses = ['Stackable Currency', 'Tablet', 'Map Fragments', 'Breachstones', 'Augment', 'Incubators', 'Pinnacle Keys', 'Omen', 'Expedition Logbook', 'Support Gems',
    'Vault Keys', 'Uncut Skill Gems', 'Uncut Spirit Gems', 'Uncut Support Gems'];
  assert.deepEqual([...new Set(LEAGUE_ITEMS.map(item => item.item_class))].sort(), [...contentClasses].sort());
  assert.deepEqual([...new Set(LEAGUE_ITEMS.map(item => item.content))].sort(),
    ['breach', 'temple', 'ritual', 'delirium', 'expedition', 'soul_core', 'idol', 'rune', 'lineage_gem', 'conquerors',
      'currency', 'essence', 'fragments', 'uncut_gem'].sort());
  for (const item of LEAGUE_ITEMS) {
    const mapped = project.mapping.find(mapped => mapped.metadata_id === item.metadata_id);
    for (const key of ['base_type', 'metadata_id', 'item_class', 'gem_level']) assert.equal(mapped?.[key], item[key]);
    assert.ok(contentClasses.includes(item.item_class), `${item.base_type}: only non-equipment content classes`);
  }
  for (const [Class, min, max] of [['Uncut Skill Gems', 1, 20], ['Uncut Spirit Gems', 4, 20], ['Uncut Support Gems', 1, 5]]) {
    assert.deepEqual(LEAGUE_ITEMS.filter(item => item.item_class === Class).map(item => item.gem_level).sort((a, b) => a - b),
      Array.from({ length: max - min + 1 }, (_, i) => min + i), `${Class}: each supported level has its own mapping`);
  }
  for (const name of ["Mórrigan's Insight", "Oisín's Oath", 'Thaumaturgic Flux (Level 20)']) {
    assert.ok(project.mapping.some(item => item.base_type === name), `${name}: canonical Unicode and level suffix accepted`);
  }
  const fragment = project.mapping.find(item => item.base_type === 'Faded Crisis Fragment');
  for (const [key, value] of Object.entries(FADED_CRISIS_FRAGMENT)) assert.equal(fragment[key], value);
  assert.notEqual(fragment.item_class, 'Quest Items');
  assert.equal(project.config.customSounds, true);
  assert.deepEqual(project.config.sounds, DEFAULT_SOUNDS);
  assert.deepEqual(project.config.profiles.map(p => [p.minItemLevel, p.maxItemLevel]), [[1, 65], [65, 0], [82, 0], [82, 0]]);
  assert.deepEqual(project.config.profiles.map(p => p.showAllOrdinaryEquipment ?? false), [true, true, false, false]);
  assert.deepEqual(project.config.profiles.map(p => p.strictEndgame ?? false), [false, false, true, true]);
  assert.deepEqual(project.config.profiles.map(p => p.selectiveLoot ?? false), [false, false, false, true]);
  assert.deepEqual(project.config.profiles.map(p => p.materialTier), [undefined, 'greater', 'greater-exalted', 'greater-exalted']);
  assert.deepEqual(project.config.profiles.map(p => p.file), ['tw-normal.filter', 'tw-hard.filter', 'tw_hell_CT.filter', 'tw_hell_PT.filter']);
});

test('the 1.0.0c compatibility update pins NeverSink 1.0.1a and excludes retired exchange names', async () => {
  const { config, mapping } = await loadProject();
  assert.equal(config.upstream.release, '1.0.1a');
  assert.equal(config.upstream.commit, '8d52bb0f8c2134739cc06bf99bd8d16dda0f1941');
  assert.equal(config.league, 'Conquerors of Wraeclast');
  for (const name of ['Vision Rune', 'Lesser Vision Rune', 'Greater Vision Rune', 'Rune of Acrobatics',
    'Omen of Chaotic Effectiveness', 'Omen of Chaotic Monsters', 'Omen of Chaotic Quantity', 'Omen of Chaotic Rarity']) {
    assert.equal(mapping.some(item => item.base_type === name), false, `${name}: retired names are not emitted by price rules`);
  }
  const liberation = mapping.find(item => item.base_type === 'Rune of Liberation');
  assert.equal(liberation?.item_class, 'Augment');
  assert.equal(liberation?.metadata_id, 'Metadata/Items/SoulCores/RuneOfTheAncients16', 'the renamed rune preserves its verified exchange identity');
  assert.ok(mapping.some(item => item.base_type === 'Perfect Vision Rune'), 'the distinct Perfect Vision Rune remains mapped');
  const conquerors = mapping.filter(item => item.content === 'conquerors');
  assert.equal(conquerors.filter(item => item.item_class === 'Stackable Currency').length, 18);
  assert.equal(conquerors.filter(item => item.item_class === 'Pinnacle Keys').length, 3);
  for (const [oldName, name, equipment] of [
    ['Crimson Copper', 'Sanguar Resin', 'Weapon'],
    ['Crimson Leather', 'Sanguar Thread', 'Armour'],
    ['Crimson Silver', 'Sanguar Oil', 'Jewellery'],
  ]) {
    assert.equal(mapping.some(item => item.base_type === oldName), false, oldName);
    const item = conquerors.find(item => item.base_type === name);
    assert.equal(item?.item_class, 'Stackable Currency');
    assert.equal(item?.metadata_id, `Metadata/Items/Currency/ConquerorsReforge${equipment}ModTier`);
  }
});

test('selective loot requires a boolean and strict Endgame rules', async t => {
  const root = await copyProject(t, false, false);
  const configFile = path.join(root, 'config.json');
  const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
  for (const selectiveLoot of ['true', null, 1]) {
    const profiles = config.profiles.map((profile, i) => i === 3 ? { ...profile, selectiveLoot } : profile);
    await fs.writeFile(configFile, JSON.stringify({ ...config, profiles }));
    await assert.rejects(loadProject(root), /selective|profile/i);
  }
  for (const change of [{ strictEndgame: false }, { sourceMode: 'Leveling', strictEndgame: false, materialTier: undefined }]) {
    const profiles = config.profiles.map((profile, i) => i === 3 ? { ...profile, ...change } : profile);
    await fs.writeFile(configFile, JSON.stringify({ ...config, profiles }));
    await assert.rejects(loadProject(root), /selective|profile|Endgame/i);
  }
});

test('strict endgame selection requires a boolean and an Endgame source', async t => {
  const root = await copyProject(t, false, false);
  const configFile = path.join(root, 'config.json');
  const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
  for (const strictEndgame of ['true', null, 1]) {
    const profiles = config.profiles.map((profile, i) => i === 2 ? { ...profile, strictEndgame } : profile);
    await fs.writeFile(configFile, JSON.stringify({ ...config, profiles }));
    await assert.rejects(loadProject(root), /strict|profile/i);
  }
  const profiles = config.profiles.map((profile, i) => i === 0 ? { ...profile, strictEndgame: true } : profile);
  await fs.writeFile(configFile, JSON.stringify({ ...config, profiles }));
  await assert.rejects(loadProject(root), /strict|Endgame|profile/i);
});

test('material cutoff requires a known preset and an Endgame source', async t => {
  const root = await copyProject(t, false, false);
  const configFile = path.join(root, 'config.json');
  const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
  for (const materialTier of ['all', true, null, 1, '', 'Greater']) {
    const profiles = config.profiles.map((profile, i) => i === 1 ? { ...profile, materialTier } : profile);
    await fs.writeFile(configFile, JSON.stringify({ ...config, profiles }));
    await assert.rejects(loadProject(root), /material|tier|profile|preset/i);
  }
  const profiles = config.profiles.map((profile, i) => i === 0 ? { ...profile, materialTier: 'greater' } : profile);
  await fs.writeFile(configFile, JSON.stringify({ ...config, profiles }));
  await assert.rejects(loadProject(root), /material|tier|Endgame|profile/i);
});

test('the six active files contain complete PCM audio with the exact configured filenames', async () => {
  assert.equal(SOUND_FILES.length, 6);
  assert.ok(!SOUND_FILES.includes('0011.wav'));
  for (const name of SOUND_FILES) {
    const bytes = await fs.readFile(path.join(ROOT, 'assets', 'sounds', name));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', name);
    assert.equal(bytes.toString('ascii', 8, 12), 'WAVE', name);
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, `${name}: complete RIFF container`);
    const chunks = new Map();
    for (let offset = 12; offset + 8 <= bytes.length;) {
      const id = bytes.toString('ascii', offset, offset + 4);
      const length = bytes.readUInt32LE(offset + 4);
      assert.ok(offset + 8 + length <= bytes.length, `${name}: complete ${id} chunk`);
      chunks.set(id, bytes.subarray(offset + 8, offset + 8 + length));
      offset += 8 + length + (length % 2);
    }
    assert.ok(chunks.get('fmt ')?.length >= 16, `${name}: format chunk`);
    assert.equal(chunks.get('fmt ').readUInt16LE(0), 1, `${name}: PCM encoding`);
    assert.equal(chunks.get('fmt ').readUInt16LE(2), 2, `${name}: stereo`);
    assert.equal(chunks.get('fmt ').readUInt32LE(4), 22050, `${name}: sample rate`);
    assert.equal(chunks.get('fmt ').readUInt16LE(14), 16, `${name}: bits per sample`);
    assert.ok(chunks.get('data')?.length > 0, `${name}: audible sample data`);
  }
});

test('the Pinnacle Key mapping rejects quest IDs, spoofed classes and mismatched base types', async t => {
  const root = await copyProject(t, true, false);
  const mappingFile = path.join(root, 'currency-map.json');
  const mapping = JSON.parse(await fs.readFile(mappingFile, 'utf8'));
  const index = mapping.findIndex(item => item.base_type === 'Faded Crisis Fragment');
  assert.ok(index >= 0);
  for (const change of [
    { metadata_id: 'Metadata/Items/QuestItems/BurningMonolithKey2' },
    { item_class: 'Quest Items' },
    { item_class: 'Stackable Currency' },
    { item_class: undefined },
    { base_type: 'Chaos Orb' },
  ]) {
    const altered = [...mapping];
    altered[index] = { ...mapping[index], ...change };
    await fs.writeFile(mappingFile, JSON.stringify(altered));
    await assert.rejects(loadProject(root), /Invalid\/duplicate currency allowlist entry/);
  }
});

test('the Abyss mapping cannot be spoofed through the ordinary currency allowlist', async t => {
  const root = await copyProject(t, false, false);
  const mappingFile = path.join(root, 'currency-map.json');
  const mapping = JSON.parse(await fs.readFile(mappingFile, 'utf8'));
  const invitation = ABYSS_ITEMS.find(item => item.base_type === "Kulemak's Invitation");
  const omen = ABYSS_ITEMS.find(item => item.base_type === 'Omen of Light');
  for (const item of [
    invitation,
    { ...invitation, metadata_id: 'Metadata/Items/QuestItems/Abyss/AbyssPinnacleKeyQuest' },
    { ...invitation, item_class: 'Quest Items' },
    { ...invitation, item_class: 'Pinnacle Keys' },
    { ...omen, item_class: 'Stackable Currency' },
    { ...omen, metadata_id: 'Metadata/Items/Currency/CurrencyModValues' },
  ]) {
    await fs.writeFile(mappingFile, JSON.stringify([...mapping, item]));
    await assert.rejects(loadProject(root), /Invalid(?:\/duplicate| Abyss) currency allowlist entry/);
  }
});

test('content mappings reject duplicate entries, quest variants and equipment spoofing', async t => {
  const root = await copyProject(t, false, false);
  const mappingFile = path.join(root, 'currency-map.json');
  const mapping = JSON.parse(await fs.readFile(mappingFile, 'utf8'));
  const breachstone = LEAGUE_ITEMS.find(item => item.base_type === 'Breachstone');
  assert.ok(breachstone);
  for (const item of [
    breachstone,
    { ...breachstone, metadata_id: 'Metadata/Items/QuestItems/Gallows/Endgame/Breachstone' },
    { ...breachstone, item_class: 'Quest Items' },
    { ...breachstone, metadata_id: DIVINE },
    { ...breachstone, item_class: 'Stackable Currency' },
    { ...breachstone, base_type: 'Iron Cuirass' },
  ]) {
    await fs.writeFile(mappingFile, JSON.stringify([...mapping, item]));
    await assert.rejects(loadProject(root), /Invalid(?:\/duplicate| content) currency allowlist entry/);
  }
});

test('Unicode base type support still rejects filter syntax injection', async t => {
  const root = await copyProject(t, false, false);
  const mappingFile = path.join(root, 'currency-map.json');
  const mapping = JSON.parse(await fs.readFile(mappingFile, 'utf8'));
  for (const base_type of ['Orb"\nHide', 'Orb\\Hide', 'Orb\tHide', 'Orb\rHide', 'Orb;Hide']) {
    const altered = [{ ...mapping[0], base_type }, ...mapping.slice(1)];
    await fs.writeFile(mappingFile, JSON.stringify(altered));
    await assert.rejects(loadProject(root), /Invalid\/duplicate currency allowlist entry/);
  }
});

test('native offline build works without audio assets and preserves unrelated files', async t => {
  const root = await copyProject(t, false, false);
  const output = await scratch(t);
  await fs.mkdir(path.join(output, 'sounds'));
  await fs.writeFile(path.join(output, 'sounds', SOUND_FILES[0]), 'user-provided-audio');
  await fs.writeFile(path.join(output, 'keep.txt'), 'unrelated');
  const report = await update({ root, output, offline: true, fetchImpl: () => { throw new Error('Network must not be used'); } });
  assert.equal(report.Offline, true);
  assert.equal(report.AcceptedPrices.length, 0);
  assert.equal(report.MappingCounts.Total, 55 + LEAGUE_ITEMS.length);
  assert.deepEqual(report.MappingCounts.Content, Object.fromEntries(
    [...new Set(LEAGUE_ITEMS.map(item => item.content))].map(content => [content, LEAGUE_ITEMS.filter(item => item.content === content).length])));
  assert.equal(report.CustomSoundsEnabled, false);
  assert.deepEqual(report.SoundFiles, []);
  assert.deepEqual(report.WebsiteSources, report.Profiles.map(profile => `website-sources/${profile.file}.txt`));
  for (const profile of report.Profiles) {
    const text = await fs.readFile(path.join(output, profile.file), 'utf8');
    assert.match(text, /BEGIN PERSONAL ITEMLEVEL RANGE/);
    assert.doesNotMatch(text, /^[ \t]*CustomAlertSound\w*\b/m);
    assert.equal(await fs.readFile(path.join(output, 'website-sources', `${profile.file}.txt`), 'utf8'), text, 'website copy contains the full generated native filter');
  }
  assert.equal(await fs.readFile(path.join(output, 'sounds', SOUND_FILES[0]), 'utf8'), 'user-provided-audio');
  assert.equal(await fs.readFile(path.join(output, 'keep.txt'), 'utf8'), 'unrelated');
  for (const name of SOUND_FILES.slice(1)) await assert.rejects(fs.readFile(path.join(output, 'sounds', name)), { code: 'ENOENT' });
});

test('custom audio build installs six active WAVs and preserves valid installed replacements', async t => {
  const root = await copyProject(t, true);
  const output = await scratch(t);
  await fs.mkdir(path.join(output, 'sounds'));
  const installed = await fs.readFile(path.join(root, 'assets', 'sounds', SOUND_FILES[0]));
  installed[installed.length - 1] ^= 1;
  await fs.writeFile(path.join(output, 'sounds', SOUND_FILES[0]), installed);
  const report = await update({ root, output, offline: true });
  assert.equal(report.CustomSoundsEnabled, true);
  assert.deepEqual(report.SoundFiles, SOUND_FILES);
  assert.deepEqual(report.SoundMapping, DEFAULT_SOUNDS);
  await assert.rejects(fs.readFile(path.join(output, 'sounds', '0011.wav')), { code: 'ENOENT' });
  assert.deepEqual(await fs.readFile(path.join(output, 'sounds', SOUND_FILES[0])), installed);
  for (const name of SOUND_FILES.slice(1)) assert.deepEqual(await fs.readFile(path.join(output, 'sounds', name)), await fs.readFile(path.join(root, 'assets', 'sounds', name)));
  for (const profile of report.Profiles) {
    const text = await fs.readFile(path.join(output, profile.file), 'utf8');
    const references = [...new Set([...text.matchAll(/CustomAlertSoundOptional "sounds\/([^"\r\n]+)"/g)].map(match => match[1]))].sort();
    assert.deepEqual(references, SOUND_FILES, 'every referenced filename exists with matching case');
    assert.equal(await fs.readFile(path.join(output, 'website-sources', `${profile.file}.txt`), 'utf8'), text, 'website copy contains the full generated custom filter');
  }
});

test('online generator renders fetched high-value currency and emits provenance', async t => {
  const root = await copyProject(t, false, false);
  const output = await scratch(t);
  const { config: { league } } = await loadProject(root);
  const id = 'Metadata/Items/Currency/CurrencyFractureRare';
  const rows = [
    { league, market_pair: [EXALTED, DIVINE], volume_traded: { [EXALTED]: 1000, [DIVINE]: 10 } },
    { league, market_pair: [id, DIVINE], volume_traded: { [id]: 100, [DIVINE]: 200 } },
    { league, market_pair: [FADED_CRISIS_FRAGMENT.metadata_id, DIVINE], volume_traded: { [FADED_CRISIS_FRAGMENT.metadata_id]: 100, [DIVINE]: 200 } },
  ];
  const report = await update({ root, output, now: 15000, fetchImpl: async url => new Response(JSON.stringify({ next_change_id: Number(url.split('/').at(-1)) + 3600, markets: rows })) });
  assert.equal(report.Offline, false);
  assert.equal(report.League, league);
  assert.equal(report.Hours.length, 3);
  assert.equal(report.AcceptedPrices.find(p => p.BaseType === 'Fracturing Orb').DivinePerItem, 2);
  const fragment = report.AcceptedPrices.find(p => p.BaseType === 'Faded Crisis Fragment');
  assert.equal(fragment.DivinePerItem, 2);
  assert.equal(fragment.MetadataId, FADED_CRISIS_FRAGMENT.metadata_id);
  assert.equal(fragment.ItemClass, 'Pinnacle Keys');
  const text = await fs.readFile(path.join(output, report.Profiles[0].file), 'utf8');
  assert.match(text, /Verified unit value >= 1 Divine[\s\S]*?"Fracturing Orb"[\s\S]*?PlayAlertSound 1 250/);
  assert.match(text, /Class == "Pinnacle Keys"\n\s*BaseType == "Faded Crisis Fragment"/);
  assert.doesNotMatch(text, /^[ \t]*CustomAlertSound\w*\b/m);
  assert.equal(report.CustomSoundsEnabled, false);
  assert.deepEqual(report.SoundFiles, []);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(output, 'last-update.json'), 'utf8')).Hours, report.Hours);
});

test('network/league failure preserves all prior generated bytes and report', async t => {
  const output = await scratch(t);
  const first = await update({ output, offline: true });
  const names = [...first.Profiles.map(p => p.file), ...first.WebsiteSources, 'last-update.json'];
  const before = await Promise.all(names.map(name => fs.readFile(path.join(output, name))));
  await assert.rejects(update({ output, fetchImpl: async () => new Response('{}', { status: 503 }) }), /503/);
  await assert.rejects(update({ output, league: 'Missing', now: 15000, fetchImpl: async url => new Response(JSON.stringify({ next_change_id: Number(url.split('/').at(-1)) + 3600, markets: [] })) }), /fewer than two/);
  for (const [index, name] of names.entries()) assert.deepEqual(await fs.readFile(path.join(output, name)), before[index]);
});

test('changed upstream source hash is rejected', async t => {
  const root = await scratch(t);
  await fs.copyFile(path.join(ROOT, 'config.json'), path.join(root, 'config.json'));
  await fs.copyFile(path.join(ROOT, 'currency-map.json'), path.join(root, 'currency-map.json'));
  await fs.mkdir(path.join(root, 'upstream'));
  await fs.writeFile(path.join(root, 'upstream', 'Regular.filter'), 'modified upstream');
  await assert.rejects(loadProject(root), /checksum mismatch/);
});

test('custom audio mode requires a boolean setting', async t => {
  const root = await copyProject(t, 'false');
  await assert.rejects(loadProject(root), /customSounds|custom sound/i);
});

test('sound mappings reject missing categories, unexpected categories and unsafe filenames', async t => {
  const root = await copyProject(t, true, false);
  const configFile = path.join(root, 'config.json');
  const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
  const { maps, ...missingMaps } = DEFAULT_SOUNDS;
  for (const sounds of [
    missingMaps,
    { ...DEFAULT_SOUNDS, extra: 'extra.wav' },
    { ...DEFAULT_SOUNDS, value: '../0161.wav' },
    { ...DEFAULT_SOUNDS, value: '0161.wav\nHide' },
    { ...DEFAULT_SOUNDS, value: '0161.mp3' },
  ]) {
    await fs.writeFile(configFile, JSON.stringify({ ...config, sounds }));
    await assert.rejects(loadProject(root), /Invalid sound filenames or categories/);
  }
});

test('missing or corrupt source audio cannot replace an existing valid build', async t => {
  for (const scenario of ['missing', 'bad header', 'truncated']) {
    await t.test(scenario, async t => {
      const root = await copyProject(t, false);
      const output = await scratch(t);
      const first = await update({ root, output, offline: true });
      const names = [...first.Profiles.map(p => p.file), ...first.WebsiteSources, 'last-update.json'];
      const before = await Promise.all(names.map(name => fs.readFile(path.join(output, name))));
      const configFile = path.join(root, 'config.json');
      const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
      await fs.writeFile(configFile, JSON.stringify({ ...config, customSounds: true }));
      const audioFile = path.join(root, 'assets', 'sounds', DEFAULT_SOUNDS.pinnacle);
      if (scenario === 'missing') await fs.unlink(audioFile);
      else if (scenario === 'bad header') await fs.writeFile(audioFile, 'not a WAV file');
      else {
        const original = await fs.readFile(audioFile);
        await fs.writeFile(audioFile, original.subarray(0, 44));
      }
      await assert.rejects(update({ root, output, offline: true }), scenario === 'missing' ? { code: 'ENOENT' } : /Invalid WAV audio/);
      for (const [index, name] of names.entries()) assert.deepEqual(await fs.readFile(path.join(output, name)), before[index]);
      assert.deepEqual((await fs.readdir(output)).sort(), [...first.Profiles.map(p => p.file), 'last-update.json', 'website-sources'].sort(), 'no partial audio or staged files were published');
    });
  }
});

test('corrupt installed audio is rejected before filters or the update report change', async t => {
  const root = await copyProject(t, true);
  const output = await scratch(t);
  const first = await update({ root, output, offline: true });
  const names = [...first.Profiles.map(p => p.file), ...first.WebsiteSources, 'last-update.json'];
  const before = await Promise.all(names.map(name => fs.readFile(path.join(output, name))));
  await fs.writeFile(path.join(output, 'sounds', DEFAULT_SOUNDS.value), 'damaged installed file');
  await assert.rejects(update({ root, output, offline: true }), /Invalid WAV audio/);
  for (const [index, name] of names.entries()) assert.deepEqual(await fs.readFile(path.join(output, name)), before[index]);
  assert.equal(await fs.readFile(path.join(output, 'sounds', DEFAULT_SOUNDS.value), 'utf8'), 'damaged installed file');
});

test('staging errors leave existing files unchanged and clean temporary files', async t => {
  const output = await scratch(t);
  await fs.writeFile(path.join(output, 'a.filter'), 'old');
  await fs.mkdir(path.join(output, 'blocked.filter'));
  await assert.rejects(publishFiles(output, new Map([['a.filter', 'new'], ['blocked.filter', 'bad']])));
  assert.equal(await fs.readFile(path.join(output, 'a.filter'), 'utf8'), 'old');
  assert.equal((await fs.readdir(output)).some(name => name.endsWith('.tmp')), false);
  await assert.rejects(publishFiles(output, new Map([['../escape.filter', 'bad']])), /Invalid generated output path/);
});
