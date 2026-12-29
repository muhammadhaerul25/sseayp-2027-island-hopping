import { IslandConfig } from './types';

export const KALIMANTAN_ISLAND: IslandConfig = {
  id: 'kalimantan',
  name: 'Kalimantan',
  shortName: 'Kalimantan',
  regionTag: 'East, South & Central Kalimantan',
  status: 'live',
  tagline: 'Amplang, Mantau Kepiting & Teh Bajakah',
  archipelagoPos: { x: 0.422, y: 0.365 },
  accentHex: '#176B52',
  mapKey: 'map-kalimantan',
  mapPath: 'assets/kalimantan/kalimantan-map-clean.png',
  avatarBasePath: 'assets/kalimantan/avatars',
  avatarKeyPrefix: 'kalimantan',
  hostName: 'Avillia',
  hostOrigin: 'Central Kalimantan',
  drawSulawesiProvinces: false,
  defaultDishId: 'amplang',
  heritage: {
    wastraName: 'Batik Dayak Kutai',
    wastraOrigin: 'East Kalimantan',
    ribbonPath: 'assets/kalimantan/heritage/wastra-ribbon.png',
    watermarkPath: 'assets/kalimantan/heritage/wastra-watermark.png',
    wastraFact:
      'Intricate Dayak-Kutai batik motifs inspired by Borneo’s sacred rivers, hornbills, and forest flora—honoring harmony between riverside communities and ancient rainforests.',
    hotspots: [
      {
        id: 'anggrek-hitam',
        kind: 'flora',
        name: 'Anggrek Hitam',
        latinName: 'Coelogyne pandurata',
        region: 'Kersik Luway, East Kalimantan',
        imagePath: 'assets/kalimantan/heritage/flora-anggrek-hitam.png',
        texKey: 'bio-kalimantan-anggrek',
        mapPos: { x: 0.58, y: 0.56 },
        fact: 'East Kalimantan’s rare Black Orchid—prized for its luminous emerald petals and dramatic dark-velvet lip, thriving in the same lush Borneo forests that shelter wild Akar Bajakah.'
      },
      {
        id: 'enggang-badak',
        kind: 'fauna',
        name: 'Enggang Badak',
        latinName: 'Buceros rhinoceros',
        region: 'Kalimantan Rainforests',
        imagePath: 'assets/kalimantan/heritage/fauna-enggang.png',
        texKey: 'bio-kalimantan-enggang',
        mapPos: { x: 0.25, y: 0.68 },
        fact: 'Borneo’s majestic Rhinoceros Hornbill, revered in Dayak heritage as a sacred symbol of unity, leadership, and guardian of the rainforest canopy.'
      }
    ]
  },
  playlist: [
    {
      id: 'ampar-ampar-pisang',
      title: 'Ampar-Ampar Pisang',
      origin: 'Banjar • South Kalimantan',
      instruments: 'Dayak Sape, Panting & Gendang',
      src: '',
      motif: [392, 440, 494, 440, 392, 330, 392, 440, 523, 494, 440, 392, 440, 392, 330, 294],
      tempoMs: 365
    },
    {
      id: 'indung-indung',
      title: 'Indung-Indung',
      origin: 'Kutai • East Kalimantan',
      instruments: 'Sape Lute & Kutai Flute',
      src: '',
      motif: [330, 392, 440, 494, 523, 494, 440, 392, 440, 523, 587, 523, 494, 440, 392, 330],
      tempoMs: 430
    },
    {
      id: 'cik-cik-periuk',
      title: 'Cik-Cik Periuk',
      origin: 'Sambas • West Kalimantan',
      instruments: 'Sape, Suling & Rebana',
      src: '',
      motif: [440, 494, 523, 587, 523, 494, 440, 392, 330, 392, 440, 494, 440, 392, 330, 392],
      tempoMs: 380
    },
    {
      id: 'paris-barantai',
      title: 'Paris Barantai',
      origin: 'Kotabaru • South Kalimantan',
      instruments: 'Panting Lute & River Flute',
      src: '',
      motif: [294, 330, 392, 440, 523, 440, 392, 330, 392, 440, 494, 523, 494, 440, 392, 330],
      tempoMs: 460
    }
  ],
  dishes: {
    amplang: {
      id: 'amplang',
      category: 'Crunchy Snack',
      name: 'Amplang',
      taste: 'Puffy • Savory Crab & Fish • Crisp',
      motionType: 'crunch',
      rewardName: 'Amplang Balikpapan (Rasa Kepiting — UMKM Craft Pack)',
      origin: 'Balikpapan & Samarinda, East Kalimantan',
      pinLabel: '🦀 Amplang',
      dot: { x: 0.74, y: 0.56 },
      labelOffset: { dx: 76, dy: -34 },
      colorHex: '#C87D20',
      colorNum: 0xc87d20,
      badgeClass: 'b-gold',
      iconKey: 'dish-amplang',
      iconPath: 'assets/kalimantan/amplang.png',
      realPhotoPath: 'assets/kalimantan/real/amplang.jpg',
      wholeKernelFry: true,
      story:
        'East Kalimantan’s most iconic riverside & coastal cracker from Samarinda and Balikpapan: minced Spanish mackerel (tenggiri) and savory Kalimantan crab are kneaded with tapioca starch and garlic, then gently slow-puffed into airy golden nuggets.',
      themeLink:
        'Coastal Blue Economy & Local UMKM: Supports women-led Balikpapan & Samarinda seafood artisans transforming sustainable Makassar Strait catches into long-lasting shelf-stable snacks.',
      allergen: 'Allergen Alert: Contains Shellfish (Crab), Fish (Mackerel/Tenggiri) & Egg • Halal • Wheat-Free (Tapioca)',
      hasWarningAllergen: true,
      allergenShort: 'Amplang: Shellfish (Crab), Fish & Egg • Wheat-Free • Halal',
      exchangeQ:
        '“Amplang puffs into pillowy golden crunch by starting in gentle warm oil before crisping up! What iconic seafood cracker or savory coastal snack is famous in your home country?”',
      callouts: [
        {
          id: 'puffs',
          label: 'Airy Puffed Golden Nuggets',
          desc: 'Slow-expanded in warm oil so every tapioca-seafood piece blooms hollow, light, and shatteringly crisp.',
          dot: { x: 48, y: 40 },
          pill: { x: 4, y: 18, align: 'left' }
        },
        {
          id: 'crab',
          label: 'Balikpapan Rasa Kepiting',
          desc: 'Sweet Kalimantan mangrove crab (kepiting) adds rich coastal umami alongside classic ikan tenggiri.',
          dot: { x: 81, y: 69 },
          pill: { x: 96, y: 18, align: 'right' }
        },
        {
          id: 'garlic',
          label: 'Garlic & Tapioca Craft',
          desc: 'Fresh crushed garlic and naturally gluten-free cassava starch keep the crunch clean and deeply fragrant.',
          dot: { x: 24, y: 78 },
          pill: { x: 4, y: 84, align: 'left' }
        },
        {
          id: 'sambal',
          label: 'Chili Sambal Pairing',
          desc: 'Enjoyed straight from the pack or dipped into zesty Kalimantan red chili sambal during tea gatherings.',
          dot: { x: 68, y: 78 },
          pill: { x: 96, y: 84, align: 'right' }
        }
      ],
      ingredients: [
        { id: 'crab', name: 'Kalimantan Crab', role: 'Savory crab umami', ok: true, texKey: 'ing-crab', imgPath: 'assets/shared/spices/crab.png' },
        { id: 'fishbone', name: 'Tenggiri Fish Paste', role: 'Classic amplang base', ok: true, texKey: 'ing-fishbone', imgPath: 'assets/shared/spices/fishbone.png' },
        { id: 'flour', name: 'Tapioca Starch', role: 'Airy puffed crunch', ok: true, texKey: 'ing-flour', imgPath: 'assets/shared/spices/flour.png' },
        { id: 'garlic', name: 'Garlic & Shallots', role: 'Fragrant coastal aroma', ok: true, texKey: 'ing-garlic', imgPath: 'assets/shared/spices/garlic.png' },
        { id: 'eggwater', name: 'Egg & Salt Binder', role: 'Light elastic dough', ok: true, texKey: 'ing-eggwater', imgPath: 'assets/shared/spices/eggwater.png' },
        { id: 'bajakah', name: 'Akar Bajakah Wood', role: 'Rainforest tea root', ok: false, texKey: 'ing-bajakah', imgPath: 'assets/shared/spices/bajakah.png' },
        { id: 'mantau', name: 'Balikpapan Mantau', role: 'Oven-toasted bun', ok: false, texKey: 'ing-mantau', imgPath: 'assets/shared/spices/mantau.png' },
        { id: 'palmsugar', name: 'Borneo Forest Honey', role: 'Sweet herbal tea', ok: false, texKey: 'ing-honey', imgPath: 'assets/shared/spices/honey.png' },
        { id: 'lemongrass', name: 'Lemongrass Stalk', role: 'Herbal tea aroma', ok: false, texKey: 'ing-lemongrass', imgPath: 'assets/shared/spices/lemongrass.png' }
      ],
      stepsLabel: ['Pick Seafood', 'Knead Dough', 'Slow-Puff Fry', 'Drain & Pack'],
      step2: {
        mode: 'stir',
        vessel: 'bowl',
        tool: 'spoon',
        title: 'Swirl-Knead Crab & Tenggiri Dough',
        instruction: 'Move pointer in wide circles around the bowl to knead crab meat, tenggiri, garlic & tapioca smooth!',
        fillColor: 0xf1ddb8,
        particleColors: [0xfffdf7, 0xe8b96a, 0xd84c2a],
        callouts: ['KNEAD!', 'CRAB UMAMI!', 'SMOOTH DOUGH!', 'ADONAN KALIS!'],
        doneTitle: 'Amplang Dough Rolled & Cut!',
        doneSub: 'Elastic crab-tenggiri dough snipped into plump nuggets'
      },
      step3: {
        mode: 'stir',
        vessel: 'wok',
        tool: 'spatula',
        title: 'Warm Bloom → Golden Crisp Puff',
        instruction: 'Start on LOW-MED heat first so raw amplang blooms gently inside-out, then raise to MED-HIGH to crisp golden!',
        flames: true,
        targetHeat: 44,
        heatTolerance: 16,
        targetLabel: 'Low-Med',
        heatGuide: 'Begin at LOW-MED heat (28–60°) so raw amplang pieces expand & puff evenly without cracking open.',
        midHeat: 72,
        midLabel: 'Med-High',
        midGuide: 'Raise flame to MED-HIGH (56–88°) to seal the airy shell golden-ivory and shatteringly crisp!',
        fillColor: 0xe6ad38,
        particleColors: [0xfff2c2, 0xe5a224, 0xfffdf7],
        callouts: ['BLOOMING!', 'PUFFING BIG!', 'CRAB AROMA!', 'GOLDEN CRISP!'],
        doneTitle: 'Amplang Puffed Golden & Airy!',
        doneSub: 'Crisp Balikpapan Rasa Kepiting nuggets bloomed evenly'
      },
      step4: {
        mode: 'finish',
        vessel: 'pack',
        tool: 'strainer',
        title: 'Kinetic Left-Right Oil Drain & Seal',
        instruction: 'Swipe back-and-forth LEFT ↔ RIGHT rapidly across the strainer to drain oil & seal fresh Amplang!',
        fillColor: 0xf2ce78,
        particleColors: [0xf7c957, 0x176b52, 0xd84c2a],
        callouts: ['TOSS LEFT!', 'TOSS RIGHT!', 'BALIKPAPAN CRUNCH!'],
        doneTitle: 'Amplang Drained & Packed!',
        doneSub: 'Light, savory Amplang Balikpapan Rasa Kepiting ready to taste'
      }
    },

    mantaukepiting: {
      id: 'mantaukepiting',
      category: 'Signature Coastal Dish',
      name: 'Mantau Kepiting',
      taste: 'Crispy Golden Mantau • Sweet & Sour Crab',
      motionType: 'steam',
      rewardName: 'Mantau Kepiting Asam Manis (Oven-Crisped UMKM Pack)',
      origin: 'Balikpapan, East Kalimantan',
      pinLabel: '🥖 Mantau Kepiting',
      dot: { x: 0.69, y: 0.67 },
      labelOffset: { dx: 82, dy: 28 },
      colorHex: '#B8522E',
      colorNum: 0xb8522e,
      badgeClass: 'b-terra',
      iconKey: 'dish-mantaukepiting',
      iconPath: 'assets/kalimantan/mantau-kepiting.png',
      realPhotoPath: 'assets/kalimantan/real/mantaukepiting.jpg',
      story:
        'Balikpapan’s celebrated culinary fusion: golden pillowy-crisp Mantau bread (also crafted into crunchy oven-baked UMKM Mantau sticks) paired with sweet-and-sour East Kalimantan mangrove crab glazed in glossy chili-tomato asam manis sauce.',
      themeLink:
        'Cultural Fusion & Innovation: Blends Chinese-Indonesian steamed/baked Mantau heritage with abundant Borneo mangrove crabs—now innovated by Balikpapan UMKM into portable oven-baked zero-waste snacks.',
      allergen: 'Allergen Alert: Contains Shellfish (Crab) & Wheat/Gluten (Mantau Bread) • Halal',
      hasWarningAllergen: true,
      allergenShort: 'Mantau Kepiting: Shellfish (Crab) & Wheat/Gluten • Halal',
      exchangeQ:
        '“Mantau Kepiting fuses golden bread with spicy-sweet Borneo crab—and local entrepreneurs even bake it into crisp oven sticks so travelers can bring Balikpapan’s flavor home! What local bread-and-sauce pairing do you love?”',
      callouts: [
        {
          id: 'mantau',
          label: 'Golden Balikpapan Mantau',
          desc: 'Crisp golden crust with light airy crumb—perfect for scooping up every drop of tangy crab glaze.',
          dot: { x: 31, y: 46 },
          pill: { x: 4, y: 18, align: 'left' }
        },
        {
          id: 'crab',
          label: 'Mangrove Crab (Kepiting Bakau)',
          desc: 'Sweet, meaty East Kalimantan coastal crab claws simmered until infused with spices.',
          dot: { x: 68, y: 45 },
          pill: { x: 96, y: 18, align: 'right' }
        },
        {
          id: 'sticks',
          label: 'Oven-Crisped UMKM Mantau',
          desc: 'Slow-ovened Mantau slices coated in savory crab asam manis seasoning for crisp travel-ready snacking.',
          dot: { x: 26, y: 78 },
          pill: { x: 4, y: 84, align: 'left' }
        },
        {
          id: 'sauce',
          label: 'Glossy Saus Asam Manis',
          desc: 'Vibrant red chili, ripe tomato, garlic, shallots, and tangy tamarind-pineapple sweet-sour balance.',
          dot: { x: 64, y: 66 },
          pill: { x: 96, y: 84, align: 'right' }
        }
      ],
      ingredients: [
        { id: 'mantau', name: 'Balikpapan Mantau', role: 'Golden oven-crisp bread', ok: true, texKey: 'ing-mantau', imgPath: 'assets/shared/spices/mantau.png' },
        { id: 'crab', name: 'Mangrove Crab', role: 'Sweet Kalimantan crab', ok: true, texKey: 'ing-crab', imgPath: 'assets/shared/spices/crab.png' },
        { id: 'chili', name: 'Red Chili & Tomato', role: 'Glossy red glaze', ok: true, texKey: 'ing-chili', imgPath: 'assets/shared/spices/chili.png' },
        { id: 'shallot', name: 'Garlic & Shallots', role: 'Aromatic wok base', ok: true, texKey: 'ing-shallot', imgPath: 'assets/shared/spices/shallot.png' },
        { id: 'tamarind', name: 'Sweet-Sour Tamarind', role: 'Zesty asam manis lift', ok: true, texKey: 'ing-tamarind', imgPath: 'assets/shared/spices/tamarind.png' },
        { id: 'bajakah', name: 'Akar Bajakah Wood', role: 'Rainforest tea root', ok: false, texKey: 'ing-bajakah', imgPath: 'assets/shared/spices/bajakah.png' },
        { id: 'fishbone', name: 'Tenggiri Fish Paste', role: 'Amplang cracker base', ok: false, texKey: 'ing-fishbone', imgPath: 'assets/shared/spices/fishbone.png' },
        { id: 'lemongrass', name: 'Lemongrass Stalk', role: 'Herbal tea aroma', ok: false, texKey: 'ing-lemongrass', imgPath: 'assets/shared/spices/lemongrass.png' },
        { id: 'palmsugar', name: 'Borneo Forest Honey', role: 'Herbal drink sweetener', ok: false, texKey: 'ing-honey', imgPath: 'assets/shared/spices/honey.png' }
      ],
      stepsLabel: ['Pick Pantry', 'Grind Chili Base', 'Asam Manis Wok', 'Plate & Dip'],
      step2: {
        mode: 'pound',
        vessel: 'cobek',
        tool: 'pestle',
        title: 'Rhythm Grind Asam Manis Chili Base',
        instruction: 'Tap right when the golden ring hits green to grind red chilies, garlic & shallots into fragrant paste!',
        fillColor: 0xc9351a,
        particleColors: [0xef4b28, 0xf7c957, 0x8c1e0c],
        callouts: ['GRIND!', 'CHILI AROMA!', 'SAVORY BASE!', 'BUMBU READY!'],
        doneTitle: 'Bumbu Asam Manis Ground!',
        doneSub: 'Vibrant red chili, garlic & shallot aromatics released'
      },
      step3: {
        mode: 'stir',
        vessel: 'wok',
        tool: 'spatula',
        title: 'Wok-Sear Crab → Glossy Asam Manis Glaze',
        instruction: 'Sear crab & chili paste on HIGH heat first for coastal wok aroma, then drop to LOW to glaze thick & glossy!',
        flames: true,
        targetHeat: 76,
        heatTolerance: 16,
        targetLabel: 'High Heat',
        heatGuide: 'Set HIGH heat (60–92°) to sear Kalimantan crab and bloom the red chili-garlic paste.',
        midHeat: 36,
        midLabel: 'Low Heat',
        midGuide: 'Drop flame to LOW (20–52°) so the sweet-and-sour sauce thickens glossy around the crab without scorching!',
        fillColor: 0xc22b16,
        particleColors: [0xf35627, 0xf9ce5c, 0x2f8e4c],
        callouts: ['WOK SEAR!', 'SWEET & TANGY!', 'GLOSSY GLAZE!', 'BALIKPAPAN STYLE!'],
        doneTitle: 'Kepiting Asam Manis Glazed!',
        doneSub: 'Rich glossy sweet-and-sour crab ready to pair with crisp Mantau'
      },
      step4: {
        mode: 'finish',
        vessel: 'plate',
        tool: 'spoon',
        title: 'Plate Glazed Crab & Crisp Oven Mantau',
        instruction: 'Hold spoon to plate glossy Kepiting Asam Manis into the Gold Zone, then arrange the 3 Balikpapan finishes!',
        garnishes: [
          { id: 'mantau', label: 'Crisp Oven Mantau', color: 0xe29634 },
          { id: 'scallion', label: 'Fresh Scallions', color: 0x2f8e4c },
          { id: 'chili', label: 'Red Chili Glaze', color: 0xd92b18 }
        ],
        fillColor: 0xc22b16,
        particleColors: [0xf7c957, 0xd92b18, 0x2f8e4c],
        callouts: ['GLOSSY POUR!', 'CRISP MANTAU!', 'FEAST READY!'],
        doneTitle: 'Mantau Kepiting Served!',
        doneSub: 'Golden oven-crisped Mantau & sweet-sour crab ready to enjoy'
      }
    },

    tehbajakah: {
      id: 'tehbajakah',
      category: 'Traditional Rainforest Tea',
      name: 'Teh Bajakah',
      taste: 'Earthy • Smooth Woody • Herbal Wellness',
      motionType: 'steam',
      rewardName: 'Teh Bajakah (Kalimantan Dayak Forest Wellness Tea)',
      origin: 'Palangka Raya & Kalimantan Rainforests',
      pinLabel: '🍵 Teh Bajakah',
      dot: { x: 0.46, y: 0.79 },
      labelOffset: { dx: -76, dy: 44 },
      colorHex: '#176B52',
      colorNum: 0x176b52,
      badgeClass: 'b-green',
      iconKey: 'dish-tehbajakah',
      iconPath: 'assets/kalimantan/teh-bajakah.png',
      realPhotoPath: 'assets/kalimantan/real/tehbajakah.jpg',
      story:
        'Passed down through generations of Dayak ethnobotanical wisdom in Borneo’s peatland rainforests, Teh Bajakah steeps dried strips of wild Akar Bajakah (Spatholobus littoralis) woody vine into a luminous ruby-amber antioxidant herbal infusion.',
      themeLink:
        'Indigenous Ethnobotany & Forest Stewardship: Highlights why protecting Kalimantan’s tropical rainforests preserves living medicinal biodiversity and sustainable community livelihoods.',
      allergen: 'Caffeine-Free • Nut-Free • Dairy-Free • Gluten-Free • 100% Plant-Based • Halal',
      hasWarningAllergen: false,
      allergenShort: 'Teh Bajakah: 100% Plant-Based, Caffeine-Free & Halal',
      exchangeQ:
        '“Teh Bajakah is brewed from a wild rainforest vine treasured by Kalimantan’s Dayak communities for natural wellness. What traditional herbal tea or forest botanical infusion is cherished in your culture?”',
      callouts: [
        {
          id: 'infusion',
          label: 'Ruby-Amber Herbal Infusion',
          desc: 'Natural polyphenols and flavonoids tint the brew a warm glowing mahogany-ruby with a surprisingly smooth, clean finish.',
          dot: { x: 35, y: 48 },
          pill: { x: 4, y: 18, align: 'left' }
        },
        {
          id: 'teapot',
          label: 'Gentle Slow Steep',
          desc: 'Simmering Bajakah wood strips gently extracts deep forest essence without turning astringent.',
          dot: { x: 68, y: 48 },
          pill: { x: 96, y: 18, align: 'right' }
        },
        {
          id: 'wood',
          label: 'Authentic Akar Bajakah Wood',
          desc: 'Sun-dried Borneo liana cross-sections display distinctive porous radial wood rings—100% natural, zero tea dust.',
          dot: { x: 34, y: 84 },
          pill: { x: 4, y: 84, align: 'left' }
        },
        {
          id: 'honey',
          label: 'Borneo Forest Honey & Ginger',
          desc: 'Optionally lifted with a drop of wild Kalimantan forest honey, fresh ginger, or lemongrass.',
          dot: { x: 72, y: 80 },
          pill: { x: 96, y: 84, align: 'right' }
        }
      ],
      ingredients: [
        { id: 'bajakah', name: 'Akar Bajakah Wood', role: 'Dayak forest liana root', ok: true, texKey: 'ing-bajakah', imgPath: 'assets/shared/spices/bajakah.png' },
        { id: 'ginger', name: 'Fresh Ginger Slices', role: 'Warming botanical note', ok: true, texKey: 'ing-ginger', imgPath: 'assets/shared/spices/ginger.png' },
        { id: 'lemongrass', name: 'Lemongrass Stalk', role: 'Crisp citrus aroma', ok: true, texKey: 'ing-lemongrass', imgPath: 'assets/shared/spices/lemongrass.png' },
        { id: 'palmsugar', name: 'Borneo Forest Honey', role: 'Gentle natural finish', ok: true, texKey: 'ing-honey', imgPath: 'assets/shared/spices/honey.png' },
        { id: 'crab', name: 'Mangrove Crab', role: 'Coastal seafood dish', ok: false, texKey: 'ing-crab', imgPath: 'assets/shared/spices/crab.png' },
        { id: 'mantau', name: 'Balikpapan Mantau', role: 'Oven-toasted bun', ok: false, texKey: 'ing-mantau', imgPath: 'assets/shared/spices/mantau.png' },
        { id: 'garlic', name: 'Garlic', role: 'Savory cracker bulb', ok: false, texKey: 'ing-garlic', imgPath: 'assets/shared/spices/garlic.png' },
        { id: 'chili', name: 'Red Chili', role: 'Spicy crab glaze', ok: false, texKey: 'ing-chili', imgPath: 'assets/shared/spices/chili.png' },
        { id: 'flour', name: 'Tapioca Starch', role: 'Amplang cracker dough', ok: false, texKey: 'ing-flour', imgPath: 'assets/shared/spices/flour.png' }
      ],
      stepsLabel: ['Pick Forest Herbs', 'Split & Crush', 'Ruby Decoction', 'Pour & Infuse'],
      step2: {
        mode: 'pound',
        vessel: 'mortar',
        tool: 'pestle',
        title: 'Rhythm Crack Bajakah Wood & Ginger',
        instruction: 'Tap right when the golden ring hits green to gently crack Akar Bajakah strips & ginger to open their aroma!',
        fillColor: 0x9e4b22,
        particleColors: [0xd97636, 0xf2c894, 0x2a7c4a],
        callouts: ['CRACK!', 'WOOD AROMA!', 'FOREST SAP!', 'READY TO BREW!'],
        doneTitle: 'Bajakah Wood & Botanicals Prepped!',
        doneSub: 'Porous Borneo liana strips opened for deep ruby extraction'
      },
      step3: {
        mode: 'stir',
        vessel: 'pot',
        tool: 'spoon',
        title: 'Brisk Boil → Gentle Ruby Decoction',
        instruction: 'Boil Akar Bajakah on HIGH first to awaken its ruby hue, then drop to LOW for a smooth, soothing forest steep!',
        flames: true,
        targetHeat: 78,
        heatTolerance: 16,
        targetLabel: 'High Heat',
        heatGuide: 'Set HIGH heat (62–94°) first to draw ruby-amber botanical compounds out of the dried Bajakah wood.',
        midHeat: 34,
        midLabel: 'Low Heat',
        midGuide: 'Drop flame to LOW (18–50°) for a gentle steep—locking in silky woody smoothness without bitterness!',
        fillColor: 0xa63516,
        particleColors: [0xe67c2e, 0xa83214, 0x4a9c56],
        callouts: ['RUBY GLOW!', 'BORNEO FOREST!', 'SMOOTH STEEP!', 'AROMATIC!'],
        doneTitle: 'Ruby-Amber Teh Bajakah Brewed!',
        doneSub: 'Warm, luminous Kalimantan herbal infusion steeped cleanly'
      },
      step4: {
        mode: 'finish',
        vessel: 'mug',
        tool: 'ladle',
        title: 'Ruby Pour & Forest Wellness Accents',
        instruction: 'Hold ladle to pour warm Teh Bajakah into the Gold Zone, then finish with the 3 Borneo botanical accents!',
        garnishes: [
          { id: 'honey', label: 'Forest Honey', color: 0xe59816 },
          { id: 'lemongrass', label: 'Lemongrass', color: 0x4f9446 },
          { id: 'ginger', label: 'Ginger Slice', color: 0xe6b966 }
        ],
        fillColor: 0xb23b18,
        particleColors: [0xf29438, 0x176b52, 0xfffdf7],
        callouts: ['RUBY POUR!', 'FOREST CALM!', 'SEHAT BORNEO!'],
        doneTitle: 'Teh Bajakah Ready to Sip!',
        doneSub: 'Soothing Dayak rainforest herbal tea poured & garnished'
      }
    }
  }
};
