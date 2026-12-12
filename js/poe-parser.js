const SLOT_PATTERNS = [
  { slot: 'weapon', regex: /quarterstaves|quarterstaff|staff|staves|cajado/i },
  { slot: 'body', regex: /body\s*armour|armaduras?\s*de\s*peito|peitoral/i },
  { slot: 'helmet', regex: /helmet|elmo|capuz/i },
  { slot: 'gloves', regex: /gloves|luvas/i },
  { slot: 'boots', regex: /boots|botas/i },
  { slot: 'amulet', regex: /amulet|amuleto/i },
  { slot: 'ring1', regex: /ring|anel/i },
  { slot: 'belt', regex: /belt|cinto/i },
  { slot: 'flasks', regex: /flask|charm|frasco|charme/i }
];

const IGNORE_MOD_PREFIXES = [
  /^item class:/i,
  /^rarity:/i,
  /^quality:/i,
  /^item level:/i,
  /^level:\s*\d+/i,
  /^requirements:?$/i,
  /^(dex|int|str|dexterity|intelligence|strength):/i,
  /^sockets:/i,
  /^physical damage:/i,
  /^cold damage:/i,
  /^lightning damage:/i,
  /^fire damage:/i,
  /^chaos damage:/i,
  /^critical hit chance:/i,
  /^attacks per second:/i,
  /^evasion rating:/i,
  /^energy shield:/i,
  /^armour:/i,
  /^block chance:/i,
  /^spirit:/i,
  /^requires:/i,
  /^note:/i,
  /^place into/i,
  /^right click/i
];

function parseRangeAverage(line) {
  const match = line.match(/(\d+(?:\.\d+)?)\s*(?:-|to|–)\s*(\d+(?:\.\d+)?)/i);
  if (!match) return 0;
  return (parseFloat(match[1]) + parseFloat(match[2])) / 2;
}

function parseSingleNumber(line) {
  const match = line.match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
}

function normalizeRarity(rawRarity) {
  const val = (rawRarity || '').trim().toLowerCase();
  if (val.includes('unique') || val.includes('único')) return 'Unique';
  if (val.includes('rare') || val.includes('raro')) return 'Rare';
  if (val.includes('magic') || val.includes('mágico')) return 'Magic';
  if (val.includes('normal') || val.includes('comum')) return 'Normal';
  return 'Rare';
}

function detectSlotFromLines(lines) {
  const classLine = lines.find((l) => /^item class:/i.test(l));
  const searchPool = classLine ? [classLine, ...lines.slice(0, 6)] : lines.slice(0, 8);
  for (const line of searchPool) {
    for (const entry of SLOT_PATTERNS) {
      if (entry.regex.test(line)) {
        return entry.slot;
      }
    }
  }
  return 'weapon';
}

export function calculateInvokerSpirit(bodyItem) {
  if (!bodyItem) return { total: 0, fromEs: 0, fromEv: 0 };
  const es = Math.max(0, Number(bodyItem.es) || 0);
  const evasion = Math.max(0, Number(bodyItem.evasion) || 0);
  const fromEs = Math.floor(es / 8);
  const fromEv = Math.floor(evasion / 20);
  return {
    total: fromEs + fromEv,
    fromEs,
    fromEv
  };
}

