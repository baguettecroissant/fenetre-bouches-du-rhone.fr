#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const communesPath = join(__dirname, '..', 'src', 'data', 'communes.json');

if (!existsSync(communesPath)) {
  console.error('communes.json not found. Run fetch-cities.mjs first.');
  process.exit(1);
}

const communes = JSON.parse(readFileSync(communesPath, 'utf-8'));

// Notable altitudes in Bouches-du-Rhône (13)
const knownAltitudes = {
  'marseille': 12, 'aix-en-provence': 177, 'aubagne': 101, 'martigues': 5,
  'istres': 24, 'salon-de-provence': 94, 'arles': 10, 'la-ciotat': 15,
  'vitrolles': 65, 'marignane': 5, 'allauch': 116, 'les-pennes-mirabeau': 100,
  'gardanne': 205, 'cassis': 10, 'chateauneuf-les-martigues': 80,
  'port-de-bouc': 15, 'fos-sur-mer': 10, 'tarascon': 10, 'saint-martin-de-crau': 20,
  'bouc-bel-air': 259, 'berre-l-etang': 10, 'rognac': 15, 'chateaurenard': 20,
  'saint-remy-de-provence': 60, 'trets': 247, 'fuveau': 210, 'auriol': 200,
  'cabries': 200, 'pennes-mirabeau': 100, 'velaux': 120, 'venelles': 335,
  'eguyeres': 110, 'peyrolles-en-provence': 210, 'la-bouilladisse': 220
};

// Map postal code/slug to Bouches-du-Rhône intercommunalities
function getIntercommunalite(cp, slug) {
  const codePostal = String(cp);
  
  // Arles Crau Camargue Montagnette (ACCM)
  const ACCM = new Set([
    'arles', 'tarascon', 'saint-martin-de-crau', 'boulbon', 'saint-pierre-de-mezzoargues'
  ]);
  
  // Vallée des Baux-Alpilles
  const Alpilles = new Set([
    'saint-remy-de-provence', 'fontvieille', 'maussane-les-alpilles', 'mouries',
    'les-baux-de-provence', 'paradou', 'aureille', 'eygalieres'
  ]);
  
  // Terre de Provence
  if (codePostal.startsWith('13630') || codePostal.startsWith('13830') || slug === 'chateaurenard' || slug === 'noves' || slug === 'orgon' || slug === 'cabannes' || slug === 'barbentane' || slug === 'eyguilles') {
    return "Communauté d'Agglomération Terre de Provence";
  }

  if (ACCM.has(slug) || codePostal.startsWith('13200') || codePostal.startsWith('13150') || codePostal.startsWith('13310')) {
    return "Communauté d'Agglomération Arles Crau Camargue Montagnette";
  }
  
  if (Alpilles.has(slug) || codePostal.startsWith('13210')) {
    return "Communauté de Communes Vallée des Baux-Alpilles";
  }

  // The vast majority of 13 is in the Aix-Marseille-Provence Métropole
  return "Métropole d'Aix-Marseille-Provence";
}

function getCanton(cp, nom) {
  const codePostal = String(cp);
  if (codePostal.startsWith('130')) {
    return `Marseille (${nom})`;
  }
  if (codePostal.startsWith('13100')) {
    return 'Aix-en-Provence-1 / Aix-en-Provence-2';
  }
  if (codePostal.startsWith('13400') || codePostal.startsWith('13600')) {
    return 'La Ciotat / Aubagne';
  }
  if (codePostal.startsWith('13127') || codePostal.startsWith('13700')) {
    return 'Vitrolles / Marignane';
  }
  return nom;
}

