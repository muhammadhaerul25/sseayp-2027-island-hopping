export type DishId = 'coto' | 'sarabba' | 'kacang' | 'macoa';
export type StageId = 1 | 2 | 3;

export interface IngredientDef {
  id: string;
  name: string;
  role: string;
  ok: boolean;
  texKey: string;
  imgPath?: string;
}

export interface CookingPhaseDef {
  mode: 'pound' | 'stir' | 'finish';
  vessel: 'cobek' | 'mortar' | 'bowl' | 'wok' | 'pot' | 'plate' | 'mug' | 'pack' | 'mold';
  tool: 'pestle' | 'spoon' | 'spatula' | 'whisk' | 'strainer' | 'ladle';
  title: string;
  instruction: string;
  flames?: boolean;
  targetHeat?: number; // 0..100 scale
  heatTolerance?: number;
  targetLabel?: string;
  heatGuide?: string;
  midHeat?: number; // Stage-2 temperature shift at 50% progress
  midLabel?: string;
  midGuide?: string;
  garnishes?: Array<{ id: string; label: string; color: number }>;
  fillColor: number;
  particleColors: number[];
  callouts: string[];
  doneTitle: string;
  doneSub: string;
}

export interface DishCallout {
  id: string;
  label: string;
  desc: string;
  dot: { x: number; y: number }; // % inside dish image box (0..100)
  pill: { x: number; y: number; align: 'left' | 'right' }; // % inside showcase box
}

export interface DishConfig {
  id: DishId;
  category: string;
  name: string;
  taste: string;
  motionType: 'steam' | 'crunch' | 'shimmer';
  rewardName: string;
  origin: string;
  pinLabel: string;
  dot: { x: number; y: number }; // normalized 0..1 inside map box
  labelOffset: { dx: number; dy: number };
  colorHex: string;
  colorNum: number;
  badgeClass: 'b-terra' | 'b-gold' | 'b-green';
  iconKey: string;
  iconPath: string;
  story: string;
  themeLink: string;
  allergen: string;
  hasWarningAllergen: boolean;
  exchangeQ: string;
  callouts: DishCallout[];
  ingredients: IngredientDef[];
  stepsLabel: [string, string, string, string];
  step2: CookingPhaseDef;
  step3: CookingPhaseDef;
  step4: CookingPhaseDef;
}