export function parsePoeItem(rawText) {
  const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!text) return null;

  const sections = text
    .split(/\n-{4,}\n/)
    .map((block) =>
      block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    )
    .filter((block) => block.length > 0);

  const allLines = sections.flat();
  if (allLines.length === 0) return null;

  const rarityLine = allLines.find((l) => /^rarity:/i.test(l));
  const rarity = normalizeRarity(rarityLine ? rarityLine.split(':').slice(1).join(':') : 'Rare');
  const detectedSlot = detectSlotFromLines(allLines);

  // Header block usually holds Item Class, Rarity, Name, Base Type
  const headerBlock = sections[0] || allLines.slice(0, 5);
  const titleLines = headerBlock.filter(
    (l) => !/^item class:/i.test(l) && !/^rarity:/i.test(l)
  );

  let name = titleLines[0] || 'Item Sem Nome';
  let baseType = '';
  if (titleLines.length >= 2 && (rarity === 'Rare' || rarity === 'Unique')) {
    name = titleLines[0];
    baseType = titleLines[1];
  } else if (rarity === 'Magic' || rarity === 'Normal') {
    baseType = titleLines[0] || '';
  }

  let physAvg = 0;
  let elemAvg = 0;
  let aps = 0;
  let crit = 0;
  let evasion = 0;
  let es = 0;
  let armour = 0;
  let itemLevel = 0;
  let quality = 0;

  for (const line of allLines) {
    if (/^physical damage:/i.test(line)) {
      physAvg += parseRangeAverage(line);
    } else if (/^(cold|lightning|fire) damage:/i.test(line)) {
      elemAvg += parseRangeAverage(line);
    } else if (/^attacks per second:/i.test(line)) {
      aps = parseSingleNumber(line);
    } else if (/^critical hit chance:/i.test(line)) {
      crit = parseSingleNumber(line);
    } else if (/^evasion rating:/i.test(line)) {
      evasion = parseSingleNumber(line);
    } else if (/^energy shield:/i.test(line)) {
      es = parseSingleNumber(line);
    } else if (/^armour:/i.test(line)) {
      armour = parseSingleNumber(line);
    } else if (/^item level:/i.test(line)) {
      itemLevel = parseSingleNumber(line);
    } else if (/^quality:/i.test(line)) {
      quality = parseSingleNumber(line);
    }
  }

  const pDPS = aps > 0 && physAvg > 0 ? Math.round(physAvg * aps) : 0;
  const eDPS = aps > 0 && elemAvg > 0 ? Math.round(elemAvg * aps) : 0;
  const totalDPS = pDPS + eDPS;

  const summaryParts = [];
  if (totalDPS > 0) {
    summaryParts.push(`${totalDPS} DPS (Fís ${pDPS} + Elem ${eDPS})`);
  }
  if (crit > 0 && detectedSlot === 'weapon') {
    summaryParts.push(`Crit ${crit}%`);
  }
  if (evasion > 0) {
    summaryParts.push(`EV ${Math.round(evasion)}`);
  }
  if (es > 0) {
    summaryParts.push(`ES ${Math.round(es)}`);
  }
  if (armour > 0 && evasion === 0 && es === 0) {
    summaryParts.push(`ARM ${Math.round(armour)}`);
  }

  const mods = [];
  for (let i = 1; i < sections.length; i++) {
    const block = sections[i];
    const isRequirementsBlock = block.some((l) => /^requirements:?$/i.test(l));
    const isItemLevelOnly = block.every((l) => /^item level:/i.test(l));
    if (isRequirementsBlock || isItemLevelOnly) continue;

    for (const line of block) {
      if (IGNORE_MOD_PREFIXES.some((rx) => rx.test(line))) continue;
      if (/^corrupted$/i.test(line)) {
        mods.push('Corrupted');
        continue;
      }
      // Skip likely flavor text on uniques (last block without digits or +/-/% and multiple words)
      const isLastBlock = i === sections.length - 1;
      if (
        rarity === 'Unique' &&
        isLastBlock &&
        !/[0-9+%]/.test(line) &&
        line.split(' ').length >= 4
      ) {
        continue;
      }
      mods.push(line);
    }
  }

  // Fallback for OCR text without -------- separators
  if (sections.length === 1) {
    for (const line of allLines.slice(headerBlock.length ? 3 : 0)) {
      if (IGNORE_MOD_PREFIXES.some((rx) => rx.test(line))) continue;
      if (line === name || line === baseType) continue;
      mods.push(line);
    }
  }

  return {
    slot: detectedSlot,
    rarity,
    name,
    baseType,
    summary: summaryParts.join(' · '),
    pDPS,
    eDPS,
    totalDPS,
    crit,
    aps,
    evasion: Math.round(evasion),
    es: Math.round(es),
    armour: Math.round(armour),
    itemLevel: Math.round(itemLevel),
    quality: Math.round(quality),
    mods: mods.slice(0, 14),
    rawText: text
  };
}