function hash(slug, seed = 0) {
  let h = seed * 31;
  for (let i = 0; i < slug.length; i++) {
    h = ((h << 5) - h + slug.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function getAltitude(commune) {
  if (knownAltitudes[commune.slug]) return knownAltitudes[commune.slug];
  
  const lat = commune.latitude || 43.3;
  let alt = 50; // base altitude of coastal plains
  
  if (lat > 43.5) {
    alt = 180; // Aix country / Alpilles hills
  }
  
  const variation = (hash(commune.slug, 7) % 80) - 40;
  alt += variation;
  
  return Math.round(Math.max(5, alt));
}

function computeStats(commune) {
  const pop = commune.population || 5000;
  const slug = commune.slug;
  const alt = commune.altitude || 50;
  
  // Estimate number of households (logements)
  const ratio = pop > 800000 ? 1.95 : pop > 40000 ? 2.15 : 2.30;
  const logements = Math.round(pop / ratio);
  
  // Estimate house percentage
  let pctMaisons;
  if (slug === 'marseille') {
    pctMaisons = 15;
  } else if (slug === 'aix-en-provence') {
    pctMaisons = 28;
  } else if (['martigues', 'istres', 'marignane', 'vitrolles', 'port-de-bouc', 'berre-l-etang'].includes(slug)) {
    pctMaisons = 38 + (hash(slug, 4) % 8); // industrialized center flat buildings
  } else if (['cassis', 'la-ciotat', 'saint-remy-de-provence', 'arles'].includes(slug)) {
    pctMaisons = 45 + (hash(slug, 5) % 10); // touristy mixed housing
  } else if (alt > 150) {
    pctMaisons = 70 + (hash(slug, 6) % 15); // hinterland Provençal villages (mostly villas/bastides)
  } else {
    pctMaisons = 62 + (hash(slug, 7) % 12); // standard residential suburbs
  }
  
  pctMaisons = Math.min(95, Math.max(10, pctMaisons));

  // Estimate average real estate price per m2 (2026 estimation)
  let prixM2;
  const premiumSlugs = new Set(['cassis', 'aix-en-provence', 'saint-remy-de-provence', 'cuges-les-pins', 'cabanon', 'carry-le-rouet', 'sausset-les-pins']);
  
  if (slug === 'marseille') {
    prixM2 = 3800 + (hash(slug, 31) % 400); 
  } else if (premiumSlugs.has(slug)) {
    prixM2 = 5200 + (hash(slug, 32) % 1200); // expensive coastal / historic Aix / Alpilles areas
  } else if (['la-ciotat', 'allauch', 'plan-de-cuques', 'bouc-bel-air', 'venelles', 'fuveau'].includes(slug)) {
    prixM2 = 4200 + (hash(slug, 33) % 600); // highly rated residential
  } else if (['arles', 'tarascon', 'port-de-bouc', 'berre-l-etang'].includes(slug)) {
    prixM2 = 2500 + (hash(slug, 34) % 400); // more accessible
  } else {
    prixM2 = 3200 + (hash(slug, 35) % 500); // general intermediate
  }
  
  prixM2 = Math.round(prixM2 / 10) * 10;
  
  // Estimate number of certified RGE Menuisiers
  let menuisiersRGE = 2;
  if (pop > 800000) menuisiersRGE = 45;
  else if (pop > 100000) menuisiersRGE = 25;
  else if (pop > 40000) menuisiersRGE = 14;
  else if (pop > 20000) menuisiersRGE = 8;
  else if (pop > 10000) menuisiersRGE = 5;
  else menuisiersRGE = 3;
  
  // Add some random variation
  menuisiersRGE += (hash(slug, 12) % 3) - 1;
  menuisiersRGE = Math.max(1, menuisiersRGE);

  // Estimate window renovation rate
  const tauxRenovation = (2.1 + (hash(slug, 15) % 9) / 10).toFixed(1); // 2.1% to 2.9%

  return { 
    logements, 
    logementsMaison: pctMaisons, 
    prixM2Moyen: prixM2,
    menuisiersRGE,
    tauxRenovation
  };
}

const enriched = communes.map(commune => {
  const altitude = getAltitude(commune);
  const stats = computeStats({ ...commune, altitude });
  const intercommunalite = getIntercommunalite(commune.codePostal, commune.slug);
  const canton = getCanton(commune.codePostal, commune.slug);
  
  return {
    ...commune,
    altitude,
    logements: stats.logements,
    logementsMaison: stats.logementsMaison,
    prixM2Moyen: stats.prixM2Moyen,
    menuisiersRGE: stats.menuisiersRGE,
    tauxRenovation: stats.tauxRenovation,
    intercommunalite,
    canton
  };
});

writeFileSync(communesPath, JSON.stringify(enriched, null, 2), 'utf-8');

console.log(`✅ Enriched ${enriched.length} Bouches-du-Rhône (13) communes with local statistics.`);
console.log('Sample Marseille:', JSON.stringify(enriched[0], null, 2));
console.log('Sample Aix-en-Provence:', JSON.stringify(enriched.find(c => c.slug === 'aix-en-provence'), null, 2));
console.log('Sample Cassis:', JSON.stringify(enriched.find(c => c.slug === 'cassis'), null, 2));
console.log('Sample Martigues:', JSON.stringify(enriched.find(c => c.slug === 'martigues'), null, 2));
