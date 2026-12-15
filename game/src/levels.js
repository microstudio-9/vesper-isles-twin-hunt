// The eight hunts of the Vesper Isles. Four painted twin islands, each
// visited twice: once in its own light, once at dusk when the mischief
// sprites swap more details between the twins. Every difference carries
// the name the game speaks when a player finds it, its centre as a
// fraction of the panel, and the radius that counts as a find.

export const WORLDS = [
  { id: "harbor", name: "Vesper Harbor", motto: "Dawn gulls and ginger cats" },
  { id: "market", name: "Lantern Market", motto: "A lane of paper moons" },
  { id: "conservatory", name: "The Glass Conservatory", motto: "Butterflies under teal glass" },
  { id: "observatory", name: "Starfall Observatory", motto: "Snow, stars and a cable car" },
];

const diff = (id, x, y, r, label) => ({ id, x, y, r, label });

export const LEVELS = [
  {
    id: "harbor-dawn", world: 0, title: "Vesper Harbor",
    subtitle: "Dawn at the twin piers", seconds: 120, dusk: false,
    story: "The sprites swapped five details before the fishing boats woke.",
    differences: [
      diff("lighthouse-lamp", 0.088, 0.120, 0.049, "The lighthouse lamp went dark"),
      diff("extra-gull", 0.620, 0.100, 0.052, "A gull that was never there"),
      diff("blue-awning", 0.712, 0.425, 0.073, "A blue awning blushed red"),
      diff("cat-coat", 0.900, 0.840, 0.048, "The pier cat lost its ginger coat"),
      diff("harbor-lantern", 0.558, 0.462, 0.044, "A lantern lit itself"),
    ],
  },
  {
    id: "market-night", world: 1, title: "Lantern Market",
    subtitle: "The night lane of paper moons", seconds: 135, dusk: false,
    story: "Six swaps hide between the stalls and the strings of light.",
    differences: [
      diff("dark-lantern", 0.375, 0.132, 0.046, "One lantern refused to glow"),
      diff("roof-cat", 0.925, 0.260, 0.046, "The roof cat turned ginger"),
      diff("left-awning", 0.048, 0.428, 0.080, "The striped awning changed sides"),
      diff("basket-blooms", 0.376, 0.642, 0.058, "The bicycle blooms faded"),
      diff("sky-sparkle", 0.500, 0.330, 0.048, "A star fell into the lane"),
      diff("blue-vases", 0.252, 0.858, 0.056, "Blue vases blushed crimson"),
    ],
  },
  {
    id: "conservatory", world: 2, title: "The Glass Conservatory",
    subtitle: "Butterflies under a teal dome", seconds: 150, dusk: false,
    story: "Seven swaps drift through the leaves and lantern light.",
    differences: [
      diff("blue-butterfly", 0.656, 0.612, 0.050, "A blue butterfly turned ember"),
      diff("hanging-lantern", 0.760, 0.162, 0.046, "A hanging lantern went out"),
      diff("owl-eyes", 0.465, 0.812, 0.038, "The stone owl woke up"),
      diff("pink-blooms", 0.034, 0.682, 0.060, "Pink blooms lost their colour"),
      diff("new-butterfly", 0.500, 0.300, 0.050, "A butterfly arrived from nowhere"),
      diff("monstera-leaf", 0.282, 0.612, 0.073, "A monstera leaf caught autumn"),
      diff("stair-lantern", 0.902, 0.428, 0.044, "The stair lantern went dark"),
    ],
  },
  {
    id: "observatory", world: 3, title: "Starfall Observatory",
    subtitle: "Snow, stars and a cable car", seconds: 165, dusk: false,
    story: "Eight swaps are frozen into the village snow.",
    differences: [
      diff("crescent-moon", 0.535, 0.085, 0.048, "The crescent moon hid"),
      diff("balloon-stripes", 0.246, 0.282, 0.063, "The balloon changed its stripes"),
      diff("cable-car", 0.336, 0.562, 0.052, "The red cable car turned teal"),
      diff("bright-star", 0.420, 0.150, 0.046, "A new star over the isles"),
      diff("path-lantern", 0.076, 0.882, 0.044, "A path lantern went out"),
      diff("dome-copper", 0.746, 0.222, 0.070, "The observatory dome turned copper"),
      diff("frozen-pond", 0.500, 0.902, 0.093, "The frozen pond turned violet"),
      diff("pine-star", 0.962, 0.548, 0.046, "A star nested in the pine"),
    ],
  },
  {
    id: "harbor-dusk", world: 0, title: "Vesper Harbor at Dusk",
    subtitle: "The sprites came back bolder", seconds: 150, dusk: true,
    story: "Seven bolder swaps under the dusk lanterns.",
    differences: [
      diff("clock-face", 0.775, 0.168, 0.044, "The clock face turned teal"),
      diff("orange-crates", 0.848, 0.548, 0.063, "Oranges ripened into limes"),
      diff("sail-cloth", 0.562, 0.715, 0.052, "A white sail turned amber"),
      diff("teal-roof", 0.914, 0.338, 0.058, "A teal roof went violet"),
      diff("mast-flag", 0.310, 0.512, 0.048, "A teal flag joined the mast"),
      diff("extra-gull", 0.620, 0.100, 0.052, "A gull that was never there"),
      diff("cat-coat", 0.900, 0.840, 0.048, "The pier cat lost its ginger coat"),
    ],
  },
  {
    id: "market-dusk", world: 1, title: "Lantern Market, Deep Night",
    subtitle: "Every stall hides a swap", seconds: 165, dusk: true,
    story: "Eight swaps in the deepest part of the night.",
    differences: [
      diff("lit-window", 0.930, 0.158, 0.052, "A window went to sleep"),
      diff("chili-strings", 0.844, 0.618, 0.052, "Red chillies turned green"),
      diff("fruit-stall", 0.040, 0.655, 0.063, "Oranges became plums"),
      diff("teal-roof", 0.718, 0.118, 0.078, "The teal roof went plum"),
      diff("dark-lantern", 0.375, 0.132, 0.046, "One lantern refused to glow"),
      diff("roof-cat", 0.925, 0.260, 0.046, "The roof cat turned ginger"),
      diff("left-awning", 0.048, 0.428, 0.080, "The striped awning changed sides"),
      diff("sky-sparkle", 0.500, 0.330, 0.048, "A star fell into the lane"),
    ],
  },
  {
    id: "conservatory-dusk", world: 2, title: "The Conservatory at Dusk",
    subtitle: "Lantern-light and loose butterflies", seconds: 180, dusk: true,
    story: "Nine swaps as the glass dome cools to violet.",
    differences: [
      diff("watering-can", 0.188, 0.912, 0.063, "A watering can turned copper"),
      diff("fountain-pool", 0.500, 0.800, 0.088, "The fountain pool turned violet"),
      diff("orange-butterfly", 0.186, 0.528, 0.048, "An orange butterfly turned blue"),
      diff("blue-butterfly", 0.656, 0.612, 0.050, "A blue butterfly turned ember"),
      diff("owl-eyes", 0.465, 0.812, 0.038, "The stone owl woke up"),
      diff("hanging-lantern", 0.760, 0.162, 0.046, "A hanging lantern went out"),
      diff("pink-blooms", 0.034, 0.682, 0.060, "Pink blooms lost their colour"),
      diff("new-butterfly", 0.500, 0.300, 0.050, "A butterfly arrived from nowhere"),
      diff("monstera-leaf", 0.282, 0.612, 0.073, "A monstera leaf caught autumn"),
    ],
  },
  {
    id: "observatory-dusk", world: 3, title: "Starfall, Last Light",
    subtitle: "The final ten swaps", seconds: 195, dusk: true,
    story: "Ten swaps between you and the sprites' respect.",
    differences: [
      diff("cabin-window", 0.792, 0.852, 0.048, "A cabin window went dark"),
      diff("door-wreath", 0.790, 0.812, 0.044, "The door wreath turned blue"),
      diff("crescent-moon", 0.535, 0.085, 0.048, "The crescent moon hid"),
      diff("balloon-stripes", 0.246, 0.282, 0.063, "The balloon changed its stripes"),
      diff("cable-car", 0.336, 0.562, 0.052, "The red cable car turned teal"),
      diff("bright-star", 0.420, 0.150, 0.046, "A new star over the isles"),
      diff("dome-copper", 0.746, 0.222, 0.070, "The observatory dome turned copper"),
      diff("frozen-pond", 0.500, 0.902, 0.093, "The frozen pond turned violet"),
      diff("path-lantern", 0.076, 0.882, 0.044, "A path lantern went out"),
      diff("pine-star", 0.962, 0.548, 0.046, "A star nested in the pine"),
    ],
  },
];

export const panelAsset = (level, side) => `assets/${level.id}-${side}.webp`;
