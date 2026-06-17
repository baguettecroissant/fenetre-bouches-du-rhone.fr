// Programmatic Content Engine - Bouches-du-Rhône (13) - Fenêtres
// Generates highly unique, localized, helpful content for each commune in the Bouches-du-Rhône department.
// Uses a multi-dimensional sentence-level spintax matrix to avoid duplicate content penalties
// and provides rich technical details (E-E-A-T) optimized for local search queries in 13.
//
// V2 — June 2026: Complete overhaul to maximize uniqueness across 306+ pages.
// Every text field now draws from diversified pools with hash-based commune rotation.

import communes from '../data/communes.json';

export function spin(text: string, seed: string): string {
  let result = text;
  const spintaxTest = /{([^{}|]+\|[^{}]+)}/;
  const spintaxReplace = /{([^{}|]+\|[^{}]+)}/g;
  
  while (spintaxTest.test(result)) {
    result = result.replace(spintaxReplace, (match, choicesStr) => {
      if (['VILLE', 'CODE_POSTAL', 'PRIX_MIN', 'PRIX_MAX', 'VARIANTE_INTRO'].includes(choicesStr)) {
        return match;
      }
      const choices = choicesStr.split('|');
      let hash = 0;
      for (let i = 0; i < seed.length; i++) {
        hash = (hash * 31 + seed.charCodeAt(i)) | 0;
      }
      hash = hash + choicesStr.length;
      const index = Math.abs(hash) % choices.length;
      return choices[index];
    });
  }
  return result;
}

export interface Commune {
  nom: string;
  slug: string;
  codeInsee: string;
  codePostal: string;
  population: number;
  altitude: number;
  logements: number;
  logementsMaison: number;
  prixM2Moyen: number;
  menuisiersRGE: number;
  tauxRenovation: string;
  intercommunalite: string;
  canton: string;
  latitude?: number;
  longitude?: number;
  distanceMarseille?: number;
  windExposure?: string;
  secteurSauvegarde?: boolean;
  profilCommune?: string;
  marcheImmobilier?: string;
  tauxMaisonLabel?: string;
}

export interface ExternalLink {
  label: string;
  url: string;
  description: string;
}

export interface GuideLink {
  href: string;
  label: string;
  desc: string;
}

export interface LocalContent {
  introParagraph: string;
  conseilAides: string;
  anecdotePatrimoine: string;
  marketDataText: string;
  faqItems: { question: string; answer: string }[];
  localAgencyName: string;
  externalLinks: ExternalLink[];
  expertTip: string;
  tableIntro: string;
  guideLinks: GuideLink[];
  savingsEstimate: string;
  lastUpdated: string;
  realEstateInsight: string;
  populationTierContent: string;
  windExposureContext: string;
  abfRegulations: string;
  sourcesCitation: string;
}

export function getLocalAgency(slug: string): { name: string; detail: string } {
  if (slug === 'aix-en-provence' || slug.startsWith('aix')) {
    return {
      name: "l'ALEC Pays d'Aix",
      detail: "le point conseil de la transition énergétique pour le secteur d'Aix-en-Provence"
    };
  }
  if (slug === 'arles' || slug === 'tarascon' || slug === 'saint-martin-de-crau' || slug === 'saint-remy-de-provence') {
    return {
      name: "le guichet unique Rénov' Arles-Crau-Camargue",
      detail: "l'antenne locale France Rénov' couvrant le pays d'Arles et la Camargue"
    };
  }
  if (slug === 'salon-de-provence' || slug === 'pelissanne' || slug === 'lancon-provence' || slug === 'eyguieres') {
    return {
      name: "le guichet France Rénov' du Pays Salonais",
      detail: "le service public gratuit d'accompagnement à la rénovation énergétique du secteur de Salon"
    };
  }
  return {
    name: "l'ALEC Métropole Marseillaise (ou le guichet unique Rénov' 13)",
    detail: "le service public d'accompagnement pour la transition énergétique et les aides MaPrimeRénov' dans les Bouches-du-Rhône"
  };
}

