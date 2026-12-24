export const SITE_DOMAIN = "CuantoViniloNecesito.com";
export const SITE_NAME = "Cuánto Vinilo Necesito";
export const SITE_URL = "https://cuantovinilonecesito.com";
export const SITE_TAGLINE =
  "Calculadora de Metros de Vinilo, Guías de Personalización y Comparativas en Amazon";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-24";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "plotters-de-corte",
    name: "Plotters y Máquinas de Corte",
    shortName: "Plotters de Corte",
    icon: "✂️",
    badge: "Cricut Maker 4/3 · Silhouette Cameo 5 · Brother ScanNCut · Siser · Vevor",
    accent: "#C45535",
    description:
      "Análisis a fondo y comparativas cara a cara de plotters de corte domésticos y profesionales: fuerza en gramos, ancho útil de bobina, corte sin tapete, Print & Cut y software.",
    seoTitle: "Plotters y Máquinas de Corte de Vinilo (Cricut, Silhouette, Brother, Vevor)",
    seoDescription:
      "Compara Cricut Maker 4, Explore 3, Joy Xtra, Silhouette Cameo 5, Portrait 4, Brother ScanNCut SDX1250, Siser Juliet, Loklik y Vevor en Amazon.",
  },
  {
    id: "prensas-termicas",
    name: "Prensas Térmicas y Planchas de Estampado",
    shortName: "Prensas Térmicas",
    icon: "🔥",
    badge: "Cricut EasyPress 3 · Autopress · HTVRONT Auto 2 · Vevor 5 en 1 · Tazas",
    accent: "#B8482B",
    description:
      "Comparativas de prensas térmicas automáticas, manuales, combos 5 en 1 y 8 en 1, planchas para tazas, tumblers y gorras con control real de presión y temperatura.",
    seoTitle: "Prensas Térmicas para Camisetas, Tazas, Tumblers y Gorras",
    seoDescription:
      "Analizamos Cricut EasyPress 3, Autopress, Mug Press, HTVRONT Auto Heat Press 2, Loklik ImPress Auto y combos Vevor 5 en 1 para vinilo textil y sublimación.",
  },
  {
    id: "vinilo-textil-htv",
    name: "Vinilo Textil Termoadhesivo (HTV) y Efectos",
    shortName: "Vinilo Textil HTV",
    icon: "👕",
    badge: "Siser EasyWeed · Puff 3D · Glitter · HTVRONT PU · Cricut Iron-On",
    accent: "#1D7872",
    description:
      "Guías de rollos y hojas de vinilo textil de poliuretano, elástico deportivo, Puff 3D espumado, Flock terciopelo, Glitter, imprimible inkjet y tablas de temperatura y pelado.",
    seoTitle: "Vinilo Textil Termoadhesivo (HTV): Rollos, Marcas y Técnicas",
    seoDescription:
      "Descubre el mejor vinilo textil en Amazon: Siser EasyWeed, Glitter, Brick 600, Puffy 3D, HTVRONT PU, Cricut Smart Iron-On y comparativas frente a DTF.",
  },
  {
    id: "vinilo-adhesivo-rotulacion",
    name: "Vinilo Adhesivo Permanente, Removible y Stickers",
    shortName: "Vinilo Adhesivo",
    icon: "🏷️",
    badge: "Oracal 651 · Oracal 631 · TeckWrap Craft · Papel Imprimible · Transfer Tape",
    accent: "#2C6E7F",
    description:
      "Todo sobre vinilo adhesivo permanente de exterior para tazas, termos y rótulos, vinilo removible para paredes, vinilo imprimible impermeable para stickers y papeles transportadores.",
    seoTitle: "Vinilo Adhesivo Permanente, Removible, Imprimible y Transfer Tape",
    seoDescription:
      "Compara Oracal 651, Oracal 631, Cricut Smart Vinyl, TeckWrap Craft, vinilo imprimible waterproof para pegatinas y cintas transfer Oratape y HTVRONT.",
  },
  {
    id: "vinilo-coches-wrapping",
    name: "Vinilo Automotriz, Car Wrapping y PPF",
    shortName: "Car Wrapping & PPF",
    icon: "🚗",
    badge: "3M Serie 2080 · Avery SW900 · VViViD+ · Oracal 970RA · PPF · Knifeless",
    accent: "#3B4A59",
    description:
      "Vinilos fundidos (cast) con canales Air-Release, fibra de carbono 3D/5D, chrome delete, láminas protectoras PPF transparentes y cálculo exacto de bobinas de 152 cm por vehículo.",
    seoTitle: "Vinilo para Coches, Motos, Car Wrapping y Película PPF",
    seoDescription:
      "Compara 3M Serie 2080, Avery Dennison SW900, VViViD+, Oracal 970RA, KPMF, cinta 3M Knifeless y calcula cuántos metros lleva tu coche o moto.",
  },
  {
    id: "vinilo-muebles-paredes-cristales",
    name: "Vinilo para Muebles, Cocinas, Paredes y Ventanas",
    shortName: "Muebles y Ventanas",
    icon: "🏡",
    badge: "d-c-fix · Livelynine · Rabbitgoo · Coavas · Encimeras · Mamparas",
    accent: "#8A5A3B",
    description:
      "Reforma sin obras con vinilos gruesos impermeables para muebles y encimeras de cocina, papel pintado autoadhesivo para paredes y láminas estáticas de privacidad y control solar para ventanas.",
    seoTitle: "Vinilo para Forrar Muebles, Encimeras de Cocina, Paredes y Ventanas",
    seoDescription:
      "Analizamos d-c-fix, Livelynine, Lypumso, Rabbitgoo, Coavas y losetas vinílicas adhesivas junto a guías paso a paso y cálculo de metros sin empalmes.",
  },
  {
    id: "herramientas-cuchillas-accesorios",
    name: "Herramientas de Pelado, Cuchillas, Tapetes y Calor",
    shortName: "Herramientas y Tapetes",
    icon: "🛠️",
    badge: "Cricut BrightPad · Tapetes Nicapa · Cuchillas · Steinel/Bosch · 3M Fieltro",
    accent: "#9E4F2F",
    description:
      "Kits de depilado, mesas de luz LED, tapetes de agarre StandardGrip/LightGrip/StrongGrip, cuchillas de corte profundo, pistolas decapadoras digitales, termómetros láser y espátulas de fieltro.",
    seoTitle: "Herramientas para Vinilo: Pelado, Cuchillas, Tapetes y Pistolas de Calor",
    seoDescription:
      "Compara Cricut BrightPad Go, tapetes Nicapa y Cricut, pistolas de calor Steinel/Bosch/Wagner, termómetros IR Etekcity y kits de espátulas 3M y VViViD.",
  },
  {
    id: "insumos-preparacion-emprendimiento",
    name: "Cálculo de Metraje, Preparación e Insumos de Taller",
    shortName: "Metraje y Taller",
    icon: "📐",
    badge: "Cálculo Metros · Reglas Centrado · IPA 99.9% · Blanks · Rentabilidad",
    accent: "#5C4738",
    description:
      "Guías maestras para calcular metros exactos y optimizar el nesting en bobina, preparar superficies con alcohol isopropílico IPA, centrar camisetas, elegir blanks y fijar precios rentables.",
    seoTitle: "Cálculo de Metros de Vinilo, Preparación de Superficies y Blanks de Taller",
    seoDescription:
      "Aprende a calcular cuánto vinilo necesitas sin desperdicio, preparar superficies con IPA 99.9%, usar reglas de centrado textil y elegir blanks y kits de inicio.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
