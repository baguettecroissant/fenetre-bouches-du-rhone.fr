#!/usr/bin/env node
/**
 * Verify content uniqueness across all local pages in Bouches-du-Rhône (13).
 * V2 — Now tests all diversified content fields including FAQ, expertTip, 
 *       savings, anecdote, ABF, wind, market data, external links, etc.
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const communesPath = resolve(__dirname, '../src/data/communes.json');
const communes = JSON.parse(readFileSync(communesPath, 'utf-8'));

function getVariantIndex(slug, offset, maxVariants) {
  let hash = 2166136261;
  hash = Math.imul(hash ^ offset, 16777619);
  hash = Math.imul(hash ^ (offset >>> 16), 2654435761);
  for (let i = 0; i < slug.length; i++) {
    hash = Math.imul(hash ^ slug.charCodeAt(i), 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  return (hash >>> 0) % maxVariants;
}

// Anecdote hash (mimics contentEngine.ts logic)
function getAnecdoteIdx(slug, population, altitude) {
  let hashVal = 0;
  for (let i = 0; i < slug.length; i++) {
    hashVal = (hashVal * 31 + slug.charCodeAt(i)) | 0;
  }
  hashVal = hashVal ^ (population * 7);
  hashVal = hashVal ^ (altitude * 13);
  hashVal = hashVal ^ (slug.length * 2654435761);
  return Math.abs(hashVal) % 20;
}

const CATEGORIES = ['main', 'pvc', 'rge'];
const CATEGORY_OFFSETS = { main: 0, pvc: 100, rge: 200 };

// V2 pool sizes
const POOL_SIZES = {
  intro: { main: 10, pvc: 8, rge: 8 },
  conseil: 8,
  wind: 6,
  expertTip: 10,
  savings: 8,
  faq: { main: 6, pvc: 6, rge: 6 },
  abfTrue: 3,
  abfFalse: 4,
  marketData: 5,
  populationTier: 6,
  realEstate: 6,
  tableIntro: 4,
  sources: 4,
  externalLinks: 10
};

// Specific cities that have hardcoded anecdotes
const SPECIFIC_SLUGS = new Set([
  'marseille','aix-en-provence','arles','cassis','la-ciotat','aubagne',
  'istres','martigues','salon-de-provence','vitrolles','marignane',
  'miramas','tarascon','saint-remy-de-provence','saint-martin-de-crau','chateaurenard'
]);

let totalIssues = 0;

for (const category of CATEGORIES) {
  const catOffset = CATEGORY_OFFSETS[category];
  const combos = {};
  
  for (const c of communes) {
    // Compute all variant indices for this commune+category combo
    const isSpecific = SPECIFIC_SLUGS.has(c.slug);
    const anecdoteVal = isSpecific ? `specific-${c.slug}` : getAnecdoteIdx(c.slug, c.population, c.altitude);
    
    const catBonus = category === 'main' ? 0 : category === 'pvc' ? 11 : 22;
    const tableBonus = category === 'main' ? 0 : category === 'pvc' ? 10 : 20;
    
    const combo = [
      // Intro spintax
      getVariantIndex(c.slug, catOffset + 10, POOL_SIZES.intro[category]),
      // Conseil aides
      getVariantIndex(c.slug, catOffset + 20, POOL_SIZES.conseil),
      // Wind exposure
      getVariantIndex(c.slug, catOffset + 30, POOL_SIZES.wind),
      // Expert tip
      getVariantIndex(c.slug, catOffset + 40, POOL_SIZES.expertTip),
      // Savings estimate
      getVariantIndex(c.slug, catOffset + 50, POOL_SIZES.savings),
      // FAQ base index
      getVariantIndex(c.slug, catOffset + 60, POOL_SIZES.faq[category]),
      // Anecdote
      anecdoteVal,
      // ABF
      c.secteurSauvegarde 
        ? `ABF-${getVariantIndex(c.slug, 700, POOL_SIZES.abfTrue)}`
        : `STD-${getVariantIndex(c.slug, 700, POOL_SIZES.abfFalse)}`,
      // Market data
      getVariantIndex(c.slug, 600 + catBonus, POOL_SIZES.marketData),
      // Population tier
      getVariantIndex(c.slug, 800, POOL_SIZES.populationTier),
      // Real estate
      getVariantIndex(c.slug, 900, POOL_SIZES.realEstate),
      // Table intro
      getVariantIndex(c.slug, 1000 + tableBonus, POOL_SIZES.tableIntro),
      // Sources
      getVariantIndex(c.slug, 1100, POOL_SIZES.sources),
      // External links base
      getVariantIndex(c.slug, 500, POOL_SIZES.externalLinks),
      // Guide links (category-aware)
      getVariantIndex(c.slug, 300 + (category === 'pvc' ? 50 : category === 'rge' ? 150 : 0), 8),
      // Data fields that differentiate
      c.windExposure,
      c.marcheImmobilier,
      c.profilCommune,
      c.tauxMaisonLabel
    ].join('|');
    
    if (!combos[combo]) combos[combo] = [];
    combos[combo].push(c.slug);
  }
  
  const dupes = Object.entries(combos).filter(([, v]) => v.length > 1);
  const uniqueCount = Object.keys(combos).length;
  
  console.log(`\n=== ${category.toUpperCase()} ===`);
  console.log(`Unique combinations: ${uniqueCount} / ${communes.length}`);
  
  if (dupes.length > 0) {
    console.log(`⚠️  ${dupes.length} collisions found:`);
    dupes.forEach(([, slugs]) => {
      console.log(`  - ${slugs.join(', ')}`);
    });
    totalIssues += dupes.length;
  } else {
    console.log(`✅ Zero duplicates!`);
  }
}

// === Additional checks ===
console.log(`\n=== CROSS-TEMPLATE CHECK ===`);
// Verify that the same commune has different content across main/pvc/rge
let crossDupes = 0;
for (const c of communes.slice(0, 10)) {
  const combos = CATEGORIES.map(cat => {
    const catOffset = CATEGORY_OFFSETS[cat];
    return [
      getVariantIndex(c.slug, catOffset + 10, POOL_SIZES.intro[cat]),
      getVariantIndex(c.slug, catOffset + 40, POOL_SIZES.expertTip),
      getVariantIndex(c.slug, catOffset + 60, POOL_SIZES.faq[cat])
    ].join('|');
  });
  const unique = new Set(combos).size;
  if (unique < 3) {
    console.log(`⚠️  ${c.slug}: only ${unique}/3 unique cross-template combos`);
    crossDupes++;
  }
}
if (crossDupes === 0) {
  console.log(`✅ All tested communes have unique content across all 3 templates!`);
}

console.log(`\n=== SUMMARY ===`);
if (totalIssues === 0) {
  console.log(`✅ ALL PAGES ARE UNIQUE! No duplicate content risk detected.`);
} else {
  console.log(`⚠️  ${totalIssues} template combo collisions found — consider adding more diversity.`);
}
