import abyssItems from '../abyss-items.json' with { type: 'json' };
import leagueItems from '../league-items.json' with { type: 'json' };

export const ABYSS_ITEMS = Object.freeze(abyssItems.map(Object.freeze));
export const LEAGUE_ITEMS = Object.freeze(leagueItems.map(Object.freeze));
const specialItems = [...ABYSS_ITEMS, ...LEAGUE_ITEMS];
const isSpecialItem = item => specialItems.some(known => ['base_type', 'item_class', 'metadata_id', 'gem_level'].every(key => known[key] === item[key]));

const equipmentClasses = [
  'Amulets', 'Belts', 'Body Armours', 'Boots', 'Bows', 'Bucklers',
  'Crest Shields', 'Crossbows', 'Daggers', 'Foci', 'Gloves', 'Helmets',
  'One Hand Maces', 'One Hand Swords', 'Quarterstaves', 'Quivers', 'Rings',
  'Sceptres', 'Spears', 'Staves', 'Talismans', 'Targes', 'Tower Shields',
  'Traps', 'Two Hand Maces', 'Two Hand Swords', 'Wands',
];
const jewelleryClasses = ['Amulets', 'Belts', 'Rings'];
const accessoryClasses = [...jewelleryClasses, 'Jewels'];

const showBlocks = /^Show[^\r\n]*\r?\n(?:[ \t]+\S[^\r\n]*(?:\r?\n|$))+/gm;
const quoteNames = names => [...new Set(names)].sort().map(name => `"${name}"`).join(' ');
export const DEFAULT_SOUNDS = Object.freeze({
  value: '0161.wav', chaos: '0090.wav', maps: '0398.wav', exceptional: '0397.wav',
  pinnacle: '777.wav', ab: '0103.wav',
});
export const FADED_CRISIS_FRAGMENT = Object.freeze({
  base_type: 'Faded Crisis Fragment', metadata_id: 'Metadata/Items/Pinnacle/BurningMonolithKey2',
  item_class: 'Pinnacle Keys',
});

export function validateSounds(sounds) {
  const keys = Object.keys(DEFAULT_SOUNDS);
  if (!sounds || typeof sounds !== 'object' || Array.isArray(sounds)
    || Object.keys(sounds).length !== keys.length
    || keys.some(key => typeof sounds[key] !== 'string' || !/^[A-Za-z0-9_-]{1,80}\.wav$/i.test(sounds[key]))) {
    throw new Error('Invalid sound filenames or categories.');
  }
  return sounds;
}

function grade(block) {
  const header = block.split(/\r?\n/, 1)[0];
  if (/\$tier->restex\b|\$type->gold\b/.test(header)) return 0;
  if (/\$type->uniques\b/.test(header)) return 0;
  if (/\$type->sockets->general \$tier->[sa]\b/.test(header)) return 2;
  if (/\$type->exoticbases\b|\$type->endgame->normalcraft->economy\b/.test(header)) return 1;
  if (/\$tier->s\b|!apex_stier\b/.test(header)) return 3;
  if (/\$tier->a\b|!(?:currency|fragments|xeno)_a\b/.test(header)) return 2;
  if (/\$tier->b\b|!(?:currency|fragments|xeno)_b\b|!exotics_btier\b/.test(header)) return 1;
  return 0;
}

function setActions(block, actions) {
  const newline = block.includes('\r\n') ? '\r\n' : '\n';
  for (const [action, value] of Object.entries(actions)) {
    const pattern = new RegExp(`^[ \\t]*${action}[^\\r\\n]*`, 'gm');
    const line = `    ${action} ${value}`;
    if (pattern.test(block)) block = block.replace(pattern, line);
    else {
      const insertion = block.indexOf('\n') + 1;
      block = block.slice(0, insertion) + line + newline + block.slice(insertion);
    }
  }
  return block;
}

const sActions = {
  SetFontSize: '45', SetTextColor: '255 0 0 255', SetBorderColor: '255 0 0 255',
  SetBackgroundColor: '255 255 255 255', PlayEffect: 'Red', MinimapIcon: '0 Red Star',
};
const aActions = {
  SetTextColor: '255 165 0 255', SetBorderColor: '255 165 0 255',
  SetBackgroundColor: '255 255 255 255', MinimapIcon: '1 Orange Diamond',
};

function nativeCurrencyBActions(source) {
  const block = [...source.matchAll(showBlocks)].map(match => match[0])
    .find(value => /\$type->currency \$tier->b\b/.test(value.split(/\r?\n/, 1)[0]));
  if (!block) throw new Error('Upstream native currency B palette missing.');
  const actions = {};
  for (const action of ['SetFontSize', 'SetTextColor', 'SetBorderColor', 'SetBackgroundColor', 'PlayAlertSound', 'PlayEffect', 'MinimapIcon']) {
    const value = block.match(new RegExp(`^[ \\t]*${action}[ \\t]+([^\\r\\n]+)`, 'm'))?.[1];
    if (!value) throw new Error(`Upstream native currency B action missing: ${action}`);
    actions[action] = value;
  }
  return actions;
}

function customAlert(block, filename) {
  const newline = block.includes('\r\n') ? '\r\n' : '\n';
  let result = block.replace(/^[ \t]*CustomAlertSound(?:Optional)?\b[^\r\n]*(?:\r?\n|$)/gm, '');
  if (!/^[ \t]*PlayAlertSound(?:Positional)?\b/m.test(result)) result = setActions(result, { PlayAlertSound: '2 250' });
  return result.trimEnd() + newline + `    CustomAlertSoundOptional "sounds/${filename}" 250` + newline;
}

