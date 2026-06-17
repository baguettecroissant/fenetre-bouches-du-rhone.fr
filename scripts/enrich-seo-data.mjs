#!/usr/bin/env node
/**
 * Enriches communes.json with calculated SEO-unique fields for Bouches-du-Rhône (13):
 * - distanceMarseille (distance to Marseille center)
 * - windExposure (mistral wind exposure level)
 * - secteurSauvegarde (whether it falls under ABF regulations)
 * - profilCommune (textual profile)
 * - marcheImmobilier (real estate market description)
 * - tauxMaisonLabel (housing description)
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const communesPath = resolve(__dirname, '../src/data/communes.json');
const communes = JSON.parse(readFileSync(communesPath, 'utf-8'));

// Marseille center coordinates
const MARSEILLE_LAT = 43.296482;
const MARSEILLE_LON = 5.36978;

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getProfilCommune(pop, slug) {
  if (slug === 'marseille') return 'métropole majeure régionale et portuaire';
  if (slug === 'aix-en-provence') return 'ville d\'art, d\'histoire et pôle universitaire d\'excellence';
  if (slug === 'arles') return 'cité historique majeure et pôle culturel rhodanien';
  if (['cassis', 'la-ciotat', 'carry-le-rouet', 'sausset-les-pins'].includes(slug)) return 'ville littorale et station balnéaire provençale';
  if (pop >= 30000) return 'ville moyenne dynamique et pôle d\'activité';
  if (pop >= 10000) return 'ville périurbaine résidentielle et commerçante';
  if (pop >= 4000) return 'bourg provençal typique';
  return 'commune ou village provençal résidentiel';
}

function getMarcheImmobilier(prixM2) {
  if (!prixM2) return 'non renseigné';
  if (prixM2 >= 5000) return 'très haut de gamme (Aix center, Cassis, littoral)';
  if (prixM2 >= 4000) return 'très dynamique et résidentiel recherché';
  if (prixM2 >= 3000) return 'intermédiaire et stable';
  return 'accessible et attractif';
}

function getTauxMaisonLabel(pct) {
  if (pct === undefined || pct === null) return 'mixte';
  if (pct >= 80) return 'très majoritairement composé de villas et de bastides provençales';
  if (pct >= 60) return 'principalement composé de maisons individuelles et pavillons';
  if (pct >= 40) return 'mixte et équilibré entre habitat collectif et pavillonnaire';
  if (pct >= 20) return 'majoritairement collectif avec immeubles de standing';
  return 'très dense et à forte dominante d\'habitat collectif (cœur de métropole)';
}

function getWindExposure(longitude, latitude, slug) {
  // Mistral comes from Northwest, down the Rhône valley.
  // Western Bouches-du-Rhône (Arles, Tarascon, Saint-Rémy) is extremely exposed.
  // Northern-central parts (Salon-de-Provence, Istres, Miramas) are highly exposed.
  // Marseille is exposed (especially the coast/calanques) but has some mountain blockades.
  // Aix-en-Provence is slightly sheltered by hills but still gets strong winds.
  
  if (longitude < 5.0) {
    return 'Très Élevé (Plaine du Rhône et Camargue)';
  }
  if (longitude < 5.3 && latitude > 43.5) {
    return 'Élevé (Vallée de la Durance, Pays Salonais)';
  }
  if (['marseille', 'la-ciotat', 'cassis'].includes(slug)) {
    return 'Modéré à Fort (Régime d\'embruns marins et mistral côtier)';
  }
  return 'Modéré (Partiellement protégé par les reliefs provençaux)';
}

function getSecteurSauvegarde(slug) {
  const protectedZones = new Set([
    'aix-en-provence', 'arles', 'saint-remy-de-provence', 'cassis', 
    'tarascon', 'les-baux-de-provence', 'eygalieres'
  ]);
  return protectedZones.has(slug);
}

let enriched = 0;
for (const c of communes) {
  // Distance to Marseille
  if (c.latitude && c.longitude) {
    c.distanceMarseille = Math.round(haversineKm(c.latitude, c.longitude, MARSEILLE_LAT, MARSEILLE_LON) * 10) / 10;
  } else {
    c.distanceMarseille = null;
  }

  // Wind exposure
  c.windExposure = getWindExposure(c.longitude, c.latitude, c.slug);

  // Sector protected by Architectes des Bâtiments de France (ABF)
  c.secteurSauvegarde = getSecteurSauvegarde(c.slug);

  // Commune profile label
  c.profilCommune = getProfilCommune(c.population, c.slug);

  // Real estate market tier
  c.marcheImmobilier = getMarcheImmobilier(c.prixM2Moyen);

  // Housing type label
  c.tauxMaisonLabel = getTauxMaisonLabel(c.logementsMaison);

  enriched++;
}

writeFileSync(communesPath, JSON.stringify(communes, null, 2) + '\n', 'utf-8');
console.log(`✅ Enriched ${enriched} communes with Bouches-du-Rhône (13) SEO data fields.`);

// Print sample
const sample = communes[1]; // Aix-en-Provence
console.log(`\nSample (${sample.nom}):`);
console.log(`  distanceMarseille: ${sample.distanceMarseille} km`);
console.log(`  windExposure: ${sample.windExposure}`);
console.log(`  secteurSauvegarde: ${sample.secteurSauvegarde}`);
console.log(`  profilCommune: ${sample.profilCommune}`);
console.log(`  marchéImmobilier: ${sample.marcheImmobilier}`);
console.log(`  tauxMaisonLabel: ${sample.tauxMaisonLabel}`);
