import { IslandConfig } from './types';

export const SUMATRA_ISLAND: IslandConfig = {
  id: 'sumatra',
  name: 'Sumatra',
  shortName: 'Sumatra',
  regionTag: 'Sumatra • Highlands to Coast',
  status: 'live',
  tagline: 'Rendang & Kerupuk Tulang Ikan Tenggiri',
  archipelagoPos: { x: 0.165, y: 0.425 },
  accentHex: '#B2322D',
  mapKey: 'map-sumatra',
  mapPath: 'assets/sumatra/sumatra-map-clean.png',
  avatarBasePath: 'assets/sumatra/avatars',
  avatarKeyPrefix: 'sumatra',
  hostName: 'Suri',
  hostOrigin: 'Bengkulu',
  drawSulawesiProvinces: false,
  defaultDishId: 'rendang',
  heritage: {
    wastraName: 'Songket Palembang',
    wastraOrigin: 'South Sumatra',
    ribbonPath: 'assets/sumatra/heritage/wastra-ribbon.png',
    watermarkPath: 'assets/sumatra/heritage/wastra-watermark.png',
    wastraFact:
      'Hand-woven with shimmering gold threads since the Srivijaya era, Songket Palembang symbolizes hospitality, prosperity, and ceremonial elegance across Sumatra.',
    hotspots: [
      {
        id: 'rafflesia',
        kind: 'flora',
        name: 'Padma Raksasa',
        latinName: 'Rafflesia arnoldii',
        region: 'Bengkulu & Bukit Barisan',
        imagePath: 'assets/sumatra/heritage/flora-rafflesia.png',
        texKey: 'bio-sumatra-rafflesia',
        mapPos: { x: 0.54, y: 0.69 },
        fact: 'The world’s largest individual flower—blooming up to 1 meter wide inside Sumatra’s lush tropical rainforests, the same fertile volcanic slopes that nurture wild spices.'
      },
      {
        id: 'harimau',
        kind: 'fauna',
        name: 'Harimau Sumatera',
        latinName: 'Panthera tigris sumatrae',
        region: 'Leuser & Sumatra Forests',
        imagePath: 'assets/sumatra/heritage/fauna-harimau.png',
        texKey: 'bio-sumatra-harimau',
        mapPos: { x: 0.25, y: 0.24 },
        fact: 'Indonesia’s sole surviving tiger subspecies and proud guardian of Sumatra’s highland forests—inspiring local stewardship of biodiversity and traditional forest-edge farming.'
      }
    ]
  },
  playlist: [
    {
      id: 'bungong-jeumpa',
      title: 'Bungong Jeumpa',
      origin: 'Aceh • North Sumatra Tip',
      instruments: 'Traditional Folk Ensemble',
      src: 'assets/sumatra/audio/bungong-jeumpa.m4a',
      motif: [392, 440, 494, 587, 523, 494, 440, 392, 440, 494, 587, 659, 587, 494, 440, 392],
      tempoMs: 420
    },
    {
      id: 'sigulempong',
      title: 'Sigulempong',
      origin: 'Batak • North Sumatra',
      instruments: 'North Sumatra Folk Ensemble',
      src: 'assets/sumatra/audio/sigulempong.m4a',
      motif: [330, 392, 440, 523, 494, 440, 392, 330, 294, 330, 392, 440, 392, 330, 294, 330],
      tempoMs: 460
    },
    {
      id: 'soleram',
      title: 'Soleram',
      origin: 'Melayu • Riau Sumatra',
      instruments: 'Melayu Folk Ensemble',
      src: 'assets/sumatra/audio/soleram.m4a',
      motif: [440, 494, 587, 659, 587, 494, 440, 392, 440, 523, 587, 494, 440, 392, 330, 392],
      tempoMs: 410
    },
    {
      id: 'pang-lipangdang',
      title: 'Pang Lipangdang',
      origin: 'Lampung • South Sumatra',
      instruments: 'Lampung Traditional Arrangement',
      src: 'assets/sumatra/audio/pang-lipangdang.m4a',
      motif: [294, 330, 392, 440, 523, 440, 392, 330, 392, 440, 494, 440, 392, 330, 294, 330],
      tempoMs: 440
    }
  ],
  dishes: {
    rendang: {
      id: 'rendang',
      category: 'Main Dish',
      name: 'Rendang',
      taste: 'Rich • Spiced • Caramelized',
      motionType: 'steam',
      rewardName: 'Rendang (Small-Batch Minang Craft Pack)',
      origin: 'Padang, West Sumatra',
      pinLabel: '🍛 Rendang',
      dot: { x: 0.43, y: 0.56 },
      labelOffset: { dx: 118, dy: -36 },
      colorHex: '#B8522E',
      colorNum: 0xb8522e,
      badgeClass: 'b-terra',
      iconKey: 'dish-rendang',
      iconPath: 'assets/sumatra/rendang.png',
      realPhotoPath: 'assets/sumatra/real/rendang.jpg',
      story:
        'Born in the Minangkabau highlands of West Sumatra, Rendang slow-cooks beef in thick coconut milk and ground spices until caramelized into aromatic dark dedak.',
      themeLink:
        'Natural Preservation & Food Security: Slow caramelization and antimicrobial spices preserve beef for weeks without refrigeration.',
      allergen: 'Allergen Note: Contains Coconut & Candlenut • Halal (Beef)',
      hasWarningAllergen: true,
      allergenShort: 'Rendang: Beef Halal, Coconut & Candlenut',
      exchangeQ:
        '“Rendang was invented to preserve food naturally for long journeys without a fridge. What traditional preserved or slow-cooked dish exists in your home country?”',
      callouts: [
        { id: 'beef', label: 'Caramelized Spiced Beef', desc: 'Slow-braised beef infused to the core with roasted coconut milk and Minangkabau spices.', dot: { x: 48, y: 42 }, pill: { x: 4, y: 16, align: 'left' } },
        { id: 'leaves', label: 'Turmeric & Kaffir Lime Leaves', desc: 'Whole aromatic daun kunyit and daun jeruk simmered in the wok give Rendang its bright herbal lift.', dot: { x: 60, y: 24 }, pill: { x: 96, y: 16, align: 'right' } },
        { id: 'dedak', label: 'Dedak (Toasted Spice Crumbs)', desc: 'Reduced coconut milk and chili-galangal paste caramelized into savory dark golden crumbs.', dot: { x: 35, y: 58 }, pill: { x: 4, y: 52, align: 'left' } },
        { id: 'chili', label: 'Red Chili & Galangal Base', desc: 'Earthiness from galangal, ginger, shallots, garlic, and red chilies builds deep layered warmth.', dot: { x: 25, y: 76 }, pill: { x: 4, y: 86, align: 'left' } },
        { id: 'ketupat', label: 'Ketupat / Steamed Rice', desc: 'Traditional woven palm-leaf rice parcels served alongside to soak up every drop of dedak.', dot: { x: 78, y: 72 }, pill: { x: 96, y: 84, align: 'right' } }
      ],
      ingredients: [
        { id: 'chili', name: 'Red Chili', role: 'Warm Minang heat', ok: true, texKey: 'ing-chili', imgPath: 'assets/shared/spices/chili.png' },
        { id: 'shallot', name: 'Shallots & Garlic', role: 'Savory base', ok: true, texKey: 'ing-shallot', imgPath: 'assets/shared/spices/shallot.png' },
        { id: 'ginger', name: 'Galangal & Ginger', role: 'Earthy warmth', ok: true, texKey: 'ing-ginger', imgPath: 'assets/shared/spices/ginger.png' },
        { id: 'coconutmilk', name: 'Coconut Milk', role: 'Creamy reduction', ok: true, texKey: 'ing-coconutmilk', imgPath: 'assets/shared/spices/coconutmilk.png' },
        { id: 'limeleaf', name: 'Turmeric & Lime Leaf', role: 'Minang aroma', ok: true, texKey: 'ing-limeleaf', imgPath: 'assets/shared/spices/limeleaf.png' },
        { id: 'candlenut', name: 'Candlenut & Spice', role: 'Thick nutty body', ok: true, texKey: 'ing-candlenut', imgPath: 'assets/shared/spices/candlenut.png' },
        { id: 'flour', name: 'Tapioca Flour', role: 'Cracker dough', ok: false, texKey: 'ing-flour', imgPath: 'assets/shared/spices/flour.png' },
        { id: 'fishbone', name: 'Mackerel Bone Paste', role: 'Seafood cracker', ok: false, texKey: 'ing-fishbone', imgPath: 'assets/shared/spices/fishbone.png' },
        { id: 'palmsugar', name: 'Palm Sugar Cubes', role: 'Drink sweetener', ok: false, texKey: 'ing-palmsugar', imgPath: 'assets/shared/spices/palmsugar.png' }
      ],
      stepsLabel: ['Pick Spices', 'Batu Lado', 'Marandang Wok', 'Dedak Plate'],
      step2: {
        mode: 'pound',
        vessel: 'cobek',
        tool: 'pestle',
        title: 'Rhythm Grind on Stone Batu Lado',
        instruction: 'Tap right when the golden ring hits green to grind chilies, shallots, garlic & galangal!',
        fillColor: 0xa6341b,
        particleColors: [0xc93b1e, 0xe8b44c, 0x7c2d12],
        callouts: ['GRIND!', 'SPICE OILS!', 'AROMATIC!', 'BUMBU READY!'],
        doneTitle: 'Bumbu Rendang Ground!',
        doneSub: 'Vibrant Minangkabau red spice paste released its aroma'
      },
      step3: {
        mode: 'stir',
        vessel: 'wok',
        tool: 'spatula',
        title: 'Gulai → Kalio → Slow Marandang',
        instruction: 'Boil santan & spices with beef on HIGH (Gulai → Kalio), then drop to LOW for dark caramelized Rendang!',
        flames: true,
        targetHeat: 76,
        heatTolerance: 16,
        targetLabel: 'High Heat',
        heatGuide: 'Set HIGH heat (60–92°) and stir steadily so thick coconut milk boils into rich Gulai/Kalio without splitting.',
        midHeat: 34,
        midLabel: 'Low Heat',
        midGuide: 'Drop flame to LOW (18–50°) for slow marandang—caramelizing coconut oil into dark dedak without scorching!',
        startFillColor: 0xf4ead3,
        stageCallouts: ['Stage 1: Creamy Gulai Simmer', 'Stage 2: Golden Kalio Reduction!', 'Stage 3: Dark Caramelized Dedak!'],
        fillColor: 0x5c2612,
        particleColors: [0x8c3b1a, 0xd98e04, 0x3b180b],
        callouts: ['GULAI BOIL!', 'KALIO STAGE!', 'CARAMELIZING!', 'DARK DEDAK!'],
        doneTitle: 'Caramelized Rendang Ready!',
        doneSub: 'Beef & thick santan reduced into glossy dark Minang dedak'
      },
      step4: {
        mode: 'finish',
        vessel: 'plate',
        tool: 'spoon',
        title: 'Precision Dedak Spoon & Garnish',
        instruction: 'Hold serving spoon to plate caramelized Rendang into the Gold Zone, then place the 3 traditional finishes!',
        garnishes: [
          { id: 'dedak', label: 'Toasted Dedak', color: 0x6e2c14 },
          { id: 'limeleaf', label: 'Kaffir Lime Leaf', color: 0x2f7d4b },
          { id: 'shallots', label: 'Crispy Shallots', color: 0xd98e04 }
        ],
        fillColor: 0x542210,
        particleColors: [0xd98e04, 0x8c3b1a, 0x175743],
        callouts: ['RICH DEDAK!', 'PERFECT PLATE!', 'MINANG FEAST!'],
        doneTitle: 'Rendang Plated!',
        doneSub: 'Fragrant caramelized beef garnished & ready to serve'
      }
    },

    kerupuk: {
      id: 'kerupuk',
      category: 'Crunchy Snack',
      name: 'Kerupuk Tulang Ikan Tenggiri',
      taste: 'Crunchy • Ocean Umami • High-Calcium',
      motionType: 'crunch',
      rewardName: 'Kerupuk Tulang Ikan Tenggiri (Zero-Waste Pack)',
      origin: 'Palembang, South Sumatra & Bangka Coast',
      pinLabel: '🐟 Kerupuk Tenggiri',
      dot: { x: 0.68, y: 0.72 },
      labelOffset: { dx: 24, dy: 72 },
      colorHex: '#175743',
      colorNum: 0x175743,
      badgeClass: 'b-green',
      iconKey: 'dish-kerupuk',
      iconPath: 'assets/sumatra/kerupuk-tenggiri.png',
      realPhotoPath: 'assets/sumatra/real/kerupuk.jpg',
      wholeKernelFry: true,
      story:
        'Crafted across South Sumatra’s Musi River and Bangka coast, this crispy cracker upcycles pressure-softened Spanish mackerel (tenggiri) bones with tapioca starch and garlic.',
      themeLink:
        'Zero-Waste & Circular Blue Economy: Upcycles nutrient-rich mackerel bones left over from pempek into calcium-packed artisan snacks.',
      allergen: 'Allergen Alert: Contains Fish (Spanish Mackerel / Tenggiri) • Halal • Naturally Gluten-Free (Tapioca)',
      hasWarningAllergen: true,
      allergenShort: 'Kerupuk Tenggiri: Fish (Mackerel) • Gluten-Free',
      exchangeQ:
        '“This cracker upcycles mackerel fish bones that would otherwise be thrown away. Does your home country have a zero-waste snack or dish that uses every part of an ingredient?”',
      callouts: [
        { id: 'fishbone', label: 'Upcycled Mackerel Bone Paste', desc: 'Pressure-softened tulang ikan tenggiri delivers natural calcium and rich coastal umami.', dot: { x: 46, y: 36 }, pill: { x: 4, y: 16, align: 'left' } },
        { id: 'tapioca', label: 'Airy Tapioca Puff', desc: 'Local cassava starch expands in hot oil into an ultra-light, shatteringly crisp cracker.', dot: { x: 64, y: 32 }, pill: { x: 96, y: 18, align: 'right' } },
        { id: 'garlic', label: 'Garlic & White Pepper', desc: 'Fragrant garlic and Sumatran white pepper keep the savory fish flavor bright and clean.', dot: { x: 26, y: 74 }, pill: { x: 4, y: 84, align: 'left' } },
        { id: 'sambal', label: 'Sun-Dried Craft & Sambal', desc: 'Steamed, thinly sliced, and sun-dried before flash-frying—paired with tangy red chili dip.', dot: { x: 78, y: 76 }, pill: { x: 96, y: 84, align: 'right' } }
      ],
      ingredients: [
        { id: 'fishbone', name: 'Mackerel Bone Paste', role: 'Zero-waste umami', ok: true, texKey: 'ing-fishbone', imgPath: 'assets/shared/spices/fishbone.png' },
        { id: 'flour', name: 'Tapioca Flour', role: 'Airy crispy puff', ok: true, texKey: 'ing-flour', imgPath: 'assets/shared/spices/flour.png' },
        { id: 'garlic', name: 'Garlic', role: 'Savory aroma', ok: true, texKey: 'ing-garlic', imgPath: 'assets/shared/spices/garlic.png' },
        { id: 'warmspices', name: 'White Pepper & Salt', role: 'Clean coastal spice', ok: true, texKey: 'ing-warmspices', imgPath: 'assets/shared/spices/warmspices.png' },
        { id: 'eggwater', name: 'Egg & Water', role: 'Elastic dough binder', ok: true, texKey: 'ing-eggwater', imgPath: 'assets/shared/spices/eggwater.png' },
        { id: 'coconutmilk', name: 'Coconut Milk', role: 'Curry liquid', ok: false, texKey: 'ing-coconutmilk', imgPath: 'assets/shared/spices/coconutmilk.png' },
        { id: 'limeleaf', name: 'Turmeric & Lime Leaf', role: 'Rendang herb', ok: false, texKey: 'ing-limeleaf', imgPath: 'assets/shared/spices/limeleaf.png' },
        { id: 'chili', name: 'Red Chili', role: 'Rendang paste', ok: false, texKey: 'ing-chili', imgPath: 'assets/shared/spices/chili.png' },
        { id: 'ginger', name: 'Galangal & Ginger', role: 'Beef spice root', ok: false, texKey: 'ing-ginger', imgPath: 'assets/shared/spices/ginger.png' }
      ],
      stepsLabel: ['Pick Pantry', 'Knead Dough', 'Flash-Puff Fry', 'Drain & Pack'],
      step2: {
        mode: 'knead',
        vessel: 'board',
        tool: 'pin',
        title: 'Knead & Roll Tenggiri Cracker Dough',
        instruction: 'Drag LEFT ↔ RIGHT (or tap) across the wooden board to knead mackerel-bone paste & tapioca into smooth lenjer dough!',
        fillColor: 0xeed9b7,
        particleColors: [0xfffdf7, 0xe8c78b, 0x175743],
        callouts: ['KNEAD!', 'SMOOTH DOUGH!', 'ROLL LENJER!', 'ADONAN KALIS!'],
        doneTitle: 'Dough Rolled & Sun-Dried!',
        doneSub: 'Mackerel bone paste & tapioca shaped into thin sun-dried slices'
      },
      step3: {
        mode: 'stir',
        vessel: 'wok',
        tool: 'spatula',
        title: 'Instant Puff → Golden Crisp Fry',
        instruction: 'Puff sun-dried slices on HIGH heat first, then drop to MED so crackers crisp pale-golden without scorching!',
        flames: true,
        targetHeat: 78,
        heatTolerance: 16,
        targetLabel: 'High Heat',
        heatGuide: 'Start at HIGH heat (62–94°) so sun-dried tapioca slices blossom & puff instantly without soaking oil.',
        midHeat: 48,
        midLabel: 'Med Heat',
        midGuide: 'Lower flame to MED (32–64°) to finish crisp pale-golden crackers without burning the garlic seasoning!',
        fillColor: 0xe3a832,
        particleColors: [0xfff2c2, 0xe5a224, 0xfffdf7],
        callouts: ['PUFFING!', 'BLOOMING!', 'CRISPING!', 'LIGHT & AIRY!'],
        doneTitle: 'Puffed Golden & Crisp!',
        doneSub: 'Airy tenggiri crackers bloomed evenly without excess oil'
      },
      step4: {
        mode: 'finish',
        vessel: 'pack',
        tool: 'strainer',
        title: 'Kinetic Left-Right Strainer Toss',
        instruction: 'Swipe back-and-forth LEFT ↔ RIGHT rapidly across the basket to drain oil & seal the crackers!',
        fillColor: 0xf2d18c,
        particleColors: [0xf7c957, 0x175743, 0xb8522e],
        callouts: ['TOSS LEFT!', 'TOSS RIGHT!', 'CRISP SEAL!'],
        doneTitle: 'Oil Drained & Packed!',
        doneSub: 'Light, calcium-rich Kerupuk Tulang Ikan Tenggiri ready'
      }
    }
  }
};