function exceptional(block) {
  const header = block.split(/\r?\n/, 1)[0];
  return /\$type->exotic->(?:exceptional|state)\b|\$type->exoticmods\b|!uniques_exceptional\b|\$tier->restex\b/.test(header)
    || (/\$type->ut->/.test(header) && /^[ \t]*UnidentifiedItemTier\s+>=\s*[3-9]\b/m.test(block))
    || (/\$type->waystones\b/.test(header) && /!maps_special[bc]\b/.test(header));
}

export function baselineFloors(source) {
  const sections = [...source.matchAll(/^# \[\[2600\]\].*?(?=^# \[\[2700\]\])/gms)];
  if (!sections.length) throw new Error('Upstream currency section changed. Review the new source.');
  const floors = new Map();
  for (const block of sections.at(-1)[0].split(/(?=^(?:Show |Hide ))/m)) {
    const header = block.match(/^Show #[^\r\n]*\$type->currency \$tier->([sab])\b/);
    if (!header) continue;
    const names = block.match(/^[ \t]*BaseType == ([^\r\n]+)/m);
    if (!names) throw new Error('Upstream currency tier has no exact BaseType list.');
    for (const name of names[1].matchAll(/"([^"]+)"/g)) floors.set(name[1], { s: 3, a: 2, b: 1 }[header[1]]);
  }
  for (const name of ['Divine Orb', 'Mirror of Kalandra', "Hinekora's Lock"]) {
    if (floors.get(name) !== 3) throw new Error(`Upstream top-tier guard failed: ${name}`);
  }
  return floors;
}

export function applyVisualPolicy(source) {
  return source.replace(/^Show[^\r\n]*\r?\n(?:(?!^(?:Show|Hide)\b).)*/gms, block => {
    if (grade(block) === 3) return setActions(block, sActions);
    if (grade(block) === 2) {
      const actions = { ...aActions };
      if (/^[ \t]*PlayEffect /m.test(block)) actions.PlayEffect = 'Orange Temp';
      return setActions(block, actions);
    }
    return block;
  });
}

function matchesStringCondition(line, value) {
  const expression = line.trim().replace(/^(?:Class|BaseType)\s+/, '');
  const operator = expression.match(/^(==|!=|!)/)?.[1];
  const names = [...expression.matchAll(/"([^"]+)"/g)].map(match => match[1]);
  if (!names.length) throw new Error('Unrecognized source string condition.');
  const hit = names.some(name => operator === '==' || operator === '!=' ? value === name : value.includes(name));
  return operator === '!=' || operator === '!' ? !hit : hit;
}

export function applyAbyssVisuals(source) {
  const groups = new Map();
  for (const item of ABYSS_ITEMS) {
    if (item.item_class === 'Tablet') continue;
    if (!groups.has(item.item_class)) groups.set(item.item_class, []);
    groups.get(item.item_class).push(item.base_type);
  }

  return source.replace(showBlocks, block => {
    if (/^[ \t]*Continue\b/m.test(block)) return block;
    const classLines = block.match(/^[ \t]*Class[^\r\n]+/gm) ?? [];
    const baseLines = block.match(/^[ \t]*BaseType[^\r\n]+/gm) ?? [];
    const clones = [];
    for (const [itemClass, names] of groups) {
      if (!classLines.every(line => matchesStringCondition(line, itemClass))) continue;
      const subset = names.filter(name => baseLines.every(line => matchesStringCondition(line, name)));
      if (!subset.length) continue;
      clones.push(setActions(block, {
        Class: `== ${quoteNames([itemClass])}`, BaseType: `== ${quoteNames(subset)}`,
        SetTextColor: '0 255 0 255', SetBorderColor: '0 255 0 255', SetBackgroundColor: '255 255 0 255',
      }));
    }
    return clones.length ? '# BEGIN PERSONAL ABYSS COLOURS\n' + clones.join('\n')
      + '# END PERSONAL ABYSS COLOURS\n' + block : block;
  });
}

function applyTabletVisuals(filter, upstream) {
  const blocks = [...upstream.matchAll(showBlocks)].map(match => match[0]);
  const waystoneStyle = {};
  for (const [tier, actions] of [
    ['decomap1', ['SetFontSize', 'SetBorderColor']],
    ['waystone_t15', ['SetTextColor', 'SetBackgroundColor', 'PlayEffect', 'MinimapIcon']],
  ]) {
    const matches = blocks.filter(block => block.split(/\r?\n/, 1)[0].includes(`$type->waystones $tier->${tier} `));
    if (matches.length !== 1) throw new Error(`Upstream T15 Waystone rule missing or duplicated: ${tier}`);
    for (const action of actions) {
      const value = matches[0].match(new RegExp(`^[ \\t]*${action}[ \\t]+([^\\r\\n]+)`, 'm'))?.[1];
      if (!value) throw new Error(`Upstream T15 Waystone action missing: ${action}`);
      waystoneStyle[action] = value;
    }
  }
  const tabletNames = [...new Set([...upstream.matchAll(/^[ \t]*BaseType == [^\r\n]+/gm)]
    .flatMap(([line]) => [...line.matchAll(/"([^"]+ Tablet)"/g)].map(match => match[1])))];
  if (!tabletNames.length) throw new Error('Upstream Tablet names missing.');

  return filter.replace(showBlocks, block => {
    // Terminal rules override the full visual style without changing inherited actions on hidden drops.
    if (block.startsWith('Show # S+') || /^[ \t]*Continue\b/m.test(block)) return block;
    const classes = block.match(/^[ \t]*Class\b[^\r\n]+/gm) ?? [];
    if (!classes.every(line => matchesStringCondition(line, 'Tablet'))) return block;
    const bases = block.match(/^[ \t]*BaseType\b[^\r\n]+/gm) ?? [];
    const names = tabletNames.filter(name => bases.every(line => matchesStringCondition(line, name)));
    if (bases.length && !names.length) return block;
    const isTabletOnly = classes.some(line => line.trim() === 'Class == "Tablet"');
    if (isTabletOnly) return setActions(block, waystoneStyle);
    const tabletOnly = block.replace(/^[ \t]*(?:Class|BaseType)\b[^\r\n]*(?:\r?\n|$)/gm, '');
    const conditions = bases.length ? { Class: '== "Tablet"', BaseType: `== ${quoteNames(names)}` } : { Class: '== "Tablet"' };
    const clone = setActions(tabletOnly, { ...conditions, ...waystoneStyle });
    return '# BEGIN PERSONAL TABLET VISUALS\n' + clone.trimEnd() + '\n# END PERSONAL TABLET VISUALS\n' + block;
  });
}

function addLevel75Gloves(source) {
  const anchors = [...source.matchAll(/^Show #[^\r\n]*\$type->endgame->normalcraft->economy \$tier->group1t1\b/gm)];
  if (anchors.length !== 1) throw new Error('Level-75 glove source anchor changed.');
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  const rule = [
    '# BEGIN PERSONAL GLOVE LEVEL75',
    'Show # Personal level-75 gloves $tier->a',
    '    Rarity Normal Magic Rare', '    Class == "Gloves"',
    '    ItemLevel == 75', '    UnidentifiedItemTier < 3',
    ...Object.entries({ SetFontSize: '43', ...aActions, PlayAlertSound: '1 250', PlayEffect: 'Orange Temp' })
      .map(([action, value]) => `    ${action} ${value}`),
    '', '# END PERSONAL GLOVE LEVEL75', '',
  ].join(newline);
  return source.slice(0, anchors[0].index) + rule + source.slice(anchors[0].index);
}

export function addItemLevelRange(source, minimum, maximum, protectJewellery = false) {
  if (!Number.isInteger(minimum) || !Number.isInteger(maximum)
    || minimum < 1 || maximum < 0 || (maximum > 0 && maximum < minimum)) {
    throw new Error('Invalid personal item-level range.');
  }
  for (const name of equipmentClasses) {
    if (!source.includes(`"${name}"`)) throw new Error(`Upstream equipment class missing: ${name}`);
  }
  const markers = [...source.matchAll(/^#={20,}\r?\n# \[\[0900\]\] Endgame Flasks[ \t]*\r?\n#={20,}\r?$/gm)];
  if (!markers.length) throw new Error('Actual upstream section 0900 marker missing.');
  // shortcut: earlier terminal safeguards include some T2 gear; review before enforcing a stricter range.
  const lines = ['# BEGIN PERSONAL ITEMLEVEL RANGE'];
  const classes = protectJewellery ? equipmentClasses.filter(name => !jewelleryClasses.includes(name)) : equipmentClasses;
  for (const [operator, bound] of [['<', minimum > 1 ? minimum : 0], ['>', maximum]]) {
    if (!bound) continue;
    lines.push(
      `Hide # Ordinary equipment ${operator === '<' ? 'below' : 'above'} the selected item-level range`,
      '    Rarity Normal Magic Rare', `    Class == ${quoteNames(classes)}`,
      `    ItemLevel ${operator} ${bound}`, '',
    );
  }
  if (protectJewellery && minimum > 1) lines.push(
    'Hide # Ordinary jewellery and jewels below the selected range; level 80+ is protected',
    '    Rarity Normal Magic Rare', `    Class == ${quoteNames(accessoryClasses)}`,
    `    ItemLevel < ${Math.min(minimum, 80)}`, '',
  );
  lines.push('# END PERSONAL ITEMLEVEL RANGE', '', '');
  const insertion = markers.at(-1).index;
  return source.slice(0, insertion) + lines.join('\n') + source.slice(insertion);
}

function showOrdinaryEquipment(source, minimum, maximum) {
  const rarityByTier = {
    normalmagicendgame: 'Normal Magic',
    raresendgame: 'Rare',
    final: 'Normal Magic Rare',
  };
  const hideRules = /^Hide # \$type->hidelayer \$tier->(normalmagicendgame|raresendgame|final)[ \t]*\r?\n(?:[ \t]+\S[^\r\n]*(?:\r?\n|$))+/gm;
  const anchors = [...source.matchAll(hideRules)];
  if (anchors.length !== 3 || new Set(anchors.map(match => match[1])).size !== 3) {
    throw new Error('Upstream ordinary equipment hide rules changed.');
  }
  return source.replace(hideRules, (block, tier) => {
    const areaCondition = block.match(/^[ \t]+(AreaLevel >= \d+)[ \t]*\r?$/m)?.[1];
    if (Boolean(areaCondition) !== (tier !== 'final')) {
      throw new Error(`Upstream ordinary equipment area condition changed: ${tier}`);
    }
    const newline = block.includes('\r\n') ? '\r\n' : '\n';
    return [
      '# BEGIN PERSONAL ORDINARY EQUIPMENT',
      `Show # Personal ordinary equipment (${tier})`,
      `    Class == ${quoteNames(equipmentClasses)}`,
      `    Rarity ${rarityByTier[tier]}`,
      `    ItemLevel >= ${minimum}`,
      ...(maximum > 0 ? [`    ItemLevel <= ${maximum}`] : []),
      ...(areaCondition ? [`    ${areaCondition}`] : []),
      '    SetFontSize 32', '# END PERSONAL ORDINARY EQUIPMENT', '', block,
    ].join(newline);
  });
}

function showHiddenMaterials(source) {
  const hidden = /^Hide #[^\r\n]*\$type->(xenotiering|sockets->general|specialcurrency->wombgifts|currency(?:->(?:emotions|catalysts|essence|omen))?|fragments->generic) \$tier->(?:exhide|supplieslow)\b[^\r\n]*\r?\n(?:[ \t]+\S[^\r\n]*(?:\r?\n|$))+/gm;
  return source.replace(hidden, (block, category) => {
    const newline = block.includes('\r\n') ? '\r\n' : '\n';
    const conditions = block.trimEnd().split(/\r?\n/).slice(1)
      .filter(line => !/^[ \t]*Set(?:FontSize|TextColor|BackgroundColor)\b/.test(line));
    // The original mixed fragment rule also matches tablets, which have a separate display policy.
    if (category === 'fragments->generic') conditions.unshift('    Class == "Map Fragments"');
    return [
      '# BEGIN PERSONAL MATERIAL DISPLAY', 'Show # Display currency and crafting materials',
      ...conditions, '    SetFontSize 32', '# END PERSONAL MATERIAL DISPLAY', '', block,
    ].join(newline);
  });
}

export function materialTierPolicy(source, preset) {
  if (preset === undefined) return { hideRules: '', lowerOrbsAndShards: new Set() };
  if (!['greater', 'greater-exalted'].includes(preset)) throw new Error('Invalid material tier.');
  const blocks = [...source.matchAll(/^(?:Show|Hide)[^\r\n]*\r?\n(?:[ \t]+\S[^\r\n]*(?:\r?\n|$))+/gm)].map(match => match[0]);
  const names = (type, tier) => {
    const matches = blocks.filter(block => block.split(/\r?\n/, 1)[0].includes(`$type->${type} $tier->${tier} `));
    const line = matches[0]?.match(/^[ \t]*BaseType[ \t]+==[ \t]+([^\r\n]+)/m)?.[1];
    if (matches.length !== 1 || !line) throw new Error(`Material tier source changed: ${type}/${tier}`);
    return [...line.matchAll(/"([^"]+)"/g)].map(match => match[1]);
  };
  const currency = [
    ...['c', 'd', 'e', 'supplymagic', 'supplieslow'].flatMap(tier => names('currency', tier)),
    // Preserve explicit low-material exclusions when the new economy moves them into tier B.
    "Gemcutter's Prism", 'Gnawed Collarbone', 'Preserved Jawbone', "Vaal Arcanist's Infuser", 'Vaal Siphoner',
  ];
  const hiddenCurrency = preset === 'greater' ? currency.filter(name => !name.startsWith('Greater '))
    : [...currency, 'Greater Regal Orb', "Greater Jeweller's Orb", 'Greater Orb of Augmentation',
      'Greater Orb of Transmutation', 'Perfect Orb of Augmentation', 'Perfect Orb of Transmutation']
      .filter(name => !['Exalted Orb', 'Orb of Alchemy', 'Greater Exalted Orb'].includes(name));
  for (const name of hiddenCurrency) if (!source.includes(`"${name}"`)) throw new Error(`Material tier currency absent: ${name}`);
  const materials = [
    ...['c', 'd'].flatMap(tier => names('currency->essence', tier)),
    ...names('currency->catalysts', 'c'),
    ...['c', 'd', 'e'].flatMap(tier => names('currency->emotions', tier)),
  ];
  const augments = ['c', 'd', 'e', 'supplylow', 'socketleveling1', 'socketleveling2'].flatMap(tier => names('sockets->general', tier));
  const hideRules = [
    '# BEGIN PERSONAL MATERIAL TIER',
    `# ${preset}: fixed item/tier cutoff, independent of stack size; verified S+ takes priority.`,
    'Hide # Lower crafting currencies and selected low materials',
    '    Class == "Incubators" "Stackable Currency"', `    BaseType == ${quoteNames([...hiddenCurrency, ...materials])}`, '',
    'Hide # Lower runes and soul cores',
    '    Class == "Augment"', `    BaseType == ${quoteNames(augments)}`, '',
    '# END PERSONAL MATERIAL TIER', '',
  ].join('\n');
  const lowerOrbsAndShards = new Set(hiddenCurrency.filter(name => /\b(?:Orb|Shard)\b/.test(name)));
  return { hideRules, lowerOrbsAndShards };
}

export function applyEndgameVisibility(source) {
  const blocks = [...source.matchAll(showBlocks)].map(match => match[0]);
  const header = block => block.split(/\r?\n/, 1)[0];
  const find = (type, tier) => {
    const matches = blocks.filter(block => header(block).includes(`$type->${type} $tier->${tier} `));
    if (matches.length !== 1) throw new Error(`Strict endgame source group missing or duplicated: ${type}/${tier}`);
    return matches[0];
  };
  const names = block => {
    const line = block.match(/^[ \t]*BaseType[ \t]+==[ \t]+([^\r\n]+)/m)?.[1];
    if (!line) throw new Error('Strict endgame source group has no exact BaseType list.');
    return [...line.matchAll(/"([^"]+)"/g)].map(match => match[1]);
  };
  const hide = block => block.replace(/^Show\b/, 'Hide')
    .replace(/^[ \t]*(?:PlayAlertSound(?:Positional)?|CustomAlertSound\w*|PlayEffect|MinimapIcon)\b[^\r\n]*(?:\r?\n|$)/gm, '');
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  const craft = find('endgame->normalcraft->economy', 'group1t1');
  const beltAnchor = find('chancing', 'chanceany');
  const beltGate = [
    '# BEGIN PERSONAL HELL BELTS',
    ...['ItemLevel < 82', 'UnidentifiedItemTier < 4', 'Identified True'].flatMap(condition => [
      'Hide # Personal hell: ordinary belts require unidentified tier four and item level 82',
      '    Rarity Normal Magic Rare', '    Class == "Belts"', `    ${condition}`, '',
    ]),
    '# END PERSONAL HELL BELTS', '',
  ].join(newline);
  const lowUnique = find('uniques', 'hideable');
  const uniqueExclusions = `!= ${quoteNames(names(lowUnique))}`;
  const lowAugments = ['c', 'd', 'e', 'supplylow'].map(tier => find('sockets->general', tier));
  const lowNames = new Set(lowAugments.flatMap(names));
  for (const tier of ['socketleveling1', 'socketleveling2']) {
    const block = find('sockets->general', tier);
    if (names(block).some(name => !lowNames.has(name))) throw new Error('Strict augment leveling exceptions changed.');
    lowAugments.push(block);
  }
  const lowMaterials = [
    ...['c', 'd'].map(tier => find('currency->essence', tier)),
    find('currency->catalysts', 'c'),
    ...['c', 'd', 'e'].map(tier => find('currency->emotions', tier)),
  ];
  for (const block of lowMaterials) names(block);
  const hidden = new Set([...lowAugments, ...lowMaterials, lowUnique]);
  const uniqueBypasses = new Set(['loreweaverecipe', 'corrupteduniques'].map(tier => find('uniques', tier)));
  if (!/^[ \t]*Rarity Normal[ \t]*\r?$/m.test(craft)) throw new Error('Strict crafting source changed.');
  const gearClasses = equipmentClasses.filter(name => !jewelleryClasses.includes(name));
  const gate = [
    '# BEGIN PERSONAL STRICT ENDGAME GEAR',
    '# Earlier special-item safeguards and the explicit level-75 glove exception take priority.',
    'Hide # Personal hell: ordinary equipment below item level 82',
    '    Rarity Normal Magic Rare',
    `    Class == ${quoteNames(gearClasses.filter(name => name !== 'Gloves'))}`,
    '    ItemLevel < 82', '',
    'Hide # Personal hell: gloves below item level 82 except the level-75 exception',
    '    Rarity Normal Magic Rare', '    Class == "Gloves"',
    '    ItemLevel < 82', '    ItemLevel != 75', '',
    ...['UnidentifiedItemTier < 2', 'Identified True'].flatMap(condition => [
      'Hide # Personal hell: ordinary equipment must be unidentified tier two or higher',
      '    Rarity Normal Magic Rare', `    Class == ${quoteNames(gearClasses)}`,
      `    ${condition}`, '',
    ]),
    'Hide # Personal hell: ordinary jewellery and jewels below item level 80',
    '    Rarity Normal Magic Rare', `    Class == ${quoteNames(accessoryClasses)}`,
    '    ItemLevel < 80', '',
    '# END PERSONAL STRICT ENDGAME GEAR', '', '',
  ].join(newline);
  const lastTiered = find('ut->magic', 'anyremaining4j');
  const beltFallbacks = ['rare', 'magic'].map(rarity => setActions(
    find(`ut->${rarity}`, 'anyremaining4j').replace(/^[ \t]*AreaLevel\b[^\r\n]*\r?\n/gm, ''),
    { Class: '== "Belts"', Identified: 'False', ItemLevel: '>= 82' },
  )).join(newline);
  const tieredFallbacks = ['rare', 'magic'].map(rarity => setActions(
    find(`ut->${rarity}`, 'gear2c').replace(/^[ \t]*(?:BaseType|AreaLevel)\b[^\r\n]*\r?\n/gm, ''),
    { Class: `== ${quoteNames(gearClasses)}`, Identified: 'False', UnidentifiedItemTier: '>= 2' },
  )).join(newline);
  const lastJewellery = find('endgame->jewellery', 'jt4');
  const jewelleryFallbacks = [find('leveling->rare->universal', 'jewellery'),
    find('leveling->normalmagicremarkable', 'jewellery')]
    .map(block => setActions(block.replace(/^[ \t]*AreaLevel\b[^\r\n]*\r?\n/gm, ''), { ItemLevel: '>= 80' })).join(newline);
  const lastJewel = find('jewels->generic', 'anymagic');
  const jewelFallbacks = ['anyrare', 'anymagic'].map(tier => setActions(
    find('jewels->generic', tier).replace(/^[ \t]*BaseType\b[^\r\n]*\r?\n/gm, ''),
    { ItemLevel: '>= 80' },
  )).join(newline);
  return source.replace(showBlocks, block => {
    let result = hidden.has(block) ? hide(block) : block;
    if (uniqueBypasses.has(block)) {
      if (/^[ \t]*BaseType\b/m.test(block)) throw new Error('Strict unique bypass source changed.');
      result = setActions(result, { BaseType: uniqueExclusions });
    }
    if (block === lowUnique) result = setActions(block, { Class: `== ${quoteNames(jewelleryClasses)}`, ItemLevel: '> 80' }) + newline + result;
    if (block === lastTiered) result += newline + beltFallbacks + newline + tieredFallbacks;
    if (block === lastJewellery) result += newline + jewelleryFallbacks;
    if (block === lastJewel) result += newline + jewelFallbacks;
    if (block === beltAnchor) result += newline + beltGate;
    return block === craft ? gate + result : result;
  });
}

function tabletRule(block) {
  const header = block.split(/\r?\n/, 1)[0];
  const newline = block.includes('\r\n') ? '\r\n' : '\n';
  const baseLine = block.match(/^[ \t]*BaseType[ \t]+==[ \t]+([^\r\n]+)/m);
  if (!baseLine) return null;
  const tablets = [...baseLine[1].matchAll(/"([^"]+)"/g)].filter(match => match[1].endsWith(' Tablet'));
  if (!tablets.length) return null;
  const classLine = block.match(/^[ \t]*Class[ \t]+(==[ \t]+)?((?:"[^"\r\n]+"[ \t]*)+)[ \t]*$/m);
  if (classLine && ![...classLine[2].matchAll(/"([^"]+)"/g)]
    .some(match => classLine[1] ? match[1] === 'Tablet' : 'Tablet'.includes(match[1]))) return null;
  let clone = block.slice(0, baseLine.index) + `    BaseType == ${quoteNames(tablets.map(match => match[1]))}`
    + block.slice(baseLine.index + baseLine[0].length);
  let conditions = '';
  if (!/^[ \t]*Class\b/m.test(clone)) conditions += '    Class == "Tablet"' + newline;
  if (/\$type->fragments->generic \$tier->[abc]\b/.test(header) && !/^[ \t]*Rarity\b/m.test(clone)) {
    conditions += '    Rarity Normal Magic Rare' + newline;
  }
  const firstLine = clone.indexOf('\n') + 1;
  return clone.slice(0, firstLine) + conditions + clone.slice(firstLine);
}

export function applySelectiveLoot(source) {
  const blocks = [...source.matchAll(showBlocks)].map(match => match[0]);
  for (const marker of ['$type->chancing $tier->chancea ', '$type->chancing $tier->chanceany ',
    '$type->uniques $tier->t1 ', '$type->uniques $tier->t2 ', '$type->uniques $tier->multispecialhigh ',
    '$type->fragments->generic $tier->a ', '$type->fragments->generic $tier->b ']) {
    if (!blocks.some(block => block.split(/\r?\n/, 1)[0].includes(marker))) {
      throw new Error(`Selective loot source group missing: ${marker}`);
    }
  }
  const selected = source.replace(showBlocks, block => {
    const header = block.split(/\r?\n/, 1)[0];
    if (/\$type->(?:currency\b|sockets->general\b|exoticbases\b|exotic->(?:exceptional|state)\b|exoticmods\b|chancing\b|waystones\b)/.test(header)
      || /\$type->uniques \$tier->(?:t1|t2|sekhemaring|multispecialhigh)\b/.test(header)) return block;
    if (/\$type->fragments->generic \$tier->[ab]\b/.test(header)) return tabletRule(block) ?? '';
    if (/\$type->fragments->generic \$tier->restex\b/.test(header)) {
      return setActions(block, { Class: '== "Tablet"', Rarity: 'Normal Magic Rare' });
    }
    return '';
  });
  return selected + '\n# PT: hide everything outside the explicit selection.\nHide\n    DisableDropSound True\n';
}

export function applyCategorySounds(source, sounds = DEFAULT_SOUNDS) {
  validateSounds(sounds);
  return source.replace(showBlocks, block => {
    const header = block.split(/\r?\n/, 1)[0];
    if (/^[ \t]*Continue\b/m.test(block)) return block;
    // Gold has no personal item grade; keep it quiet instead of sounding for every gold pile.
    if (/\$type->gold\b/.test(header)) return block;
    const newline = block.includes('\r\n') ? '\r\n' : '\n';
    if (exceptional(block)) return customAlert(block, sounds.exceptional);
    if (/\$type->waystones\b/.test(header)) return customAlert(block, sounds.maps);
    const fallback = grade(block) >= 1 || /\$type->uniques\b/.test(header) ? customAlert(block, sounds.ab) : block;
    const clone = tabletRule(block);
    if (!clone) return fallback;
    return '# BEGIN PERSONAL TABLET SOUND' + newline + customAlert(clone, sounds.maps)
      + '# END PERSONAL TABLET SOUND' + newline + fallback;
  });
}

function chaosProtection(source, price, nativeB, customSounds, sounds) {
  const template = [...source.matchAll(showBlocks)].map(match => match[0]).filter(block => {
    const header = block.split(/\r?\n/, 1)[0];
    if (!/\$type->(?:currency(?: |->(?:essence|catalysts|emotions|omen|splinter) )|sockets->general |fragments->generic |xenotiering |gems->lineage |maplike->special |verisium )/.test(header)
      || /^[ \t]*Rarity Unique[ \t]*\r?$/m.test(block)) return false;
    const classLines = block.match(/^[ \t]*Class[^\r\n]+/gm) ?? [];
    if (!classLines.every(line => {
      const exact = /\bClass == /.test(line);
      return [...line.matchAll(/"([^"]+)"/g)].some(match => exact
        ? match[1] === (price.ItemClass ?? 'Stackable Currency')
        : (price.ItemClass ?? 'Stackable Currency').includes(match[1]));
    })) return false;
    const names = block.match(/^[ \t]*BaseType == ([^\r\n]+)/m)?.[1];
    return names && [...names.matchAll(/"([^"]+)"/g)].some(match => match[1] === price.BaseType);
  }).sort((a, b) => Number(/^[ \t]*Class\b/m.test(a)) - Number(/^[ \t]*Class\b/m.test(b))).at(-1);
  const header = template?.split(/\r?\n/, 1)[0].replace(/^Show[^$]*/, '') ?? '$type->currency $tier->b';
  const actions = template?.split(/\r?\n/).filter(line => /^[ \t]*(?:Set\w+|Play\w+|MinimapIcon)\b/.test(line))
    ?? Object.entries(nativeB).map(([action, value]) => `    ${action} ${value}`);
  const lines = [`Show # PT Verified unit value >= 1 Chaos; ${header}`,
    `    Class == ${quoteNames([price.ItemClass ?? 'Stackable Currency'])}`,
    `    BaseType ${price.GemLevel === undefined ? '== ' : ''}${quoteNames([price.GemLevel === undefined ? price.BaseType : price.BaseType.replace(/ \(Level \d+\)$/, '')])}`];
  if (price.GemLevel !== undefined) lines.push(`    GemLevel == ${price.GemLevel}`);
  if (price.ItemClass === 'Tablet') lines.push('    Rarity Normal Magic Rare');
  let rule = applyVisualPolicy([...lines, ...actions, ''].join('\n'));
  if (customSounds) rule = applyCategorySounds(rule, sounds);
  return applyAbyssVisuals(rule);
}

export function renderFilter({ source, prices, league, profile, release, dataLabel, customSounds = false, sounds = DEFAULT_SOUNDS }) {
  if (typeof customSounds !== 'boolean') throw new Error('customSounds must be a boolean.');
  if (profile.strictEndgame !== undefined && typeof profile.strictEndgame !== 'boolean') throw new Error('strictEndgame must be a boolean.');
  if (profile.selectiveLoot !== undefined && (typeof profile.selectiveLoot !== 'boolean' || (profile.selectiveLoot && (!profile.strictEndgame || profile.sourceMode !== 'Endgame')))) throw new Error('Invalid selective loot profile.');
  if (profile.showAllOrdinaryEquipment !== undefined && (typeof profile.showAllOrdinaryEquipment !== 'boolean' || (profile.showAllOrdinaryEquipment && profile.strictEndgame))) throw new Error('Invalid ordinary equipment visibility profile.');
  validateSounds(sounds);
  const floors = baselineFloors(source);
  const nativeB = nativeCurrencyBActions(source);
  for (const value of [league, profile.file, release, dataLabel]) {
    if (typeof value !== 'string' || /[\r\n\x00-\x1f]/.test(value)) throw new Error('Invalid filter header value.');
  }
  for (const price of prices) {
    const pinnacle = price.BaseType === FADED_CRISIS_FRAGMENT.base_type
      && price.MetadataId === FADED_CRISIS_FRAGMENT.metadata_id && price.ItemClass === FADED_CRISIS_FRAGMENT.item_class
      && price.GemLevel === undefined && source.includes('Class == "Pinnacle Keys"');
    const special = isSpecialItem({ base_type: price.BaseType, item_class: price.ItemClass, metadata_id: price.MetadataId, gem_level: price.GemLevel });
    const specialCandidate = specialItems.some(item => item.base_type === price.BaseType || item.metadata_id === price.MetadataId);
    const currency = !specialCandidate && price.GemLevel === undefined && (!price.ItemClass || price.ItemClass === 'Stackable Currency') && source.includes(`"${price.BaseType}"`);
    if (!/^[\p{L}][\p{L}\p{M}0-9 ',():\-]{1,90}$/u.test(price.BaseType)
      || !Number.isFinite(price.DivinePerItem) || price.DivinePerItem < 0
      || (price.ChaosPerItem !== undefined && (!Number.isFinite(price.ChaosPerItem) || price.ChaosPerItem < 0))
      || !(pinnacle || special || currency)) throw new Error('Invalid/unrecognized currency price.');
  }
  const fixed = ['Mirror of Kalandra', "Hinekora's Lock", 'Divine Orb'];
  const rareGroups = new Map();
  for (const price of prices.filter(price => price.DivinePerItem >= 1 && !fixed.includes(price.BaseType))) {
    const itemClass = price.ItemClass ?? 'Stackable Currency';
    const key = `${itemClass}|${price.GemLevel ?? ''}`;
    if (!rareGroups.has(key)) rareGroups.set(key, { itemClass, gemLevel: price.GemLevel, names: [] });
    rareGroups.get(key).names.push(price.BaseType);
  }
  const groups = new Map([[1, []], [2, []]]);
  for (const price of prices) {
    if (specialItems.some(item => item.base_type === price.BaseType)) continue;
    if (price.ItemClass && price.ItemClass !== 'Stackable Currency') continue;
    if ([...fixed, 'Chaos Orb'].includes(price.BaseType) || price.DivinePerItem >= 1) continue;
    const rank = price.DivinePerItem >= 0.1 ? 2 : price.DivinePerItem >= 0.01 ? 1 : 0;
    if (rank > (floors.get(price.BaseType) ?? 0)) groups.get(rank).push(price.BaseType);
  }
  const lines = [
    '# Personal PoE2 filter - derivative of NeverSink (MIT; see LICENSE-NeverSink.txt)',
    `# Upstream release: ${release} | mode: ${profile.file}`,
    `# Ordinary equipment ItemLevel: ${profile.minItemLevel}..${profile.maxItemLevel} (0 upper means unbounded); early upstream safeguards take priority.`,
    '# Equipment required level is not a supported condition. DropLevel is not used as a substitute.',
    `# Economy league: ${league} | ${dataLabel}`,
    '# Estimated historical unit values. No price-based Hide. Reload manually in game.',
    `# Custom sounds: ${customSounds ? 'enabled' : 'disabled; built-in PoE2 alerts only'}`,
    '# Fixed S+ personal priority (independent of price data)',
  ];
  const addRule = (label, names, actions, filename, areaLevel = false, itemClass = 'Stackable Currency', gemLevel) => {
    lines.push(`Show # ${label}`);
    if (areaLevel) lines.push('    AreaLevel >= 65');
    lines.push(`    Class == ${quoteNames([itemClass])}`,
      `    BaseType ${gemLevel === undefined ? '== ' : ''}${quoteNames(gemLevel === undefined ? names : names.map(name => name.replace(/ \(Level \d+\)$/, '')))}`);
    if (gemLevel !== undefined) lines.push(`    GemLevel == ${gemLevel}`);
    if (itemClass === 'Tablet') lines.push('    Rarity Normal Magic Rare');
    for (const [action, value] of Object.entries(actions)) lines.push(`    ${action} ${value}`);
    if (customSounds) lines.push(`    CustomAlertSoundOptional "sounds/${filename}" 250`);
    lines.push('');
  };
  addRule('S+ Mirror of Kalandra and Hinekora\'s Lock', fixed.slice(0, 2), { ...sActions, PlayAlertSound: '6 250' }, sounds.pinnacle);
  addRule('S+ Divine Orb = one Divine, all areas', ['Divine Orb'], { ...sActions, PlayAlertSound: '1 250' }, sounds.value);
  const material = materialTierPolicy(source, profile.materialTier);
  lines.push('# BEGIN PERSONAL ECONOMY');
  for (const { itemClass, gemLevel, names } of rareGroups.values()) {
    addRule('S+ Verified unit value >= 1 Divine, regardless of upstream tier, all areas', names,
      { ...sActions, PlayAlertSound: '1 250' }, sounds.value, false, itemClass, gemLevel);
  }
  if (profile.selectiveLoot) {
    // Same-hour conversions can round an exact one-Chaos rate a few machine steps below one.
    for (const price of prices.filter(price => price.ChaosPerItem >= 1 - 8 * Number.EPSILON && price.DivinePerItem < 1
      && ![...fixed, 'Chaos Orb', 'Gold'].includes(price.BaseType)
      && !material.lowerOrbsAndShards.has(price.BaseType))) {
      lines.push(chaosProtection(source, price, nativeB, customSounds, sounds));
    }
  }
  if (profile.strictEndgame) {
    for (const name of ['Inscribed Ultimatum', 'Djinn Barya']) {
      if (!source.includes(`BaseType == "${name}"`)) throw new Error(`Trial key source missing: ${name}`);
    }
    lines.push('# BEGIN PERSONAL TRIAL KEY HIDE', 'Hide # Personal hell: unwanted trial keys, all levels and rarities',
      '    BaseType == "Djinn Barya" "Inscribed Ultimatum"', '# END PERSONAL TRIAL KEY HIDE', '');
    lines.push('# BEGIN PERSONAL GEM LEVEL HIDE', 'Hide # Personal hell: uncut skill and spirit gems below level 19',
      '    BaseType "Uncut Skill Gem" "Uncut Spirit Gem"', '    GemLevel < 19', '# END PERSONAL GEM LEVEL HIDE', '');
  }
  if (material.hideRules) lines.push(material.hideRules);
  for (const rank of [2, 1]) {
    if (!groups.get(rank).length) continue;
    const actions = rank === 2
      ? { SetFontSize: '43', ...aActions, PlayAlertSound: '1 250', PlayEffect: 'Orange Temp' }
      : nativeB;
    // shortcut: lower-value visual promotions retain upstream campaign exceptions until requested otherwise.
    addRule(`Personal economy promotion tier ${rank}`, groups.get(rank), actions, sounds.ab, true);
  }
  lines.push('# END PERSONAL ECONOMY');
  addRule('Chaos category, after verified >=1 Divine priority', ['Chaos Orb'], nativeB, sounds.chaos);
  if (profile.sourceMode === 'Endgame') {
    lines.push('# BEGIN PERSONAL GOLD HIDE', 'Hide # Personal hard and hell: all gold piles',
      '    BaseType == "Gold"', '# END PERSONAL GOLD HIDE', '');
  }
  lines.push(
    '# BEGIN NEVERSINK (personal visual policy and optional sounds; conditions preserved)',
  );
  const selected = profile.sourceMode === 'Endgame' ? addLevel75Gloves(source) : source;
  const visible = profile.strictEndgame ? applyEndgameVisibility(selected) : selected;
  const loot = profile.selectiveLoot ? applySelectiveLoot(visible) : visible;
  const materials = !profile.strictEndgame && !profile.materialTier ? showHiddenMaterials(loot) : loot;
  const styled = applyVisualPolicy(materials);
  const ranged = addItemLevelRange(styled, profile.minItemLevel, profile.maxItemLevel, profile.strictEndgame === true);
  const equipment = profile.showAllOrdinaryEquipment
    ? showOrdinaryEquipment(ranged, profile.minItemLevel, profile.maxItemLevel)
    : ranged;
  const body = applyAbyssVisuals(customSounds ? applyCategorySounds(equipment, sounds) : equipment);
  return applyTabletVisuals(lines.join('\n') + '\n' + body, source);
}