export function getVariantIndex(slug: string, offset: number, maxVariants: number): number {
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

export function getDynamicPrices(commune: Commune) {
  let priceFactor = 1.0;
  
  if (commune.population > 800000) priceFactor += 0.05; // Marseille center access
  else if (commune.population > 100000) priceFactor += 0.03; // Aix-en-Provence premium
  
  if (commune.secteurSauvegarde) {
    priceFactor += 0.06; // ABF rules require custom wood framing / specific colors
  }
  
  if (commune.prixM2Moyen && commune.prixM2Moyen > 4500) {
    priceFactor += 0.04; // Premium zones (Cassis, carry-le-rouet, venelles)
  } else if (commune.prixM2Moyen && commune.prixM2Moyen < 3000) {
    priceFactor -= 0.04; // More accessible valley zones
  }
  
  priceFactor = Math.max(0.90, Math.min(1.20, priceFactor));

  return {
    pvcDouble: { min: Math.round(450 * priceFactor), max: Math.round(900 * priceFactor) },
    aluDouble: { min: Math.round(700 * priceFactor), max: Math.round(1400 * priceFactor) },
    boisDouble: { min: Math.round(600 * priceFactor), max: Math.round(1200 * priceFactor) },
    mixteDouble: { min: Math.round(900 * priceFactor), max: Math.round(1800 * priceFactor) },
    baieAlu: { min: Math.round(1800 * priceFactor), max: Math.round(3500 * priceFactor) },
    voletElec: { min: Math.round(350 * priceFactor), max: Math.round(800 * priceFactor) },
    velux: { min: Math.round(800 * priceFactor), max: Math.round(1600 * priceFactor) },
    priceFactor
  };
}

// ═══════════════════════════════════════════════════════════════
// ANECDOTE PATRIMOINE — Diversified for all communes
// ═══════════════════════════════════════════════════════════════

export function getAnecdotePatrimoine(slug: string, nom: string, commune: Commune): string {
  // Specific anecdotes for major cities
  if (slug === 'marseille') {
    return "Marseille, la cité phocéenne fondée il y a 2600 ans, vit au rythme du Vieux-Port, de la Bonne Mère et des Calanques. Du Panier historique aux HLM des quartiers nord en passant par les immeubles haussmanniens de la rue de la République, le bâti marseillais est d'une grande diversité. Installer des fenêtres performantes ici exige de respecter l'alignement architectural, notamment sous la direction des ABF autour du fort Saint-Jean ou de la Préfecture. Le mistral y souffle fort, nécessitant des menuiseries conformes au classement AEV.";
  }
  if (slug === 'aix-en-provence') {
    return `Aix-en-Provence, la ville aux mille fontaines et patrie de Paul Cézanne, se distingue par son élégance, le cours Mirabeau et ses hôtels particuliers en pierre de Calissanne. Dans ce secteur sauvegardé soumis aux règles strictes des Architectes des Bâtiments de France (ABF), le remplacement de fenêtres doit respecter des couleurs précises (vert olivier, gris provençal) et favoriser le bois noble ou des profils alu très fins afin de préserver l'identité de l'ancienne capitale de la Provence.`;
  }
  if (slug === 'arles') {
    return `Arles, porte de la Camargue et ville d'art et d'histoire, abrite des monuments romains exceptionnels classés à l'UNESCO, comme son amphithéâtre et son théâtre antique. Le climat arlésien est marqué par un Mistral balayant la plaine du Rhône sans obstacle. Rénover ses fenêtres à ${nom} requiert des joints d'étanchéité renforcés et une quincaillerie de haute résistance pour supporter les rafales répétées à plus de 100 km/h.`;
  }
  if (slug === 'cassis') {
    return `Entre les mythiques calanques et le cap Canaille, plus haute falaise maritime d'Europe, Cassis bénéficie d'un micro-climat maritime exceptionnel. L'air marin chargé de sel et d'humidité accélère toutefois la corrosion des quincailleries de fenêtre. Les artisans préconisent des fenêtres PVC ou aluminium anodisé de qualité marine, garantissant une longévité maximale face aux embruns marins et aux UV intenses.`;
  }
  if (slug === 'la-ciotat') {
    return `La Ciotat, berceau du cinématographe des frères Lumière, est un port méditerranéen vibrant entre chantiers navals reconvertis et calanques du Mugel. L'exposition directe aux embruns impose des menuiseries résistantes à la salinité : fenêtres aluminium laqué marin ou PVC renforcé. Les profilés doivent être soigneusement sélectionnés pour ne pas ternir sous l'action combinée des UV et du sel.`;
  }
  if (slug === 'aubagne') {
    return `Aubagne, au pied du Garlaban cher à Marcel Pagnol, est le berceau des santons de Provence et de la poterie. Dans les bastides provençales nichées dans la vallée de l'Huveaune, le remplacement des menuiseries doit s'accorder avec le cachet historique : petits bois intégrés aux double vitrages, crémones à l'ancienne et volets battants en bois massif.`;
  }
  if (slug === 'istres') {
    return `Istres, ville en bordure de l'étang de Berre et proche de la base aérienne de la BA 125, conjugue identité provençale et dynamisme économique. La proximité de la Crau expose la commune aux vents violents du mistral soufflant depuis la vallée du Rhône. Le remplacement de fenêtres y nécessite un classement AEV renforcé (A*3 E*6 V*C3 minimum) avec joints silicone renforcés.`;
  }
  if (slug === 'martigues') {
    return `Martigues, surnommée la "Venise provençale" pour ses canaux et ses ponts pittoresques reliant les quartiers de l'Île, Ferrières et Jonquières, possède un patrimoine bâti remarquable en bord d'eau. Installer des fenêtres sur les façades maritimes exige des profilés aluminium laqué ou PVC résistant aux embruns, avec quincaillerie inox et double vitrage à contrôle solaire.`;
  }
  if (slug === 'salon-de-provence') {
    return `Salon-de-Provence, cité de Nostradamus et siège de la Patrouille de France sur la BA 701, est une ville historique du Pays Salonais. Son château de l'Empéri domine la vieille ville aux ruelles étroites. Les fenêtres des maisons du centre ancien doivent respecter le PLU strict, avec des teintes de boiseries conformes au nuancier patrimonial provençal.`;
  }
  if (slug === 'vitrolles') {
    return `Vitrolles, entre l'étang de Berre et les reliefs de la chaîne de l'Arbois, est une ville dynamique aux portes de l'aéroport Marseille-Provence. L'urbanisation rapide des années 1970-90 a produit un parc immobilier vieillissant dont les fenêtres simple vitrage sont une priorité de rénovation. Le double vitrage moderne permet de diviser par deux les nuisances sonores aéroportuaires.`;
  }
  if (slug === 'marignane') {
    return `Marignane, ville aéronautique abritant l'aéroport international et les usines Airbus Helicopters, subit des nuisances sonores importantes liées au trafic aérien. Le remplacement des fenêtres par du double vitrage asymétrique (type 10/16/4 ou feuilleté acoustique 44.2) y est une priorité pour le confort des habitants des zones survolées.`;
  }
  if (slug === 'miramas') {
    return `Miramas, adossée à la plaine de la Crau et surplombant l'étang de Berre, bénéficie d'un cadre naturel protégé mais d'une forte exposition au mistral. La gare de triage historique a façonné l'urbanisme local avec des quartiers ouvriers aux menuiseries vieillissantes. Le programme de rénovation énergétique y est soutenu par des aides ANAH bonifiées en zone prioritaire.`;
  }
  if (slug === 'tarascon') {
    return `Tarascon, célèbre pour son château médiéval du roi René surplombant le Rhône, est le berceau de la légende de la Tarasque. Située en plaine rhodanienne, la ville est l'une des plus exposées au mistral du département. Les fenêtres doivent impérativement répondre au classement AEV maximal pour résister aux bourrasques qui balaient les rues étroites du centre historique.`;
  }
  if (slug === 'saint-remy-de-provence') {
    return `Saint-Rémy-de-Provence, village emblématique des Alpilles où Van Gogh peignit certaines de ses plus célèbres toiles, est un joyau du patrimoine provençal. Les maisons de village en pierre blonde requièrent des menuiseries bois ou alu à profil mince respectant l'esthétique traditionnelle. Le mistral descendant des Alpilles impose un classement AEV exigeant.`;
  }
  if (slug === 'saint-martin-de-crau') {
    return `Saint-Martin-de-Crau, aux portes de la steppe unique de la Crau classée réserve naturelle, est exposée sans protection aux vents violents de la plaine rhodanienne. Le mistral y atteint régulièrement des pointes supérieures à 110 km/h. La pose de fenêtres nécessite un ancrage renforcé dans la maçonnerie et des profilés à haute résistance mécanique.`;
  }
  if (slug === 'chateaurenard') {
    return `Châteaurenard, capitale du maraîchage provençal et l'un des plus grands MIN (Marché d'Intérêt National) de France, allie ruralité et dynamisme agricole. Les mas et bastides de cette commune de la plaine de la Durance nécessitent des fenêtres alliant performance thermique et résistance au vent, car le mistral s'y engouffre depuis le couloir rhodanien.`;
  }

  // Enhanced generic anecdotes — 20 variantes with diverse angles
  const genericAnecdotes = [
    `Le climat des Bouches-du-Rhône (13) se caractérise par un ensoleillement exceptionnel de plus de 2 800 heures par an et des rafales de Mistral fréquentes. À ${nom}, remplacer vos anciennes fenêtres simple vitrage améliore considérablement le facteur solaire (Sw) et l'étanchéité à l'air de votre logement. Avec ${commune.logements?.toLocaleString()} logements recensés, la demande en rénovation est forte dans la commune.`,
    `Les bastides et cabanons provençaux de ${nom} possèdent un charme indéniable avec leurs volets en bois et leurs fenêtres à battants. Nos menuisiers certifiés RGE, au nombre de ${commune.menuisiersRGE} dans le secteur, installent des double vitrages performants tout en préservant le style typiquement provençal qui caractérise le canton de ${commune.canton}.`,
    `Face aux étés caniculaires des Bouches-du-Rhône, le double vitrage avec contrôle solaire évite la surchauffe intérieure à ${nom} (altitude : ${commune.altitude} m). Cela réduit drastiquement le besoin en climatisation, allégeant votre facture d'électricité de 25 à 35 % selon l'ADEME PACA.`,
    `Les résidences récentes de ${nom} s'équipent de grandes baies coulissantes en aluminium. Avec un prix immobilier moyen de ${commune.prixM2Moyen} €/m², investir dans des menuiseries performantes conformes à la RE2020 valorise durablement votre patrimoine immobilier local.`,
    `Le mistral peut souffler à plus de 110 km/h dans les Bouches-du-Rhône. À ${nom}, située à ${commune.distanceMarseille} km de Marseille, nous installons des fenêtres bénéficiant du classement AEV (Air-Eau-Vent) maximal pour éliminer tout sifflement ou infiltration lors des tempêtes hivernales.`,
    `Le DPE (Diagnostic de Performance Énergétique) est devenu un critère décisif pour l'immobilier à ${nom}. Changer vos fenêtres pour du double vitrage moderne permet de gagner une à deux classes énergétiques et d'augmenter la valeur de votre bien sur le marché ${commune.marcheImmobilier} de la commune.`,
    `En copropriété à ${nom}, le remplacement de fenêtre doit respecter l'aspect extérieur voté en assemblée générale. Parmi les ${commune.logements?.toLocaleString()} logements de la commune, ${commune.logementsMaison}% sont des maisons individuelles où le choix des menuiseries est plus libre, sous réserve de conformité au PLU local.`,
    `L'isolation acoustique est un critère essentiel dans l'agglomération de ${commune.intercommunalite}. Nos fenêtres double vitrage asymétrique (type 4/16/10) coupent efficacement les bruits de circulation et les nuisances environnantes à ${nom}, améliorant votre confort au quotidien.`,
    `Rattachée à ${commune.intercommunalite}, la commune de ${nom} bénéficie de programmes intercommunaux de soutien à la rénovation thermique. Avec un taux de rénovation de ${commune.tauxRenovation}% par an, la dynamique locale est favorable aux travaux de menuiserie performants.`,
    `La pierre calcaire typique du bâti provençal à ${nom} offre un contraste magnifique avec des menuiseries PVC blanches ou aluminium gris anthracite. Situé à ${commune.altitude} mètres d'altitude, le parc immobilier y subit des écarts de température nécessitant une isolation thermique rigoureuse des ouvertures.`,
    `Le secteur de ${nom} compte environ ${commune.menuisiersRGE} entreprises de menuiserie certifiées RGE, assurant une concurrence saine et des prix compétitifs pour vos travaux de remplacement de fenêtres. Nous vous mettons en relation avec les artisans les mieux notés du canton de ${commune.canton}.`,
    `À ${nom}, ${commune.tauxMaisonLabel}. Cette caractéristique influe directement sur le type de menuiseries à privilégier : baies vitrées coulissantes pour les villas, fenêtres oscillo-battantes compactes pour les appartements en étage.`,
    `L'ensoleillement intense à ${nom} provoque une dégradation accélérée des joints et mastics des anciennes fenêtres. Le remplacement par des profilés modernes dotés de joints EPDM haute longévité assure une étanchéité durable sur plus de 20 ans, même sous l'exposition directe aux UV provençaux.`,
    `Commune de ${commune.population?.toLocaleString()} habitants, ${nom} présente un habitat ${commune.tauxMaisonLabel}. Les menuiseries de rénovation doivent s'adapter à la diversité architecturale locale, des immeubles R+3 du centre-ville aux pavillons des lotissements périphériques.`,
    `Située dans le canton de ${commune.canton}, ${nom} offre un cadre de vie prisé entre collines provençales et commodités urbaines. Le remplacement de vos fenêtres anciennes par des modèles double vitrage réduit vos déperditions thermiques de 15 à 25 % et améliore votre classement DPE, un atout décisif à la revente.`,
    `Le parc de logements de ${nom} comprend ${commune.logements?.toLocaleString()} unités, dont un nombre significatif construit avant les premières normes thermiques de 1982. Ces habitations équipées de simple vitrage représentent un gisement important d'économies d'énergie grâce au remplacement par du double vitrage performant.`,
    `Dans la commune de ${nom}, le renouvellement des menuiseries est stimulé par la convergence des aides d'État (MaPrimeRénov', CEE) et des dispositifs locaux de ${commune.intercommunalite}. Un taux de rénovation de ${commune.tauxRenovation}% par an témoigne de cette dynamique croissante.`,
    `L'architecture de ${nom} reflète l'histoire provençale : mas en pierre, immeubles de bourg, ou pavillons contemporains. Pour chaque style, nos menuisiers RGE du secteur de ${commune.canton} proposent des solutions sur mesure préservant le cachet tout en apportant les performances thermiques exigées par la réglementation actuelle.`,
    `La proximité de ${nom} avec Marseille (${commune.distanceMarseille} km) facilite l'accès aux showrooms de menuiserie et la disponibilité des artisans. Avec un prix au m² de ${commune.prixM2Moyen} €, chaque investissement en isolation des fenêtres se traduit par une valorisation proportionnelle de votre patrimoine.`,
    `Sur les ${commune.logements?.toLocaleString()} logements de ${nom}, une proportion notable date d'avant les années 2000, période à laquelle le double vitrage n'était pas systématique. La rénovation de ces menuiseries représente l'action d'isolation la plus rentable, devant l'isolation des combles ou des murs par l'extérieur.`
  ];
  
  // Use a more distributed hash that incorporates multiple commune fields
  let hashVal = 0;
  for (let i = 0; i < slug.length; i++) {
    hashVal = (hashVal * 31 + slug.charCodeAt(i)) | 0;
  }
  // Mix in population and altitude for better distribution
  hashVal = hashVal ^ (commune.population * 7);
  hashVal = hashVal ^ (commune.altitude * 13);
  hashVal = hashVal ^ (slug.length * 2654435761);
  return genericAnecdotes[Math.abs(hashVal) % genericAnecdotes.length];
}

// ═══════════════════════════════════════════════════════════════
// EXTERNAL LINKS — Pool of 10, rotate 4 per commune
// ═══════════════════════════════════════════════════════════════

function getExternalLinks(commune: Commune): ExternalLink[] {
  const allLinks: ExternalLink[] = [
    {
      label: "France Rénov' — Service public de la rénovation",
      url: "https://france-renov.gouv.fr",
      description: "Le site officiel du gouvernement pour estimer vos aides MaPrimeRénov' et trouver un conseiller près de chez vous."
    },
    {
      label: "ANAH — Agence Nationale de l'Habitat",
      url: "https://www.anah.fr",
      description: "Informations complètes sur les subventions nationales pour l'amélioration thermique des logements anciens."
    },
    {
      label: "Qualibat RGE — Annuaire certifié des artisans",
      url: "https://www.qualibat.com",
      description: "Annuaire officiel pour vérifier la certification RGE de votre artisan installateur de fenêtres."
    },
    {
      label: "ADEME Provence-Alpes-Côte d'Azur",
      url: "https://www.paca.ademe.fr",
      description: "Ressources et guides sur la transition énergétique et l'isolation des logements en région PACA."
    },
    {
      label: "UFME — Union des Fabricants de Menuiseries",
      url: "https://www.ufme.fr",
      description: "Fiches techniques et normes de performance des fenêtres (classement AEV, coefficients Uw)."
    },
    {
      label: "CEE — Primes Énergie Fenêtres",
      url: "https://www.ecologie.gouv.fr/cee",
      description: "Le dispositif des Certificats d'Économies d'Énergie pour financer le remplacement de vos menuiseries."
    },
    {
      label: "ANIL — Éco-PTZ et financement",
      url: "https://www.anil.org",
      description: "Simulateur de l'éco-prêt à taux zéro pour financer sans intérêt vos travaux de rénovation de fenêtres."
    },
    {
      label: "Faire.gouv.fr — Mon Accompagnateur Rénov'",
      url: "https://www.faire.gouv.fr",
      description: "Le service gratuit de conseil personnalisé pour votre projet de rénovation thermique dans le 13."
    },
    {
      label: "Qualit'EnR — Annuaire QualiPV et QualiSol",
      url: "https://www.qualit-enr.org",
      description: "Vérification des qualifications des artisans pour les installations incluant volets solaires et domotique."
    },
    {
      label: "DREAL PACA — Réglementation Urbanisme",
      url: "https://www.paca.developpement-durable.gouv.fr",
      description: "Information sur les règles d'urbanisme, PLU et secteurs protégés des Bouches-du-Rhône."
    }
  ];

  // Select 4 links with rotation based on commune slug
  const baseIdx = getVariantIndex(commune.slug, 500, allLinks.length);
  const selected: ExternalLink[] = [];
  const used = new Set<number>();
  let offset = baseIdx;
  while (selected.length < 4) {
    const idx = offset % allLinks.length;
    if (!used.has(idx)) {
      selected.push(allLinks[idx]);
      used.add(idx);
    }
    offset++;
  }
  return selected;
}

// ═══════════════════════════════════════════════════════════════
// GUIDE LINKS — Diversified selection
// ═══════════════════════════════════════════════════════════════

function getGuideLinks(slug: string = '', category: string = 'main'): GuideLink[] {
  const allGuides: GuideLink[] = [
    { href: '/guides/prix-remplacement-fenetre-marseille-13-budget-materiaux/', label: 'Prix Rénovation Fenêtres 2026', desc: 'Budget complet pour équiper votre logement PVC, Alu ou Bois dans le 13.' },
    { href: '/guides/maprimerenov-fenetre-2026-montants-plafonds-bouches-du-rhone/', label: "MaPrimeRénov' Fenêtres 2026", desc: 'Montants, plafonds de revenus et démarches détaillées dans le département.' },
    { href: '/guides/pvc-aluminium-bois-choisir-fenetre-mediterranee/', label: 'PVC, Alu ou Bois : quel matériau choisir ?', desc: 'Le guide complet pour choisir des fenêtres résistantes au climat méditerranéen.' },
    { href: '/guides/fenetre-mistral-classement-aev-proteger-maison-provencale/', label: 'Fenêtres et Mistral : Le Classement AEV', desc: 'Comment décrypter les normes AEV pour isoler votre maison du vent.' },
    { href: '/guides/changer-fenetre-copropriete-marseille-droit-vote-ag-aides/', label: 'Rénover ses fenêtres en copropriété à Marseille', desc: "Règles d'urbanisme, vote en assemblée générale et aides collectives." },
    { href: '/guides/double-ou-triple-vitrage-chaud-bouches-du-rhone/', label: 'Double vs Triple Vitrage sous le soleil du 13', desc: 'Quel vitrage choisir pour stopper la chaleur estivale et le froid hivernal.' },
    { href: '/guides/dpe-valeur-immobiliere-fenetres-gain-classe-energetique/', label: 'DPE et Plus-Value Immobilière', desc: 'Découvrez comment vos nouvelles fenêtres valorisent votre patrimoine.' },
    { href: '/guides/10-erreurs-eviter-remplacement-fenetre-menuisier-rge/', label: '10 erreurs à éviter lors de la pose de fenêtres', desc: "Les conseils d'un menuisier RGE du 13 pour réussir votre chantier." }
  ];

  // Use category-aware offset for different guide selections per template
  const catBonus = category === 'main' ? 0 : category === 'pvc' ? 50 : 150;
  const baseOffset = getVariantIndex(slug, 300 + catBonus, allGuides.length);
  const selected: GuideLink[] = [];
  const usedIndices = new Set<number>();
  
  let rotOffset = baseOffset;
  while (selected.length < 3) {
    const idx = rotOffset % allGuides.length;
    if (!usedIndices.has(idx)) {
      selected.push(allGuides[idx]);
      usedIndices.add(idx);
    }
    rotOffset++;
  }
  
  return selected;
}

// ═══════════════════════════════════════════════════════════════
// SPINTAX INTRO POOLS — per category
// ═══════════════════════════════════════════════════════════════

const INTRO_POOLS: Record<string, string[]> = {
  main: [
    "Pour le {remplacement|changement} de vos fenêtres à {VILLE}, {bénéficiez|profitez} de l'expertise de menuisiers certifiés RGE locaux. Obtenez une étude thermique personnalisée et découvrez vos aides MaPrimeRénov' 2026 pour vos fenêtres PVC, alu ou bois.",
    "Besoin de rénover vos fenêtres simple vitrage à {VILLE} dans les Bouches-du-Rhône ? Nos menuisiers RGE qualifiés interviennent sous {48h|deux jours} pour installer des fenêtres hautement isolantes avec devis gratuit.",
    "Améliorez l'isolation de votre maison à {VILLE} avec de nouvelles fenêtres double ou triple vitrage posées par un artisan RGE. Une réduction de vos factures de chauffage et climatisation garantie.",
    "Pour vos projets de menuiserie à {VILLE}, nos installateurs agréés vous proposent des solutions sur mesure adaptées au climat provençal. PVC, alu, bois ou mixte : estimez le montant de vos aides en 2 clics.",
    "Les fenêtres vieillissantes à {VILLE} sont responsables de ponts thermiques massifs. Nos menuisiers locaux installent des équipements de classe AEV supérieure pour résister au mistral et à la canicule.",
    "Vous habitez à {VILLE} et souhaitez valoriser votre patrimoine avec du double vitrage moderne ? Nos experts RGE vous guident sur les matériaux et s'occupent de vos dossiers de subventions d'État.",
    "Faites poser vos baies vitrées et fenêtres à {VILLE} par un artisan certifié RGE Bouches-du-Rhône. Profitez de la TVA réduite à 5,5% et des primes CEE pour financer vos travaux de rénovation énergétique.",
    "Le mistral et les fortes chaleurs à {VILLE} mettent vos ouvertures à rude épreuve. Remplacer vos menuiseries par du PVC ou de l'aluminium haut de gamme assure un confort thermique optimal toute l'année.",
    "Rénovation thermique à {VILLE} : changez vos anciennes fenêtres pour du double vitrage certifié et {économisez|réduisez vos factures de} 15 à 30% sur votre consommation énergétique annuelle.",
    "À {VILLE}, la rénovation de vos menuiseries est l'investissement le plus rentable pour votre logement. Nos artisans RGE du 13 réalisent vos travaux dans le respect des normes RE2020 et des exigences du PLU local."
  ],
  pvc: [
    "La fenêtre PVC double vitrage est le choix {numéro un|privilégié} pour isoler son logement à {VILLE} au meilleur prix. Découvrez les tarifs de pose et comparez 3 devis de menuisiers RGE du secteur.",
    "À la recherche de fenêtres PVC performantes et sans entretien à {VILLE} ? Nos artisans RGE installent des profilés PVC multi-chambres offrant des coefficients Uw très performants pour bloquer la chaleur.",
    "Optez pour des fenêtres PVC à {VILLE} pour allier économies d'énergie et durabilité. Ce matériau résiste parfaitement aux embruns et au soleil de plomb des Bouches-du-Rhône.",
    "Le remplacement de fenêtres PVC à {VILLE} est éligible aux aides MaPrimeRénov' 2026. Nos poseurs qualifiés RGE interviennent pour une installation conforme dans votre villa ou appartement.",
    "Les menuiseries PVC double vitrage posées à {VILLE} garantissent une isolation acoustique et thermique de premier ordre, réduisant de moitié les nuisances sonores de la rue.",
    "Offrez à votre habitation à {VILLE} des fenêtres PVC robustes et sécurisées. Nos profilés modernes s'adaptent à toutes les dimensions d'ouvertures avec des finitions soignées.",
    "Le PVC {constitue|représente} le matériau de fenêtre le plus économique à {VILLE}. Son rapport qualité-prix imbattable, combiné aux aides d'État, rend le remplacement de vos anciennes ouvertures accessible.",
    "Installez des fenêtres PVC nouvelle génération à {VILLE} : profilés 5 à 7 chambres, triple joint d'étanchéité et vitrage faible émissivité. L'isolation thermique maximale adaptée au climat méditerranéen."
  ],
  rge: [
    "Faire appel à un menuisier certifié RGE à {VILLE} est obligatoire pour déduire les aides de l'État (MaPrimeRénov', éco-PTZ) de vos travaux. Trouvez un artisan qualifié RGE près de chez vous.",
    "Nos menuisiers partenaires RGE à {VILLE} possèdent les qualifications certifiées (Qualibat RGE) indispensables pour réaliser une pose de fenêtre dans les règles de l'art.",
    "Bénéficiez d'une TVA à 5,5% en confiant l'installation de vos fenêtres et volets à un menuisier RGE de {VILLE}. Visite technique et devis gratuits sous 48h.",
    "Pour garantir l'étanchéité à l'air de vos fenêtres à {VILLE} face aux assauts du Mistral, exigez un poseur certifié RGE. Nos professionnels locaux sont audités régulièrement.",
    "Nos menuisiers RGE qualifiés interviennent à {VILLE} pour la dépose totale de vos anciens dormants et l'ajustement minutieux de vos nouvelles menuiseries double vitrage.",
    "Un chantier de rénovation de fenêtres réussi à {VILLE} commence par la sélection d'un menuisier certifié RGE. Accédez aux subventions CEE et MaPrimeRénov' facilement.",
    "Confiez vos travaux de menuiserie à un artisan RGE à {VILLE} pour {bénéficier|profiter} de la garantie décennale et d'une pose conforme aux DTU 36.5 et 37.1 en vigueur.",
    "Les menuisiers RGE du secteur de {VILLE} maîtrisent les particularités du bâti provençal. Pose en rénovation ou en dépose totale : chaque technique est adaptée à votre configuration."
  ]
};

// ═══════════════════════════════════════════════════════════════
// CONSEIL AIDES — Diversified pool
// ═══════════════════════════════════════════════════════════════

const CONSEIL_POOLS = [
  "Pour vos fenêtres à {VILLE}, sachez que MaPrimeRénov' finance jusqu'à 100 € par fenêtre remplacée pour les foyers très modestes, cumulable avec la prime CEE de 40 € par équipement. Les menuisiers RGE s'occupent de déduire directement ces aides de votre facture.",
  "Dans les zones protégées par les ABF (Architectes des Bâtiments de France) comme Aix ou Arles, le choix du PVC peut être restreint au profit du bois ou d'aluminium très fin. Renseignez-vous auprès de la mairie de {VILLE} avant d'engager vos travaux.",
  "La TVA réduite à 5,5% s'applique sur la fourniture et la pose de vos nouvelles menuiseries à {VILLE} si votre logement a plus de deux ans d'ancienneté. Cette incitation fiscale réduit directement le coût final de votre projet.",
  "L'éco-prêt à taux zéro (Éco-PTZ) permet de financer le reste à charge de vos fenêtres à {VILLE} sans aucun intérêt. Il peut atteindre 15 000 € pour une action simple comme le changement des parois vitrées.",
  "L'isolation des fenêtres fait partie des travaux de rénovation énergétique les plus rentables. En remplaçant un simple vitrage par du double vitrage renforcé à {VILLE}, le gain estimé sur votre facture de climatisation et chauffage atteint 15 à 25%.",
  "Le cumul MaPrimeRénov' + CEE + TVA 5,5% peut représenter une économie de 30 à 50% sur le coût total de vos fenêtres à {VILLE}. Nos artisans RGE vous accompagnent dans le montage administratif de chaque dossier d'aide.",
  "Depuis 2024, MaPrimeRénov' exige un parcours de rénovation globale incluant au moins 2 gestes d'isolation pour les montants les plus élevés. À {VILLE}, le remplacement de fenêtres combiné à l'isolation des combles constitue le duo le plus efficace.",
  "Les locataires de {VILLE} peuvent aussi bénéficier de MaPrimeRénov' sous conditions, à condition que le bailleur confie les travaux à un artisan RGE et s'engage à maintenir le logement en location pendant au moins 6 ans."
];

// ═══════════════════════════════════════════════════════════════
// WIND EXPOSURE — 6 variantes
// ═══════════════════════════════════════════════════════════════

const WIND_EXPOSURE_POOLS = [
  "L'exposition au vent à {VILLE} est classée « {WIND_EXPOSURE} ». Pour résister aux rafales de Mistral, vos fenêtres doivent impérativement présenter un classement AEV minimum de A*3 E*5B V*C3, garantissant une étanchéité parfaite à l'air et à l'eau sous pression.",
  "Le climat de {VILLE} impose une vigilance particulière sur la résistance mécanique des profilés de fenêtre. Le Mistral exerçant des pressions répétées sur les vitrages, une pose soignée avec des fixations robustes est requise pour éviter toute vibration ou déformation.",
  "Avec un régime venteux « {WIND_EXPOSURE} », les menuiseries à {VILLE} doivent être testées en chambre de pression pour valider leur classement AEV. Les artisans RGE locaux connaissent parfaitement les exigences spécifiques de votre zone climatique.",
  "Le mistral est une composante incontournable du climat de {VILLE}. Les fenêtres doivent résister à des pressions dynamiques pouvant atteindre 200 Pa en zone exposée. Nos menuisiers sélectionnent des profilés certifiés capables de supporter ces contraintes sans déformation.",
  "La classification « {WIND_EXPOSURE} » de {VILLE} nécessite des fenêtres dont l'étanchéité à l'air et l'eau a été vérifiée en conditions extrêmes. Les quincailleries multi-points (5 à 7 points de verrouillage) sont recommandées pour maintenir la compression des joints sous les bourrasques.",
  "À {VILLE}, le choix du vitrage doit intégrer la pression du vent : un double vitrage 4/16/4 standard convient en zone modérée, tandis que les expositions élevées nécessitent un feuilleté 44.2/16/4 offrant une résistance mécanique supérieure face au Mistral."
];

// ═══════════════════════════════════════════════════════════════
// EXPERT TIPS — Pool of 10
// ═══════════════════════════════════════════════════════════════

const EXPERT_TIP_POOLS = [
  "Conseil d'expert menuisier : Dans les Bouches-du-Rhône, l'exposition prolongée au soleil dessèche les joints en caoutchouc ordinaires. Exigez des fenêtres équipées de joints TPE ou EPDM de haute durabilité et des vitrages à faible émissivité avec intercalaire warm-edge.",
  "Conseil d'expert : Lors du remplacement de vos fenêtres, privilégiez toujours la dépose totale (retrait complet de l'ancien dormant) plutôt que la pose en rénovation. Bien que plus coûteuse, elle garantit une isolation thermique et acoustique optimale sans pont thermique résiduel.",
  "Conseil de menuisier RGE : Le choix de l'intercalaire du double vitrage est souvent négligé. Préférez un intercalaire \"warm-edge\" en composite (Swisspacer, TGI) plutôt qu'en aluminium : il réduit de 65% le pont thermique en périphérie du vitrage, évitant la condensation.",
  "Astuce de pro : Pour les baies coulissantes exposées au Mistral, optez pour un système à galandage ou un rail surélevé avec seuil PMR. Les rails affleurants classiques laissent passer l'eau sous forte pression de vent dans les Bouches-du-Rhône.",
  "Conseil technique : Le coefficient Uw (transmission thermique de la fenêtre) ne doit pas être confondu avec le Ug (vitrage seul). Pour être éligible aux aides MaPrimeRénov', le Uw de votre fenêtre posée doit être ≤ 1,3 W/m².K (critère CITE 2026).",
  "Recommandation d'expert : En climat méditerranéen, le facteur solaire (Sw) est aussi important que le Uw. Un vitrage à contrôle solaire (Sw ≤ 0,35) bloque jusqu'à 65% de la chaleur estivale sans réduire la luminosité, évitant le recours à la climatisation.",
  "Astuce de menuisier : Pour les fenêtres en rez-de-chaussée des Bouches-du-Rhône, exigez un vitrage retardateur d'effraction (classe P2A minimum). Le feuilleté 44.2 offre une résistance à l'enfoncement qui dissuade les tentatives d'intrusion en 3 minutes.",
  "Conseil de pro : Faites vérifier l'état de vos coffres de volets roulants lors du changement de fenêtres. Ces coffres sont souvent la première source d'infiltration d'air et de bruit, et leur isolation simultanée maximise le gain thermique de votre rénovation.",
  "Recommandation technique : Le gaz argon entre les vitrages perd environ 1% par an par perméation naturelle. Après 15 ans, l'efficacité isolante chute de 10 à 15%. Si vos double vitrages datent d'avant 2010, un remplacement est économiquement justifié.",
  "Conseil d'artisan : En Provence, les volets battants traditionnels en bois protègent efficacement du soleil mais leur poids contraint la quincaillerie des fenêtres. Lors du remplacement, vérifiez que les paumelles supportent la charge combinée volet + fenêtre neuve."
];

// ═══════════════════════════════════════════════════════════════
// SAVINGS ESTIMATE — Pool of 8
// ═══════════════════════════════════════════════════════════════

const SAVINGS_ESTIMATE_POOLS = [
  `Pour une maison ou un appartement standard à {VILLE}, le passage du simple vitrage au double vitrage PVC Uw 1.3 permet d'économiser en moyenne 250 € à 500 € par an sur vos factures de chauffage et de climatisation, tout en supprimant la sensation de paroi froide en hiver.`,
  `Les économies d'énergie réalisées après le remplacement de 5 fenêtres simple vitrage par du double vitrage performant à {VILLE} atteignent 300 à 600 € par an, selon l'ADEME PACA. Le retour sur investissement est généralement atteint en 6 à 10 ans, hors aides déduites.`,
  `À {VILLE}, les logements équipés de fenêtres double vitrage Uw ≤ 1,3 consomment en moyenne 25% de moins en énergie de chauffage et 30% de moins en climatisation par rapport aux simple vitrages. Sur 20 ans, l'économie cumulée dépasse 8 000 €.`,
  `Le remplacement de vos menuiseries à {VILLE} réduit vos pertes thermiques par les ouvertures de 40 à 60%. Combiné à l'élimination des infiltrations d'air parasites, le gain de confort est immédiat : plus de courants d'air ni de sensation de froid en s'approchant des fenêtres.`,
  `Selon le bilan énergétique moyen des logements des Bouches-du-Rhône, changer 6 fenêtres à {VILLE} fait passer la consommation de chauffage de 180 kWh/m²/an à environ 130 kWh/m²/an, soit un gain d'environ 350 € par an pour un logement de 80 m².`,
  `En climat méditerranéen à {VILLE}, le principal poste d'économie après remplacement de fenêtres est la climatisation estivale. Un double vitrage avec contrôle solaire réduit la température intérieure de 3 à 5°C, diminuant la consommation de climatisation de 35% selon l'ADEME.`,
  `Pour les propriétaires de {VILLE}, le remplacement de 4 fenêtres standard par du double vitrage PVC génère une économie annuelle estimée entre 200 € et 450 € sur la facture d'énergie. Avec les aides MaPrimeRénov' et CEE déduites, l'amortissement est réalisé en 4 à 7 ans.`,
  `À {VILLE}, la suppression des simple vitrages élimine également les problèmes de condensation intérieure responsables de moisissures. Les fenêtres double vitrage avec intercalaire warm-edge maintiennent la température de surface du verre au-dessus du point de rosée, protégeant votre santé et vos murs.`
];

// ═══════════════════════════════════════════════════════════════
// FAQ POOLS — Diversified per category (6 questions each, pick 3)
// ═══════════════════════════════════════════════════════════════

const FAQ_POOLS: Record<string, { question: string; answer: string }[]> = {
  main: [
    {
      question: "Quel est le meilleur matériau entre le PVC et l'Alu pour des fenêtres à {VILLE} ?",
      answer: "Le PVC offre la meilleure isolation thermique (Uw plus bas) à un prix très compétitif. Il est idéal pour les pièces à vivre standards et ne craint pas l'air salin. L'aluminium, avec sa rigidité, convient parfaitement aux grandes baies vitrées coulissantes et offre un style plus contemporain."
    },
    {
      question: "Quelles sont les obligations en copropriété à {VILLE} pour changer des fenêtres ?",
      answer: "Vous devez obligatoirement respecter le cahier des charges de la copropriété (matériau, couleur extérieure, découpe des vitrages) afin de ne pas dénaturer la façade. Une déclaration préalable de travaux (DP) en mairie et parfois un vote formel en assemblée générale (AG) sont nécessaires."
    },
    {
      question: "À combien s'élève l'aide MaPrimeRénov' pour des fenêtres en 2026 dans les Bouches-du-Rhône ?",
      answer: "En 2026, l'aide est attribuée en fonction des revenus du foyer. Elle s'élève à 100 € par fenêtre pour les revenus Très Modestes, 80 € pour les revenus Modestes, 40 € pour les revenus Intermédiaires. Elle doit être réalisée par un poseur RGE et s'accompagner d'une isolation complémentaire ou d'un gain de classe DPE."
    },
    {
      question: "Combien de temps dure un chantier de remplacement de fenêtres à {VILLE} ?",
      answer: "Pour une maison individuelle avec 5 à 8 fenêtres, comptez entre 2 et 4 jours de travaux selon le type de pose (rénovation ou dépose totale). La dépose totale nécessite des reprises de maçonnerie et d'étanchéité qui allongent le chantier d'une journée supplémentaire."
    },
    {
      question: "Faut-il une déclaration de travaux en mairie pour changer ses fenêtres à {VILLE} ?",
      answer: "Oui, si le changement modifie l'aspect extérieur du bâtiment (couleur, matériau, dimensions). Une déclaration préalable de travaux (DP) doit être déposée en mairie. En secteur ABF, l'avis conforme de l'Architecte des Bâtiments de France est également requis, allongeant le délai d'instruction."
    },
    {
      question: "Quelle est la durée de vie moyenne d'une fenêtre double vitrage installée à {VILLE} ?",
      answer: "Une fenêtre PVC double vitrage de qualité a une durée de vie de 25 à 35 ans dans les Bouches-du-Rhône. L'aluminium dure encore plus longtemps (40 ans et plus) grâce à sa résistance aux UV. Le bois, s'il est entretenu (lasure tous les 5-7 ans), offre une longévité comparable au PVC."
    }
  ],
  pvc: [
    {
      question: "Le PVC résiste-t-il au soleil intense des Bouches-du-Rhône à {VILLE} ?",
      answer: "Oui, les profilés PVC actuels intègrent des stabilisants anti-UV qui préviennent le jaunissement et la déformation même sous l'ensoleillement extrême du 13 (2 800 h/an). Les meilleures marques garantissent leurs profilés 10 ans contre la décoloration."
    },
    {
      question: "PVC blanc ou PVC couleur : quel impact sur le prix à {VILLE} ?",
      answer: "Le PVC blanc standard est le plus économique. Les finitions teintées dans la masse (gris anthracite, chêne doré) coûtent 15 à 25% de plus. Le PVC plaxé (film imitation bois) est un bon compromis à +10%, idéal pour les bastides provençales soumises aux contraintes esthétiques du PLU."
    },
    {
      question: "Le PVC est-il recyclable et écologique pour un logement à {VILLE} ?",
      answer: "Le PVC de fenêtre est 100% recyclable et peut être transformé jusqu'à 7 fois sans perte de qualité. En France, le taux de recyclage des menuiseries PVC dépasse 60% grâce à la filière RECOVINYL. C'est le matériau de fenêtre au plus faible bilan carbone de fabrication."
    },
    {
      question: "Le PVC offre-t-il une bonne isolation acoustique contre le mistral à {VILLE} ?",
      answer: "Absolument. Un double vitrage asymétrique 4/16/10 monté sur profilé PVC multi-chambres offre un abattement acoustique de 35 à 40 dB, suffisant pour atténuer les sifflements du Mistral et les bruits de rue. Pour une isolation phonique maximale, optez pour le vitrage feuilleté acoustique."
    },
    {
      question: "Quel entretien pour des fenêtres PVC à {VILLE} dans le climat provençal ?",
      answer: "Le PVC ne nécessite quasiment aucun entretien : un nettoyage au savon doux deux fois par an suffit. Contrairement au bois, il ne se peint pas, ne se lase pas et ne se ponce pas. Vérifiez annuellement l'état des joints d'étanchéité et huilez les quincailleries pour garantir la longévité."
    },
    {
      question: "Peut-on poser du PVC en zone ABF protégée à {VILLE} ?",
      answer: "C'est au cas par cas. Dans les centres historiques stricts (Aix, Arles), l'ABF peut refuser le PVC blanc standard au profit du bois ou de l'aluminium fin. En revanche, les PVC plaxés « imitation bois » avec petits bois rapportés sont parfois acceptés en périphérie des zones protégées."
    }
  ],
  rge: [
    {
      question: "Comment vérifier qu'un menuisier est réellement certifié RGE à {VILLE} ?",
      answer: "Consultez l'annuaire officiel sur qualibat.com ou faire.gouv.fr. Saisissez le numéro SIRET de l'entreprise : sa certification RGE, sa date de validité et ses qualifications apparaissent immédiatement. Exigez une copie du certificat Qualibat RGE en cours de validité avant de signer le devis."
    },
    {
      question: "Que se passe-t-il si l'artisan RGE perd sa certification pendant mon chantier à {VILLE} ?",
      answer: "L'artisan doit être certifié RGE au moment de la signature du devis. Si la certification expire pendant les travaux, vos aides restent valides. En revanche, si vous découvrez après coup que la certification était invalide au moment de la signature, les aides peuvent être remises en cause."
    },
    {
      question: "Un menuisier RGE est-il obligatoire pour bénéficier de la TVA à 5,5% à {VILLE} ?",
      answer: "Non, la TVA réduite à 5,5% s'applique à tout professionnel intervenant sur un logement de plus de 2 ans pour des travaux d'amélioration énergétique. En revanche, la certification RGE est indispensable pour MaPrimeRénov', les primes CEE et l'éco-PTZ."
    },
    {
      question: "Combien coûte un devis chez un menuisier RGE à {VILLE} et les environs ?",
      answer: "Le devis est gratuit chez la grande majorité des menuisiers RGE des Bouches-du-Rhône. Il inclut une visite technique à domicile pour relever les dimensions exactes, évaluer l'état du bâti et vous conseiller sur le type de pose le plus adapté (rénovation ou dépose totale)."
    },
    {
      question: "Quelles garanties offre un menuisier RGE à {VILLE} par rapport à un artisan non certifié ?",
      answer: "Le menuisier RGE est soumis à des audits réguliers et doit justifier de formations continues. Il offre la garantie décennale sur la pose, la garantie biennale sur les équipements mobiles (quincailleries) et l'assurance de responsabilité civile professionnelle. Ces garanties protègent votre investissement."
    },
    {
      question: "Un menuisier RGE peut-il m'aider à monter mon dossier MaPrimeRénov' à {VILLE} ?",
      answer: "Oui, la plupart des menuisiers RGE des Bouches-du-Rhône accompagnent leurs clients dans les démarches administratives : création du compte MaPrimeRénov', constitution du dossier, devis conforme, et suivi jusqu'au versement de la prime. Certains avancent même le montant de l'aide."
    }
  ]
};

// ═══════════════════════════════════════════════════════════════
// ABF REGULATIONS — 6 variantes
// ═══════════════════════════════════════════════════════════════

function getAbfRegulations(commune: Commune): string {
  if (commune.secteurSauvegarde) {
    const abfVariants = [
      `Secteur sauvegardé ABF : La commune de ${commune.nom} comporte des zones classées historiques. L'avis de l'Architecte des Bâtiments de France est obligatoire avant tout remplacement de fenêtre. Les menuiseries doivent généralement être en bois peint ou aluminium imitation bois, avec des couleurs validées (gris bleu, ocre, vert olive). Le délai d'instruction de la déclaration de travaux est allongé à 2 mois minimum.`,
      `Zone ABF protégée : ${commune.nom} est en partie classée au titre des monuments historiques. Le remplacement de fenêtres en centre-ville nécessite l'accord préalable de l'ABF, qui impose des matériaux nobles (bois massif, aluminium à profilé mince) et un nuancier de couleurs strictement défini. Les fenêtres PVC blanches sont généralement refusées dans ces secteurs.`,
      `Patrimoine protégé à ${commune.nom} : Les quartiers historiques sont soumis à l'avis conforme de l'Architecte des Bâtiments de France. Les menuiseries de remplacement doivent reproduire fidèlement les proportions et découpages d'origine (petits bois, impostes, croisillons). Le recours à un menuisier spécialisé en rénovation patrimoniale est fortement recommandé.`
    ];
    return abfVariants[getVariantIndex(commune.slug, 700, abfVariants.length)];
  }
  
  const nonAbfVariants = [
    `Réglementation locale : Bien que hors secteur sauvegardé majeur, le PLU de ${commune.nom} impose des règles de cohérence visuelle. Le remplacement de fenêtres doit idéalement préserver la couleur et le format d'origine pour éviter tout refus de déclaration préalable. Consultez le service urbanisme de votre mairie avant les travaux.`,
    `Urbanisme à ${commune.nom} : La commune n'est pas en zone ABF protégée, ce qui offre une liberté de choix plus grande sur les matériaux (PVC, aluminium, bois, mixte). Toutefois, une déclaration préalable de travaux reste nécessaire si vous modifiez l'aspect extérieur du bâtiment (changement de couleur, de matériau ou de dimensions des ouvertures).`,
    `Règles PLU à ${commune.nom} : En dehors du périmètre des Architectes des Bâtiments de France, vous pouvez opter librement pour le PVC, l'aluminium ou le bois. Le PLU de ${commune.intercommunalite} peut néanmoins imposer des contraintes de couleur pour les façades sur rue. Vérifiez les prescriptions architecturales auprès de votre mairie avant de finaliser votre commande.`,
    `Cadre réglementaire à ${commune.nom} : La commune applique les dispositions du PLU de ${commune.intercommunalite}. Les constructions de moins de 100 ans ne sont soumises à aucune contrainte ABF particulière, ce qui facilite le choix du matériau et de la couleur de vos nouvelles fenêtres. Une simple déclaration préalable suffit dans la plupart des cas.`
  ];
  return nonAbfVariants[getVariantIndex(commune.slug, 700, nonAbfVariants.length)];
}

// ═══════════════════════════════════════════════════════════════
// MARKET DATA TEXT — 5 variantes
// ═══════════════════════════════════════════════════════════════

function getMarketDataText(commune: Commune, category: string): string {
  const variants = [
    `Le marché de la menuiserie à ${commune.nom} (canton de ${commune.canton}) compte environ ${commune.menuisiersRGE} entreprises certifiées RGE actives dans un rayon proche. Le taux de rénovation annuel estimé y est de ${commune.tauxRenovation}%, porté par la nécessité d'isoler les habitations face aux étés caniculaires et aux assauts répétés du mistral.`,
    `Sur le territoire de ${commune.intercommunalite}, la commune de ${commune.nom} affiche un parc de ${commune.logements?.toLocaleString()} logements, dont ${commune.menuisiersRGE} menuisiers RGE certifiés interviennent en proximité. Le rythme de rénovation thermique (${commune.tauxRenovation}% annuel) traduit une prise de conscience croissante des enjeux énergétiques.`,
    `Avec un prix immobilier moyen de ${commune.prixM2Moyen} €/m² à ${commune.nom}, l'investissement dans des menuiseries performantes se justifie pleinement. Les ${commune.menuisiersRGE} artisans RGE locaux proposent des tarifs compétitifs grâce à une concurrence saine sur le bassin du canton de ${commune.canton}. Le taux de rénovation du parc local atteint ${commune.tauxRenovation}%.`,
    `${commune.nom} s'inscrit dans un marché immobilier ${commune.marcheImmobilier} avec ${commune.logements?.toLocaleString()} logements à rénover potentiellement. Le secteur de la menuiserie y est bien structuré : ${commune.menuisiersRGE} entreprises certifiées RGE garantissent un choix éclairé et une concurrence favorable aux propriétaires souhaitant remplacer leurs fenêtres.`,
    `Le dynamisme de la rénovation à ${commune.nom} (taux annuel de ${commune.tauxRenovation}%) est soutenu par ${commune.menuisiersRGE} professionnels RGE actifs dans le secteur. Cette offre locale diversifiée vous permet d'obtenir des devis compétitifs sans surcoût de déplacement, les artisans étant implantés à proximité immédiate de votre commune.`
  ];
  const catBonus = category === 'main' ? 0 : category === 'pvc' ? 11 : 22;
  return variants[getVariantIndex(commune.slug, 600 + catBonus, variants.length)];
}

// ═══════════════════════════════════════════════════════════════
// POPULATION TIER CONTENT — 6 variantes
// ═══════════════════════════════════════════════════════════════

function getPopulationTierContent(commune: Commune): string {
  const variants = [
    `En tant que ${commune.profilCommune} de ${commune.population?.toLocaleString()} habitants, l'habitat à ${commune.nom} est ${commune.tauxMaisonLabel}. Les besoins s'orientent vers des fenêtres isolantes pour les copropriétés denses et des solutions haut de gamme pour les bastides provençales.`,
    `Avec ${commune.population?.toLocaleString()} habitants et ${commune.logements?.toLocaleString()} logements, ${commune.nom} est un(e) ${commune.profilCommune}. Le parc immobilier, ${commune.tauxMaisonLabel}, nécessite des solutions de menuiserie adaptées à chaque configuration architecturale.`,
    `${commune.nom}, ${commune.profilCommune} comptant ${commune.population?.toLocaleString()} résidents, présente un habitat ${commune.tauxMaisonLabel}. La proportion de ${commune.logementsMaison}% de maisons individuelles oriente les besoins vers des fenêtres sur mesure adaptées aux ouvertures non standardisées.`,
    `Commune de ${commune.population?.toLocaleString()} habitants rattachée à ${commune.intercommunalite}, ${commune.nom} dispose d'un parc de ${commune.logements?.toLocaleString()} logements ${commune.tauxMaisonLabel}. Le taux de maisons individuelles de ${commune.logementsMaison}% favorise les projets de rénovation de menuiserie globale.`,
    `Le profil démographique de ${commune.nom} (${commune.population?.toLocaleString()} hab.) détermine les besoins en menuiserie : dans cet(te) ${commune.profilCommune}, le parc est ${commune.tauxMaisonLabel}, avec une altitude de ${commune.altitude} m générant des besoins spécifiques en isolation thermique.`,
    `Située dans le canton de ${commune.canton}, ${commune.nom} accueille ${commune.population?.toLocaleString()} habitants dans ${commune.logements?.toLocaleString()} logements. Ce tissu urbain ${commune.tauxMaisonLabel} requiert une offre de menuiseries diversifiée, du standard PVC pour les pavillons aux solutions haut de gamme aluminium pour les résidences de standing.`
  ];
  return variants[getVariantIndex(commune.slug, 800, variants.length)];
}

// ═══════════════════════════════════════════════════════════════
// REAL ESTATE INSIGHT — 6 variantes
// ═══════════════════════════════════════════════════════════════

function getRealEstateInsight(commune: Commune): string {
  const variants = [
    `Dans le marché immobilier de ${commune.nom}, classé ${commune.marcheImmobilier}, une maison équipée de doubles vitrages RGE gagne une classe sur son diagnostic DPE (passant par exemple de E à D), ce qui engendre une plus-value de 5% à 10% lors de la revente.`,
    `À ${commune.nom}, avec un prix moyen de ${commune.prixM2Moyen} €/m², chaque classe DPE gagnée grâce au remplacement de fenêtres se traduit par une valorisation estimée entre 5 000 € et 15 000 € sur une maison de 100 m². Un investissement rentable sur un marché ${commune.marcheImmobilier}.`,
    `Sur le marché ${commune.marcheImmobilier} de ${commune.nom}, les biens classés A à D au DPE se vendent en moyenne 12% plus cher et 2 fois plus vite que les passoires thermiques (F-G). Le remplacement de fenêtres est le levier le plus visible lors des visites d'acheteurs potentiels.`,
    `L'impact immobilier à ${commune.nom} est significatif : dans ce marché ${commune.marcheImmobilier} à ${commune.prixM2Moyen} €/m², le passage d'un DPE F à D par isolation des fenêtres peut représenter une plus-value de 8 à 12% du prix de vente, soit un retour sur investissement très favorable.`,
    `Le marché de ${commune.nom} (${commune.marcheImmobilier}) pénalise fortement les logements énergivores depuis la loi Climat 2021. Les biens classés G sont déjà interdits à la location, le F le sera en 2028. Rénover vos fenêtres maintient la valeur locative et la liquidité de votre patrimoine immobilier.`,
    `À ${commune.nom}, où le prix au m² s'établit à ${commune.prixM2Moyen} €, les acheteurs scrutent le DPE avant même de visiter. Des fenêtres double vitrage récentes sont un argument de vente décisif qui réduit le temps de commercialisation de 30% sur ce marché ${commune.marcheImmobilier}.`
  ];
  return variants[getVariantIndex(commune.slug, 900, variants.length)];
}

// ═══════════════════════════════════════════════════════════════
// TABLE INTRO — 4 variantes per category
// ═══════════════════════════════════════════════════════════════

function getTableIntro(commune: Commune, category: string): string {
  const variants: Record<string, string[]> = {
    main: [
      `Découvrez ci-dessous les tarifs moyens pour la pose de fenêtres double vitrage à ${commune.nom} par un artisan RGE qualifié. Ces prix incluent la fourniture, la pose et la dépose de l'ancienne fenêtre.`,
      `Voici la grille tarifaire indicative pour le remplacement de vos menuiseries à ${commune.nom}, établie sur la base des devis constatés dans les Bouches-du-Rhône en 2026. TVA à 5,5% incluse.`,
      `Consultez les fourchettes de prix pour la pose de fenêtres double vitrage à ${commune.nom}. Ces tarifs sont ajustés en fonction du marché local et incluent la main-d'œuvre RGE certifiée.`,
      `Les tarifs ci-dessous correspondent aux prix moyens constatés à ${commune.nom} et sa périphérie pour une pose par un artisan RGE. Ils tiennent compte du coût de la vie et de la concurrence locale.`
    ],
    pvc: [
      `Comparez ci-dessous les tarifs du PVC avec les autres matériaux de menuiserie à ${commune.nom}. Le PVC reste le choix le plus économique pour une performance thermique optimale.`,
      `Voici le comparatif tarifaire entre les fenêtres PVC et les autres matériaux disponibles à ${commune.nom}. Les prix incluent la fourniture, la pose et l'évacuation des anciennes menuiseries.`,
      `Le tableau suivant détaille les prix de pose pour les fenêtres PVC et leurs alternatives à ${commune.nom}, basés sur les devis RGE constatés en 2026 dans les Bouches-du-Rhône.`,
      `Retrouvez les fourchettes de prix actualisées pour les fenêtres PVC à ${commune.nom}, comparées aux solutions aluminium, bois et mixte. Pose RGE et TVA 5,5% incluses.`
    ],
    rge: [
      `Découvrez les tarifs indicatifs de pose par un menuisier RGE à ${commune.nom}. Ces prix reflètent le marché local et garantissent une installation certifiée ouvrant droit aux aides d'État.`,
      `Voici la grille tarifaire des prestations de menuiserie RGE à ${commune.nom}. Ces tarifs incluent la visite technique, la fourniture, la pose conforme et la garantie décennale.`,
      `Les menuisiers RGE du secteur de ${commune.nom} proposent les tarifs suivants pour la pose de fenêtres. Chaque devis inclut l'assistance au montage des dossiers d'aides MaPrimeRénov'.`,
      `Consultez les fourchettes de prix pratiquées par les ${commune.menuisiersRGE} menuisiers RGE référencés autour de ${commune.nom}. Pose certifiée, TVA réduite à 5,5% et garantie décennale incluses.`
    ]
  };
  const pool = variants[category] || variants.main;
  return pool[getVariantIndex(commune.slug, 1000 + (category === 'pvc' ? 10 : category === 'rge' ? 20 : 0), pool.length)];
}

// ═══════════════════════════════════════════════════════════════
// SOURCES CITATION — 4 variantes
// ═══════════════════════════════════════════════════════════════

function getSourcesCitation(commune: Commune): string {
  const variants = [
    `Sources des données locales : ANAH 2026, Fiches DPE territoriales Bouches-du-Rhône, Baromètre Immobilier 13, INSEE ${commune.codeInsee}.`,
    `Données sourcées : Base ANAH 2026, Observatoire DPE PACA, Annuaire RGE Qualibat, Données communales INSEE (${commune.codeInsee}).`,
    `Sources : ANAH barèmes 2026, ADEME PACA, Observatoire local de l'habitat ${commune.intercommunalite}, Base immobilière DVF.`,
    `Références : MaPrimeRénov' barèmes 2026, Données communales INSEE ${commune.nom} (${commune.codeInsee}), ADEME PACA, Qualibat RGE.`
  ];
  return variants[getVariantIndex(commune.slug, 1100, variants.length)];
}

// ═══════════════════════════════════════════════════════════════
// MAIN GENERATOR FUNCTION
// ═══════════════════════════════════════════════════════════════

export function generateCommuneContent(commune: Commune, category: 'main' | 'pvc' | 'rge'): LocalContent {
  const seed = commune.slug;
  const catOffset = category === 'main' ? 0 : category === 'pvc' ? 100 : 200;
  
  const introIdx = getVariantIndex(seed, catOffset + 10, INTRO_POOLS[category].length);
  const conseilIdx = getVariantIndex(seed, catOffset + 20, CONSEIL_POOLS.length);
  const windIdx = getVariantIndex(seed, catOffset + 30, WIND_EXPOSURE_POOLS.length);
  const expertTipIdx = getVariantIndex(seed, catOffset + 40, EXPERT_TIP_POOLS.length);
  const savingsIdx = getVariantIndex(seed, catOffset + 50, SAVINGS_ESTIMATE_POOLS.length);
  
  const varsMap: Record<string, string> = {
    VILLE: commune.nom,
    CODE_POSTAL: commune.codePostal,
    PRIX_MIN: String(getDynamicPrices(commune).pvcDouble.min),
    PRIX_MAX: String(getDynamicPrices(commune).pvcDouble.max),
    WIND_EXPOSURE: commune.windExposure || 'Modéré',
    VARIANTE_INTRO: INTRO_POOLS[category][introIdx]
  };

  const spinText = (text: string) => {
    let res = text;
    for (const [k, v] of Object.entries(varsMap)) {
      res = res.replaceAll(`{${k}}`, v);
    }
    return spin(res, seed);
  };

  const localAgency = getLocalAgency(commune.slug);
  
  // Dynamic FAQ selection: pick 3 from 6 per category
  const faqPool = FAQ_POOLS[category];
  const faqBaseIdx = getVariantIndex(seed, catOffset + 60, faqPool.length);
  const selectedFaq: { question: string; answer: string }[] = [];
  const usedFaqIdx = new Set<number>();
  let faqOffset = faqBaseIdx;
  while (selectedFaq.length < 3) {
    const idx = faqOffset % faqPool.length;
    if (!usedFaqIdx.has(idx)) {
      const faq = faqPool[idx];
      selectedFaq.push({
        question: faq.question.replaceAll('{VILLE}', commune.nom),
        answer: faq.answer
      });
      usedFaqIdx.add(idx);
    }
    faqOffset++;
  }

  return {
    introParagraph: spinText(INTRO_POOLS[category][introIdx]),
    conseilAides: spinText(CONSEIL_POOLS[conseilIdx]),
    anecdotePatrimoine: getAnecdotePatrimoine(commune.slug, commune.nom, commune),
    marketDataText: getMarketDataText(commune, category),
    faqItems: selectedFaq,
    localAgencyName: localAgency.name,
    externalLinks: getExternalLinks(commune),
    expertTip: EXPERT_TIP_POOLS[expertTipIdx],
    tableIntro: getTableIntro(commune, category),
    guideLinks: getGuideLinks(commune.slug, category),
    savingsEstimate: spinText(SAVINGS_ESTIMATE_POOLS[savingsIdx]),
    lastUpdated: "Juin 2026",
    realEstateInsight: getRealEstateInsight(commune),
    populationTierContent: getPopulationTierContent(commune),
    windExposureContext: spinText(WIND_EXPOSURE_POOLS[windIdx]),
    abfRegulations: getAbfRegulations(commune),
    sourcesCitation: getSourcesCitation(commune)
  };
}