export const DISHES: Record<DishId, DishConfig> = {
  coto: {
    id: 'coto',
    category: 'Main Dish',
    name: 'Coto Makassar',
    taste: 'Savory • Nutty • Hearty',
    motionType: 'steam',
    rewardName: 'Coto Makassar (Small-Batch Craft Pack)',
    origin: 'Makassar, South Sulawesi',
    pinLabel: '🥣 Coto Makassar',
    dot: { x: 0.25, y: 0.83 },
    labelOffset: { dx: 120, dy: -22 },
    colorHex: '#B8522E',
    colorNum: 0xb8522e,
    badgeClass: 'b-terra',
    iconKey: 'dish-coto',
    iconPath: 'assets/coto-makassar.png',
    story:
      'Rich beef broth built on Indonesia’s White Spice Paste and thickened with roasted peanuts—crafted in small batches by Makassar makers.',
    themeLink:
      'Zero-Waste & Food Security: Uses nose-to-tail beef cuts paired with Burasa & Ketupat wrapped in biodegradable banana or coconut leaves.',
    allergen: 'Allergen Alert: Contains Peanuts (Coconut if paired with Burasa) • Halal (Beef)',
    hasWarningAllergen: true,
    exchangeQ:
      '“Does your home country have a rich soup thickened with nuts or seeds, or rice wrapped in leaves?”',
    callouts: [
      {
        id: 'shallots',
        label: 'Fried Shallots & Scallion',
        desc: 'Crispy golden shallots and fresh green scallions add bright crunch and aroma over the hot broth.',
        dot: { x: 50, y: 25 },
        pill: { x: 4, y: 15, align: 'left' }
      },
      {
        id: 'lime',
        label: 'Fresh Lime Wedge',
        desc: 'A quick squeeze of citrusy lime lifts the deep savory beef & roasted peanut richness.',
        dot: { x: 61, y: 21 },
        pill: { x: 96, y: 16, align: 'right' }
      },
      {
        id: 'broth',
        label: 'Nutty Peanut Beef Broth',
        desc: 'Simmered with candlenut, lemongrass, and roasted peanuts for natural creamy body—zero dairy!',
        dot: { x: 41, y: 45 },
        pill: { x: 3, y: 48, align: 'left' }
      },
      {
        id: 'burasa',
        label: 'Burasa (Banana Leaf)',
        desc: 'Soft coconut-milk rice cakes wrapped in biodegradable banana leaves—zero plastic waste.',
        dot: { x: 18, y: 70 },
        pill: { x: 4, y: 84, align: 'left' }
      },
      {
        id: 'ketupat',
        label: 'Ketupat (Palm Leaf)',
        desc: 'Traditional woven coconut-leaf rice parcels dipped straight into hot Coto broth.',
        dot: { x: 84, y: 66 },
        pill: { x: 96, y: 84, align: 'right' }
      }
    ],
    ingredients: [
      { id: 'shallot', name: 'Shallots', role: 'Aromatic base', ok: true, texKey: 'ing-shallot', imgPath: 'assets/spices/shallot.png' },
      { id: 'garlic', name: 'Garlic', role: 'Savory umami', ok: true, texKey: 'ing-garlic', imgPath: 'assets/spices/garlic.png' },
      { id: 'candlenut', name: 'Candlenut', role: 'Creamy depth', ok: true, texKey: 'ing-candlenut', imgPath: 'assets/spices/candlenut.png' },
      { id: 'lemongrass', name: 'Lemongrass', role: 'Citrus aroma', ok: true, texKey: 'ing-lemongrass', imgPath: 'assets/spices/lemongrass.png' },
      { id: 'warmspices', name: 'Coriander & Cumin', role: 'Warm spice body', ok: true, texKey: 'ing-warmspices', imgPath: 'assets/spices/warmspices.png' },
      { id: 'peanuts', name: 'Roasted Peanuts', role: 'Thick nutty broth', ok: true, texKey: 'ing-peanuts', imgPath: 'assets/spices/peanuts.png' },
      { id: 'turmeric', name: 'Fresh Turmeric', role: 'Yellow paste root', ok: false, texKey: 'ing-turmeric', imgPath: 'assets/spices/turmeric.png' },
      { id: 'cacaobean', name: 'Cacao Beans', role: 'Dessert chocolate', ok: false, texKey: 'ing-cacaobean' },
      { id: 'flour', name: 'Crispy Flour', role: 'Frying batter', ok: false, texKey: 'ing-flour' }
    ],
    stepsLabel: ['Pick Spices', 'Rhythm Cobek', 'Simmer Wok', 'Precision Plate'],
    step2: {
      mode: 'pound',
      vessel: 'cobek',
      tool: 'pestle',
      title: 'Rhythm Pound in Stone Cobek',
      instruction: 'Tap or click right when the golden ring hits the green Sweet Spot!',
      fillColor: 0xc89248,
      particleColors: [0xe3b562, 0xb8522e, 0xf7d57a, 0x8c5b1a],
      callouts: ['PERFECT CRUSH!', 'AROMA UP!', 'SILKY PASTE!', 'BUMBU READY!'],
      doneTitle: 'Spices Ground Smooth!',
      doneSub: 'Fragrant Bumbu Putih paste is ready for the wok'
    },
    step3: {
      mode: 'stir',
      vessel: 'wok',
      tool: 'spatula',
      title: 'Sauté Paste → Simmer Broth',
      instruction: 'Sauté Bumbu Putih on MED heat first, then drop to LOW so peanut broth thickens cleanly!',
      flames: true,
      targetHeat: 54,
      heatTolerance: 16,
      targetLabel: 'Med Heat',
      heatGuide: 'Turn knob to MED (38–70°) to sauté shallots, garlic & candlenut without burning.',
      midHeat: 36,
      midLabel: 'Low Heat',
      midGuide: 'Drop flame to LOW (20–52°) so roasted peanut broth simmers velvety without scorching!',
      fillColor: 0x9c5c2b,
      particleColors: [0xffe07d, 0xd98e04, 0xfffdf7],
      callouts: ['FRAGRANT!', 'TOASTING!', 'SWEET SPOT!', 'RICH BROTH!'],
      doneTitle: 'Rich Broth Simmering!',
      doneSub: 'Roasted peanut & spice aroma unlocked'
    },
    step4: {
      mode: 'finish',
      vessel: 'plate',
      tool: 'ladle',
      title: 'Precision Broth Pour & Plating',
      instruction: 'Hold ladle to pour hot Coto into the Gold Zone, then add the 3 traditional garnishes!',
      garnishes: [
        { id: 'shallots', label: 'Fried Shallots', color: 0xd98e04 },
        { id: 'lime', label: 'Fresh Lime', color: 0x62a844 },
        { id: 'burasa', label: 'Burasa Leaf', color: 0x277a5e }
      ],
      fillColor: 0x9c5c2b,
      particleColors: [0x277a5e, 0xd98e04, 0xf7c957],
      callouts: ['POURING...', 'BURASA NESTLED!', 'PLATED!'],
      doneTitle: 'Plated with Burasa!',
      doneSub: 'Zero-waste banana & coconut leaf serving ready'
    }
  },

  sarabba: {
    id: 'sarabba',
    category: 'Traditional Drink',
    name: 'Sarabba',
    taste: 'Warm • Spiced • Caramel',
    motionType: 'steam',
    rewardName: 'Sarabba (Warm Spiced Ginger Sachet)',
    origin: 'Gowa–Makassar, South Sulawesi',
    pinLabel: '☕ Sarabba',
    dot: { x: 0.30, y: 0.87 },
    labelOffset: { dx: 120, dy: 24 },
    colorHex: '#D98E04',
    colorNum: 0xd98e04,
    badgeClass: 'b-gold',
    iconKey: 'dish-sarabba',
    iconPath: 'assets/sarabba-instant.png',
    story:
      'Originated in the 17th-century Gowa–Tallo Sultanate, Sarabba brews bruised fresh ginger, palm sugar, and coastal spices.',
    themeLink:
      'Local Wellness & Food Diversity: Connects to Indonesia’s Jamu heritage using coastal spices and palm sugar.',
    allergen: 'Nut-Free • Halal (Check coconut/creamer sachet label)',
    hasWarningAllergen: false,
    exchangeQ:
      '“What traditional warm ginger or spiced evening drink is popular in your country?”',
    callouts: [
      {
        id: 'brew',
        label: 'Spiced Coconut Brew',
        desc: 'Silky coconut milk mellows the fiery ginger kick into a soothing evening drink.',
        dot: { x: 47, y: 31 },
        pill: { x: 4, y: 18, align: 'left' }
      },
      {
        id: 'cinnamon',
        label: 'Cinnamon & Lemongrass',
        desc: 'Steeped whole in the mug for citrusy brightness and cozy spice warmth.',
        dot: { x: 68, y: 18 },
        pill: { x: 96, y: 18, align: 'right' }
      },
      {
        id: 'ginger',
        label: 'Fresh Bruised Ginger',
        desc: 'Crushed fresh ginger releases warming gingerols—cherished in Makassar night stalls.',
        dot: { x: 18, y: 74 },
        pill: { x: 4, y: 84, align: 'left' }
      },
      {
        id: 'gulaaren',
        label: 'Gula Aren (Palm Sugar)',
        desc: 'Unrefined local palm sugar cubes melt into deep caramel notes instead of white sugar.',
        dot: { x: 78, y: 80 },
        pill: { x: 96, y: 84, align: 'right' }
      }
    ],
    ingredients: [
      { id: 'ginger', name: 'Fresh Ginger', role: 'Warming zing', ok: true, texKey: 'ing-ginger' },
      { id: 'palmsugar', name: 'Gula Aren', role: 'Caramel depth', ok: true, texKey: 'ing-palmsugar' },
      { id: 'lemongrass', name: 'Lemongrass', role: 'Herbal lift', ok: true, texKey: 'ing-lemongrass', imgPath: 'assets/spices/lemongrass.png' },
      { id: 'warmspices', name: 'Pepper & Cinnamon', role: 'Cozy warmth', ok: true, texKey: 'ing-warmspices', imgPath: 'assets/spices/warmspices.png' },
      { id: 'coconutmilk', name: 'Coconut Milk', role: 'Silky finish', ok: true, texKey: 'ing-coconutmilk' },
      { id: 'garlic', name: 'Garlic', role: 'Savory bulb', ok: false, texKey: 'ing-garlic', imgPath: 'assets/spices/garlic.png' },
      { id: 'peanuts', name: 'Roasted Peanuts', role: 'Soup nut', ok: false, texKey: 'ing-peanuts', imgPath: 'assets/spices/peanuts.png' },
      { id: 'cacaobean', name: 'Cacao Beans', role: 'Dessert bean', ok: false, texKey: 'ing-cacaobean' },
      { id: 'chili', name: 'Red Chili', role: 'Spicy snack heat', ok: false, texKey: 'ing-chili' }
    ],
    stepsLabel: ['Pick Herbs', 'Bruise Ginger', 'Brew & Melt', 'Silky Pour'],
    step2: {
      mode: 'pound',
      vessel: 'mortar',
      tool: 'pestle',
      title: 'Rhythm Bruise Ginger & Lemongrass',
      instruction: 'Tap when the timing ring hits green to bruise ginger & lemongrass without shredding them!',
      fillColor: 0xe5b94c,
      particleColors: [0xf7d57a, 0xd49b4b, 0x277a5e],
      callouts: ['BRUISE!', 'GINGER ZING!', 'JUICY!', 'AROMATIC!'],
      doneTitle: 'Ginger & Herbs Bruised!',
      doneSub: 'Warming gingerols & lemongrass oils released'
    },
    step3: {
      mode: 'stir',
      vessel: 'pot',
      tool: 'spoon',
      title: 'Boil Ginger → Melt Gula Aren',
      instruction: 'Boil ginger & spices on HIGH first, then lower heat to LOW so Gula Aren & santan stay silky!',
      flames: true,
      targetHeat: 76,
      heatTolerance: 16,
      targetLabel: 'High Heat',
      heatGuide: 'Set HIGH heat (60–92°) to extract spicy ginger, pepper & cinnamon into water.',
      midHeat: 34,
      midLabel: 'Low Heat',
      midGuide: 'Drop flame to LOW (18–50°) so Gula Aren melts smooth & coconut never splits (pecah santan)!',
      fillColor: 0x8c4b22,
      particleColors: [0xd98e04, 0xf7c957, 0x6e3b1a],
      callouts: ['BOILING!', 'SPICE INFUSE!', 'CARAMEL MELT!', 'BREWED!'],
      doneTitle: 'Gula Aren Brew Ready!',
      doneSub: 'Palm sugar melted smoothly with cozy spices'
    },
    step4: {
      mode: 'finish',
      vessel: 'mug',
      tool: 'ladle',
      title: 'Coconut Pour & Warm Spice Finish',
      instruction: 'Hold to pour creamy coconut milk into the Gold Zone, then garnish the mug!',
      garnishes: [
        { id: 'cinnamon', label: 'Cinnamon', color: 0x8c4b22 },
        { id: 'lemongrass', label: 'Lemongrass', color: 0x6ba345 },
        { id: 'palmsugar', label: 'Gula Aren', color: 0xc26e1a }
      ],
      fillColor: 0xc47d3b,
      particleColors: [0xfffdf7, 0xf7c957, 0x175743],
      callouts: ['SILKY POUR!', 'COZY WARMTH!', 'SERVED!'],
      doneTitle: 'Creamy Sarabba Poured!',
      doneSub: 'Silky coconut milk swirled into your mug'
    }
  },

  kacang: {
    id: 'kacang',
    category: 'Crunchy Snack',
    name: 'Kacang Disko',
    taste: 'Crunchy • Garlic • Mild Chili',
    motionType: 'crunch',
    rewardName: 'Kacang Disko (Crispy Spiced Peanut Pack)',
    origin: 'Makassar, South Sulawesi',
    pinLabel: '🥜 Kacang Disko',
    dot: { x: 0.27, y: 0.77 },
    labelOffset: { dx: 118, dy: -66 },
    colorHex: '#175743',
    colorNum: 0x175743,
    badgeClass: 'b-terra',
    iconKey: 'dish-kacang',
    iconPath: 'assets/kacang-disko.png',
    story:
      'Born along Makassar’s Jalan Sulawesi since 1977, Kacang Disko coats whole peanuts in savory garlic-chili batter and fries them crisp.',
    themeLink:
      'Value-Added Local Crops: Turns local peanuts and spices into crisp community artisan snacks.',
    allergen: 'Allergen Alert: Contains Peanuts & Wheat/Gluten • Halal',
    hasWarningAllergen: true,
    exchangeQ:
      '“What crunchy spiced nut or bean snack do people share with friends in your country?”',
    callouts: [
      {
        id: 'garlicchips',
        label: 'Fried Garlic Slices',
        desc: 'Thin, crispy fried garlic chips tossed through the basket for savory aroma in every bite.',
        dot: { x: 48, y: 12 },
        pill: { x: 4, y: 16, align: 'left' }
      },
      {
        id: 'batter',
        label: 'Spiced Crispy Shell',
        desc: 'Crunchy seasoned flour crust toasted at high heat so the peanut stays light, never oily.',
        dot: { x: 54, y: 40 },
        pill: { x: 96, y: 18, align: 'right' }
      },
      {
        id: 'chili',
        label: 'Red Chili Kick',
        desc: 'Blended red chili adds a warm, gentle spice heat balanced with natural peanut sweetness.',
        dot: { x: 18, y: 88 },
        pill: { x: 4, y: 84, align: 'left' }
      },
      {
        id: 'peanuts',
        label: 'Whole Sulawesi Peanuts',
        desc: 'Plump local peanuts stay crunchy inside the golden shell—a favorite Makassar souvenir.',
        dot: { x: 82, y: 85 },
        pill: { x: 96, y: 84, align: 'right' }
      }
    ],
    ingredients: [
      { id: 'peanuts', name: 'Whole Peanuts', role: 'Crunchy core', ok: true, texKey: 'ing-peanuts', imgPath: 'assets/spices/peanuts.png' },
      { id: 'garlic', name: 'Garlic', role: 'Savory punch', ok: true, texKey: 'ing-garlic', imgPath: 'assets/spices/garlic.png' },
      { id: 'chili', name: 'Red Chili', role: 'Gentle heat', ok: true, texKey: 'ing-chili' },
      { id: 'flour', name: 'Crispy Flour', role: 'Crunchy shell', ok: true, texKey: 'ing-flour' },
      { id: 'shallot', name: 'Shallots', role: 'Sweet aroma', ok: true, texKey: 'ing-shallot', imgPath: 'assets/spices/shallot.png' },
      { id: 'cacaobean', name: 'Cacao Beans', role: 'Dessert bean', ok: false, texKey: 'ing-cacaobean' },
      { id: 'palmsugar', name: 'Gula Aren', role: 'Drink sugar', ok: false, texKey: 'ing-palmsugar' },
      { id: 'lemongrass', name: 'Lemongrass', role: 'Soup stalk', ok: false, texKey: 'ing-lemongrass', imgPath: 'assets/spices/lemongrass.png' },
      { id: 'coconutmilk', name: 'Coconut Milk', role: 'Liquid base', ok: false, texKey: 'ing-coconutmilk' }
    ],
    stepsLabel: ['Pick Pantry', 'Toss & Coat', 'Crisp High Fry', 'Shake Drain'],
    step2: {
      mode: 'stir',
      vessel: 'bowl',
      tool: 'spoon',
      title: 'Swirl-Coat Peanuts in Batter',
      instruction: 'Move pointer in wide circles around the bowl to coat every peanut evenly!',
      fillColor: 0xe8b872,
      particleColors: [0xfffdf7, 0xd9381e, 0xe5a224],
      callouts: ['TOSS!', 'GARLIC COAT!', 'SPICE DUST!', 'COATED!'],
      doneTitle: 'Peanuts Evenly Coated!',
      doneSub: 'Crispy garlic-chili batter hugs every peanut'
    },
    step3: {
      mode: 'stir',
      vessel: 'wok',
      tool: 'spatula',
      title: 'Crisp-Puff → Golden Core Fry!',
      instruction: 'Set spiced flour shell on HIGH first, then drop to MED-LOW so peanuts crunch without burning garlic!',
      flames: true,
      targetHeat: 74,
      heatTolerance: 16,
      targetLabel: 'High Heat',
      heatGuide: 'Start at HIGH heat (58–90°) so spiced batter puffs crisp & sheds excess oil immediately.',
      midHeat: 44,
      midLabel: 'Med Heat',
      midGuide: 'Lower flame to MED (28–60°) so peanut cores toast crunchy golden without scorching garlic!',
      fillColor: 0xd98e04,
      particleColors: [0xffe07d, 0xd98e04, 0xfffdf7],
      callouts: ['SETTING!', 'CRISPING!', 'GOLDEN!', 'MAX CRUNCH!'],
      doneTitle: 'Fried Golden & Crisp!',
      doneSub: 'Crunchy golden shell toasted without scorching'
    },
    step4: {
      mode: 'finish',
      vessel: 'pack',
      tool: 'strainer',
      title: 'Kinetic Left-Right Strainer Toss',
      instruction: 'Swipe back-and-forth LEFT ↔ RIGHT rapidly across the basket to shake off oil & crisp up!',
      fillColor: 0xe5a224,
      particleColors: [0xf7c957, 0x175743, 0xb8522e],
      callouts: ['TOSS LEFT!', 'TOSS RIGHT!', 'CRISPY SEAL!'],
      doneTitle: 'Oil Drained & Sealed!',
      doneSub: 'Light, crunchy Kacang Disko ready to pack'
    }
  },

  macoa: {
    id: 'macoa',
    category: 'Local Dessert',
    name: 'Coklat Macoa',
    taste: 'Velvety • Fruity Cacao',
    motionType: 'shimmer',
    rewardName: 'Coklat Macoa (Sulawesi Artisan Cacao Bar)',
    origin: 'Polewali Mandar, West Sulawesi',
    pinLabel: '🍫 Coklat Macoa',
    dot: { x: 0.22, y: 0.62 },
    labelOffset: { dx: 112, dy: -46 },
    colorHex: '#4B2E1E',
    colorNum: 0x4b2e1e,
    badgeClass: 'b-green',
    iconKey: 'dish-macoa',
    iconPath: 'assets/coklat-macoa.png',
    story:
      'Crafted in Polewali Mandar, West Sulawesi—turning single-origin Mandar cacao (“Macoa”) by local farming families into silky chocolate.',
    themeLink:
      'Farmer Empowerment: Keeping cacao value inside Sulawesi villages builds sustainable livelihoods.',
    allergen: 'Halal • Nut-Free Recipe (Check label for Milk/Dairy trace)',
    hasWarningAllergen: false,
    exchangeQ:
      '“Did you know Sulawesi grows most of Indonesia’s cacao? What local sweet treat is famous in your country?”',
    callouts: [
      {
        id: 'temperedbar',
        label: 'Mirror-Tempered Cacao',
        desc: 'Slow low-heat tempering aligns cocoa butter crystals for velvety melt and crisp snap.',
        dot: { x: 27, y: 46 },
        pill: { x: 4, y: 18, align: 'left' }
      },
      {
        id: 'craftwrap',
        label: 'Mandar Craft Foil Wrap',
        desc: 'Hand-packed in Wonomulyo so farmers earn value from finished chocolate, not raw beans alone.',
        dot: { x: 56, y: 19 },
        pill: { x: 96, y: 16, align: 'right' }
      },
      {
        id: 'cacaopod',
        label: 'Fresh Mandar Cacao Pod',
        desc: 'White tropical cacao pulp naturally ferments the seeds, unlocking bright fruity cacao notes.',
        dot: { x: 72, y: 58 },
        pill: { x: 96, y: 52, align: 'right' }
      },
      {
        id: 'beans',
        label: 'Single-Origin Beans',
        desc: 'Sulawesi produces most of Indonesia’s cacao—gently roasted to preserve natural aroma.',
        dot: { x: 84, y: 86 },
        pill: { x: 96, y: 88, align: 'right' }
      }
    ],
    ingredients: [
      { id: 'cacaobean', name: 'Sulawesi Cacao', role: 'Rich cocoa core', ok: true, texKey: 'ing-cacaobean' },
      { id: 'sugar', name: 'Cane Sugar', role: 'Balanced sweet', ok: true, texKey: 'ing-sugar' },
      { id: 'butter', name: 'Cacao Butter', role: 'Silky melt', ok: true, texKey: 'ing-butter' },
      { id: 'garlic', name: 'Garlic', role: 'Savory bulb', ok: false, texKey: 'ing-garlic', imgPath: 'assets/spices/garlic.png' },
      { id: 'chili', name: 'Red Chili', role: 'Snack spice', ok: false, texKey: 'ing-chili' },
      { id: 'lemongrass', name: 'Lemongrass', role: 'Herbal stalk', ok: false, texKey: 'ing-lemongrass', imgPath: 'assets/spices/lemongrass.png' },
      { id: 'peanuts', name: 'Roasted Peanuts', role: 'Soup nut', ok: false, texKey: 'ing-peanuts', imgPath: 'assets/spices/peanuts.png' },
      { id: 'flour', name: 'Crispy Flour', role: 'Frying batter', ok: false, texKey: 'ing-flour' },
      { id: 'candlenut', name: 'Candlenut', role: 'Curry thickener', ok: false, texKey: 'ing-candlenut', imgPath: 'assets/spices/candlenut.png' }
    ],
    stepsLabel: ['Pick Cacao', 'Roast Beans', 'Low Temper', 'Smooth Mold'],
    step2: {
      mode: 'stir',
      vessel: 'wok',
      tool: 'spatula',
      title: 'Dry Roast → Caramelize Beans',
      instruction: 'Warm raw Mandar beans on MED first, then boost to HIGH flame to unlock cacao aroma!',
      flames: true,
      targetHeat: 54,
      heatTolerance: 16,
      targetLabel: 'Med Heat',
      heatGuide: 'Start at MED heat (38–70°) to evenly dry moisture from fermented Mandar cacao beans.',
      midHeat: 76,
      midLabel: 'High Heat',
      midGuide: 'Boost to HIGH heat (60–92°) while stirring briskly for rich fruity roast aroma!',
      fillColor: 0x5c341e,
      particleColors: [0x7a3e1d, 0xd49b4b, 0x4b2e1e],
      callouts: ['DRYING!', 'CACAO AROMA!', 'CRACKLE!', 'RICH ROAST!'],
      doneTitle: 'Mandar Cacao Roasted!',
      doneSub: 'Fruity single-origin cacao notes unlocked'
    },
    step3: {
      mode: 'stir',
      vessel: 'bowl',
      tool: 'whisk',
      title: 'Gentle Melt → Cool Mirror Temper',
      instruction: 'Melt smooth in a bain-marie at MED-LOW first, then cool to LOW while whisking!',
      flames: true,
      targetHeat: 48,
      heatTolerance: 16,
      targetLabel: 'Med Heat',
      heatGuide: 'Melt cacao, cocoa butter & sugar smoothly at gentle MED (32–64° ~48°C).',
      midHeat: 28,
      midLabel: 'Low Heat',
      midGuide: 'Drop flame to LOW (14–44° ~28°C) & whisk to align Beta-V crystals for crisp snap!',
      fillColor: 0x4b2e1e,
      particleColors: [0xffe07d, 0x6d452f, 0xd98e04],
      callouts: ['MELTING!', 'SILKY WHISK!', 'TEMPERING!', 'VELVET GLOSS!'],
      doneTitle: 'Velvety Mirror Temper!',
      doneSub: 'Cocoa butter crystals aligned for crisp snap'
    },
    step4: {
      mode: 'finish',
      vessel: 'mold',
      tool: 'spoon',
      title: 'Pour Mold Slots & Chill Gloss',
      instruction: 'Click/swipe all 6 empty mold slots, then sweep Left ↔ Right to polish & chill the bar!',
      fillColor: 0x4b2e1e,
      particleColors: [0xd98e04, 0xfffdf7, 0x175743],
      callouts: ['POURING!', 'DROPPING!', 'MIRROR GLOSS!'],
      doneTitle: 'Artisan Bar Molded!',
      doneSub: 'All 6 glossy Coklat Macoa squares poured, leveled & chilled'
    }
  }
};

export interface ScoreBreakdown {
  dishId: DishId;
  totalScore: number; // 0..100
  stars: 1 | 2 | 3;
  rank: 'S' | 'A' | 'B';
  mistakes: number;
  perfectHits: number;
  heatAccuracyPct: number;
}
