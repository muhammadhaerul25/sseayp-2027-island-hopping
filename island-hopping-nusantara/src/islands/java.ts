import { IslandConfig } from './types';

export const JAVA_ISLAND: IslandConfig = {
  id: 'java',
  name: 'Jawa',
  shortName: 'Jawa',
  regionTag: 'West, Central & East Java',
  status: 'live',
  tagline: 'Bakso Cuanki, Jamu & Keripik Pisang',
  archipelagoPos: { x: 0.335, y: 0.725 },
  accentHex: '#B67B28',
  mapKey: 'map-java',
  mapPath: 'assets/java/java-map-clean.png',
  avatarBasePath: 'assets/java/avatars',
  avatarKeyPrefix: 'java',
  hostName: 'Ricky',
  hostOrigin: 'Banten',
  drawSulawesiProvinces: false,
  defaultDishId: 'cuanki',
  heritage: {
    wastraName: 'Batik Banten',
    wastraOrigin: 'Banten & Java Heritage',
    ribbonPath: 'assets/java/heritage/wastra-ribbon.png',
    watermarkPath: 'assets/java/heritage/wastra-watermark.png',
    wastraFact:
      'Inspired by archaeological motifs from the 17th-century Banten Sultanate, Batik Banten weaves Java’s royal history and maritime spice-port pride into every vibrant pattern.',
    hotspots: [
      {
        id: 'badak-jawa',
        kind: 'fauna',
        name: 'Badak Jawa',
        latinName: 'Rhinoceros sondaicus',
        region: 'Ujung Kulon, Banten',
        imagePath: 'assets/java/heritage/fauna-badak.png',
        texKey: 'bio-java-badak',
        mapPos: { x: 0.085, y: 0.465 },
        fact: 'One of the rarest large mammals on Earth—protected exclusively in Ujung Kulon National Park at Java’s western tip, symbolizing Indonesia’s global conservation commitment.'
      },
      {
        id: 'edelweiss-jawa',
        kind: 'flora',
        name: 'Edelweiss Jawa',
        latinName: 'Anaphalis javanica',
        region: 'Java Volcanic Highlands (Gede–Bromo)',
        imagePath: 'assets/java/heritage/flora-edelweiss.png',
        texKey: 'bio-java-edelweiss',
        mapPos: { x: 0.86, y: 0.595 },
        fact: 'Known as the “Eternal Flower” (Bunga Abadi) blooming atop Java’s volcanic peaks—above the misty highland valleys where fresh Jamu herbs and Bandung street cuisine thrive.'
      }
    ]
  },
  playlist: [
    {
      id: 'manuk-dadali',
      title: 'Manuk Dadali',
      origin: 'Sunda • West Java',
      instruments: 'Angklung Ensemble',
      src: 'assets/java/audio/manuk-dadali.m4a',
      motif: [392, 440, 523, 587, 523, 440, 392, 330, 392, 440, 523, 494, 440, 392, 330, 392],
      tempoMs: 390
    },
    {
      id: 'cublak-cublak-suweng',
      title: 'Cublak-Cublak Suweng',
      origin: 'Javanese • Central Java',
      instruments: 'Central Java Folk Ensemble',
      src: 'assets/java/audio/cublak-cublak-suweng.m4a',
      motif: [330, 392, 330, 392, 440, 523, 494, 440, 392, 330, 294, 330, 392, 440, 392, 330],
      tempoMs: 420
    },
    {
      id: 'tokecang',
      title: 'Tokecang',
      origin: 'Sunda • West Java',
      instruments: 'Sundanese Folk Ensemble',
      src: 'assets/java/audio/tokecang.m4a',
      motif: [330, 392, 440, 494, 523, 494, 440, 392, 330, 294, 330, 392, 440, 392, 330, 294],
      tempoMs: 410
    },
    {
      id: 'tanjung-perak',
      title: 'Tanjung Perak',
      origin: 'Surabaya • East Java',
      instruments: 'East Java Folk Arrangement',
      src: 'assets/java/audio/tanjung-perak.m4a',
      motif: [440, 494, 587, 523, 494, 440, 392, 440, 523, 587, 523, 494, 440, 392, 330, 392],
      tempoMs: 400
    }
  ],
  dishes: {
    cuanki: {
      id: 'cuanki',
      category: 'Main Dish',
      name: 'Bakso Cuanki',
      taste: 'Savory • Clear Broth • Crispy Wonton',
      motionType: 'steam',
      rewardName: 'Bakso Cuanki (Bandung Instant Craft Cup)',
      origin: 'Bandung, West Java',
      pinLabel: '🍜 Bakso Cuanki',
      dot: { x: 0.28, y: 0.535 },
      labelOffset: { dx: -8, dy: -82 },
      colorHex: '#B8522E',
      colorNum: 0xb8522e,
      badgeClass: 'b-terra',
      iconKey: 'dish-cuanki',
      iconPath: 'assets/java/bakso-cuanki.png',
      realPhotoPath: 'assets/java/real/cuanki.jpg',
      story:
        'Born on Bandung’s misty highland streets (“Cari Uang Jalan Kaki”), Bakso Cuanki pairs bouncy meatballs, crispy fried wontons, siomay, and tofu in fragrant clear garlic-celery broth.',
      themeLink:
        'Community Street-Food Heritage: Supports micro-scale Sundanese street artisans using fresh local beef, fish, tofu, and zero heavy cream.',
      allergen: 'Allergen Alert: Contains Fish, Wheat/Gluten (Wonton) & Soy (Tofu) • Halal (Beef)',
      hasWarningAllergen: true,
      allergenShort: 'Bakso Cuanki: Fish, Wheat/Gluten & Soy • Halal',
      exchangeQ:
        '“Bakso Cuanki is a beloved walking street-food soup from Bandung. What comforting late-night street soup is famous in your home country?”',
      callouts: [
        { id: 'bakso', label: 'Bouncy Beef & Fish Bakso', desc: 'Hand-shaped savory beef and mackerel meatballs simmered until springy and juicy.', dot: { x: 46, y: 40 }, pill: { x: 4, y: 16, align: 'left' } },
        { id: 'pangsit', label: 'Crispy Fried Pangsit', desc: 'Golden wonton wrappers stay crunchy on top and soften delightfully as they dip into hot broth.', dot: { x: 64, y: 26 }, pill: { x: 96, y: 16, align: 'right' } },
        { id: 'broth', label: 'Clear Garlic-Celery Broth', desc: 'Slow-simmered bone broth seasoned with ground garlic, shallots, and white pepper—crystal clear!', dot: { x: 34, y: 54 }, pill: { x: 4, y: 54, align: 'left' } },
        { id: 'siomay', label: 'Steamed Siomay & Tofu', desc: 'Tender fish-tapioca siomay and stuffed tofu soak up every savory note of the broth.', dot: { x: 26, y: 74 }, pill: { x: 4, y: 86, align: 'left' } },
        { id: 'sambal', label: 'Fresh Lime & Chili Sambal', desc: 'A squeeze of lime and spoon of chili sambal awaken the cozy Bandung warmth.', dot: { x: 80, y: 74 }, pill: { x: 96, y: 84, align: 'right' } }
      ],
      ingredients: [
        { id: 'baksopaste', name: 'Beef & Fish Bakso', role: 'Bouncy meatballs', ok: true, texKey: 'ing-baksopaste', imgPath: 'assets/shared/spices/baksopaste.png' },
        { id: 'garlic', name: 'Garlic', role: 'Clear broth aroma', ok: true, texKey: 'ing-garlic', imgPath: 'assets/shared/spices/garlic.png' },
        { id: 'shallot', name: 'Shallots', role: 'Sweet savory base', ok: true, texKey: 'ing-shallot', imgPath: 'assets/shared/spices/shallot.png' },
        { id: 'warmspices', name: 'White Pepper & Celery', role: 'Fragrant clear broth', ok: true, texKey: 'ing-limeleaf', imgPath: 'assets/shared/spices/limeleaf.png' },
        { id: 'flour', name: 'Crispy Wonton & Siomay', role: 'Crunch & chew', ok: true, texKey: 'ing-flour', imgPath: 'assets/shared/spices/flour.png' },
        { id: 'turmeric', name: 'Fresh Turmeric', role: 'Jamu yellow root', ok: false, texKey: 'ing-turmeric', imgPath: 'assets/shared/spices/turmeric.png' },
        { id: 'tamarind', name: 'Tamarind Pods', role: 'Sour jamu fruit', ok: false, texKey: 'ing-tamarind', imgPath: 'assets/shared/spices/tamarind.png' },
        { id: 'banana', name: 'Kepok Banana', role: 'Banana chip snack', ok: false, texKey: 'ing-banana', imgPath: 'assets/shared/spices/banana.png' },
        { id: 'palmsugar', name: 'Gula Jawa', role: 'Sweet drink sugar', ok: false, texKey: 'ing-palmsugar', imgPath: 'assets/shared/spices/palmsugar.png' }
      ],
      stepsLabel: ['Pick Pantry', 'Grind Bumbu', 'Clear Simmer', 'Ladle & Top'],
      step2: {
        mode: 'pound',
        vessel: 'cobek',
        tool: 'pestle',
        title: 'Rhythm Grind Garlic-Pepper Paste',
        instruction: 'Tap right when the golden ring hits green to grind garlic, shallots & white pepper smooth!',
        fillColor: 0xe6d3a7,
        particleColors: [0xfffdf7, 0xd98e04, 0x6ba345],
        callouts: ['CRUSH!', 'GARLIC AROMA!', 'SAVORY!', 'SMOOTH PASTE!'],
        doneTitle: 'Clear Broth Spice Paste Ready!',
        doneSub: 'Fragrant garlic, shallots & white pepper finely ground'
      },
      step3: {
        mode: 'stir',
        vessel: 'pot',
        tool: 'spoon',
        title: 'Boil Bakso → Gentle Clear Simmer',
        instruction: 'Bring broth to a boil on HIGH first so bakso floats bouncy, then drop to LOW so broth stays crystal clear!',
        flames: true,
        targetHeat: 76,
        heatTolerance: 16,
        targetLabel: 'High Heat',
        heatGuide: 'Set HIGH heat (60–92°) to cook beef-fish bakso & siomay until bouncy and fragrant.',
        midHeat: 38,
        midLabel: 'Low Heat',
        midGuide: 'Drop flame to LOW (22–54°) for a gentle simmer so your Bandung kuah stays golden & crystal clear!',
        fillColor: 0xc2984b,
        particleColors: [0xf7d57a, 0xfffdf7, 0x6ba345],
        callouts: ['BOUNCY BAKSO!', 'CLEAR BROTH!', 'SAVORY STEAM!', 'SIMMERED!'],
        doneTitle: 'Crystal-Clear Cuanki Broth Ready!',
        doneSub: 'Savory garlic-celery broth infused without turning cloudy'
      },
      step4: {
        mode: 'finish',
        vessel: 'plate',
        tool: 'ladle',
        title: 'Precision Broth Pour & Toppings',
        instruction: 'Hold ladle to pour hot Cuanki broth into the Gold Zone, then add the 3 classic Bandung toppings!',
        garnishes: [
          { id: 'pangsit', label: 'Crispy Pangsit', color: 0xe5a224 },
          { id: 'scallion', label: 'Scallion & Celery', color: 0x3b8c4e },
          { id: 'shallots', label: 'Fried Shallots', color: 0xb8522e }
        ],
        fillColor: 0xb88c3e,
        particleColors: [0xf7c957, 0x277a5e, 0xb8522e],
        callouts: ['STEAMING HOT!', 'CRISP PANGSIT!', 'BANDUNG STYLE!'],
        doneTitle: 'Bakso Cuanki Served!',
        doneSub: 'Steaming clear broth topped with crisp pangsit & scallions'
      }
    },

    jamu: {
      id: 'jamu',
      category: 'Traditional Drink',
      name: 'Jamu',
      taste: 'Earthy • Tangy • Herbal Wellness',
      motionType: 'steam',
      rewardName: 'Jamu Kunyit Asam (Herbal Wellness Bottle)',
      origin: 'Yogyakarta & Solo, Central Java',
      pinLabel: '🌿 Jamu',
      dot: { x: 0.585, y: 0.545 },
      labelOffset: { dx: 0, dy: 72 },
      colorHex: '#D98E04',
      colorNum: 0xd98e04,
      badgeClass: 'b-gold',
      iconKey: 'dish-jamu',
      iconPath: 'assets/java/jamu.png',
      realPhotoPath: 'assets/java/real/jamu.jpg',
      story:
        'Recognized by UNESCO as Intangible Cultural Heritage, Javanese Jamu Kunyit Asam brews fresh turmeric, tangy tamarind, ginger, and palm sugar into a golden wellness tonic.',
      themeLink:
        'UNESCO Living Wellness Heritage: Empowers traditional women herbalists (Mbok Jamu) and promotes natural plant-based preventive health.',
      allergen: 'Nut-Free • Dairy-Free • Gluten-Free • Halal • 100% Plant-Based',
      hasWarningAllergen: false,
      allergenShort: 'Jamu: 100% Plant-Based, Nut-Free & Halal',
      exchangeQ:
        '“Jamu is recognized by UNESCO as Indonesia’s living herbal wellness heritage. What traditional herbal tea or tonic does your family drink for health?”',
      callouts: [
        { id: 'tonic', label: 'Golden Turmeric-Tamarind Brew', desc: 'Vibrant natural curcumin from fresh kunyit balanced with refreshing tangy asam jawa.', dot: { x: 46, y: 34 }, pill: { x: 4, y: 16, align: 'left' } },
        { id: 'lemongrass', label: 'Fresh Lemongrass & Ginger', desc: 'Aromatic stalks and warming ginger add soothing citrusy lift to every sip.', dot: { x: 64, y: 20 }, pill: { x: 96, y: 16, align: 'right' } },
        { id: 'turmeric', label: 'Fresh Sliced Turmeric Root', desc: 'Crushed fresh rhizomes release bright golden antioxidants—zero artificial coloring!', dot: { x: 24, y: 74 }, pill: { x: 4, y: 84, align: 'left' } },
        { id: 'tamarind', label: 'Tamarind & Gula Jawa', desc: 'Tangy Javanese tamarind pods and unrefined palm sugar create sweet-sour harmony.', dot: { x: 76, y: 78 }, pill: { x: 96, y: 84, align: 'right' } }
      ],
      ingredients: [
        { id: 'turmeric', name: 'Fresh Turmeric', role: 'Golden curcumin', ok: true, texKey: 'ing-turmeric', imgPath: 'assets/shared/spices/turmeric.png' },
        { id: 'tamarind', name: 'Tamarind (Asam Jawa)', role: 'Refreshing tang', ok: true, texKey: 'ing-tamarind', imgPath: 'assets/shared/spices/tamarind.png' },
        { id: 'ginger', name: 'Fresh Ginger', role: 'Warming wellness', ok: true, texKey: 'ing-ginger', imgPath: 'assets/shared/spices/ginger.png' },
        { id: 'palmsugar', name: 'Gula Jawa', role: 'Natural caramel sweet', ok: true, texKey: 'ing-palmsugar', imgPath: 'assets/shared/spices/palmsugar.png' },
        { id: 'lemongrass', name: 'Lemongrass', role: 'Herbal citrus lift', ok: true, texKey: 'ing-lemongrass', imgPath: 'assets/shared/spices/lemongrass.png' },
        { id: 'garlic', name: 'Garlic', role: 'Savory soup bulb', ok: false, texKey: 'ing-garlic', imgPath: 'assets/shared/spices/garlic.png' },
        { id: 'baksopaste', name: 'Beef & Fish Bakso', role: 'Meatball dough', ok: false, texKey: 'ing-baksopaste', imgPath: 'assets/shared/spices/baksopaste.png' },
        { id: 'banana', name: 'Kepok Banana', role: 'Crispy fruit chip', ok: false, texKey: 'ing-banana', imgPath: 'assets/shared/spices/banana.png' },
        { id: 'chili', name: 'Red Chili', role: 'Spicy sambal heat', ok: false, texKey: 'ing-chili', imgPath: 'assets/shared/spices/chili.png' }
      ],
      stepsLabel: ['Pick Herbs', 'Crush Roots', 'Brew & Infuse', 'Golden Pour'],
      step2: {
        mode: 'pound',
        vessel: 'mortar',
        tool: 'pestle',
        title: 'Rhythm Crush Turmeric & Ginger Roots',
        instruction: 'Tap when the timing ring hits green to crush fresh turmeric & ginger roots and release golden juice!',
        fillColor: 0xe8a81c,
        particleColors: [0xf7c957, 0xd98e04, 0x277a5e],
        callouts: ['CRUSH!', 'GOLDEN JUICE!', 'HERBAL AROMA!', 'FRESH ROOTS!'],
        doneTitle: 'Fresh Turmeric & Ginger Crushed!',
        doneSub: 'Vibrant golden curcumin & warming gingerols unlocked'
      },
      step3: {
        mode: 'steep',
        vessel: 'pot',
        tool: 'spoon',
        title: 'Steep & Infuse Golden Kunyit Asam',
        instruction: 'Ignite gentle simmer & POP rising herbal aroma bubbles as water turns into glowing golden Jamu!',
        flames: true,
        targetHeat: 56,
        heatTolerance: 18,
        targetLabel: 'Med Simmer',
        heatGuide: 'Hold gentle MED simmer (38–74°) and tap the floating aroma bubbles to infuse turmeric, tamarind & Gula Jawa!',
        startFillColor: 0xf2ebd6,
        stageCallouts: ['Steeping Fresh Turmeric...', 'Golden Curcumin Rising!', 'Balanced Kunyit Asam Elixir!'],
        fillColor: 0xd48312,
        particleColors: [0xf7c957, 0xd98e04, 0x8c4b22],
        callouts: ['INFUSING!', 'TANGY ASAM!', 'GOLDEN GLOW!', 'AROMA POP!'],
        doneTitle: 'Golden Jamu Kunyit Asam Ready!',
        doneSub: 'Balanced sweet-tangy herbal tonic brewed cleanly'
      },
      step4: {
        mode: 'finish',
        vessel: 'mug',
        tool: 'ladle',
        title: 'Golden Pour & Herbal Garnish',
        instruction: 'Hold ladle to pour golden Jamu into the Gold Zone, then finish with the 3 herbal accents!',
        garnishes: [
          { id: 'tamarind', label: 'Tamarind Pod', color: 0x7c431e },
          { id: 'turmeric', label: 'Turmeric Slice', color: 0xe8a81c },
          { id: 'lemongrass', label: 'Lemongrass', color: 0x4f9446 }
        ],
        fillColor: 0xd98e04,
        particleColors: [0xf7c957, 0x277a5e, 0xfffdf7],
        callouts: ['GOLDEN POUR!', 'WELLNESS GLOW!', 'SEHAT!'],
        doneTitle: 'Jamu Ready to Enjoy!',
        doneSub: 'Refreshing Javanese herbal tonic poured & garnished'
      }
    },

    keripikpisang: {
      id: 'keripikpisang',
      category: 'Crunchy Snack',
      name: 'Keripik Pisang',
      taste: 'Crispy • Lightly Sweet • Golden',
      motionType: 'crunch',
      rewardName: 'Keripik Pisang (Crispy Golden Banana Chips)',
      origin: 'Malang, East Java',
      pinLabel: '🍌 Keripik Pisang',
      dot: { x: 0.71, y: 0.52 },
      labelOffset: { dx: -6, dy: -66 },
      colorHex: '#175743',
      colorNum: 0x175743,
      badgeClass: 'b-green',
      iconKey: 'dish-keripikpisang',
      iconPath: 'assets/java/keripik-pisang.png',
      realPhotoPath: 'assets/java/real/keripikpisang.jpg',
      wholeKernelFry: true,
      story:
        'Thinly shaved green-ripe Kepok bananas lightly kissed with Javanese sugar-salt glaze and fried golden crisp—a classic East Java artisan oleh-oleh snack.',
      themeLink:
        'Reducing Post-Harvest Fruit Loss: Transforms abundant village Kepok banana harvests into long-lasting, shelf-stable community snacks.',
      allergen: 'Nut-Free • Dairy-Free • Halal • Naturally Gluten-Free (Pure Banana)',
      hasWarningAllergen: false,
      allergenShort: 'Keripik Pisang: Nut-Free, Gluten-Free & Halal',
      exchangeQ:
        '“Indonesian villages turn fresh Kepok bananas into crisp chips so harvests never go to waste. What popular fruit or vegetable chip is loved in your country?”',
      callouts: [
        { id: 'chips', label: 'Wafer-Thin Banana Ribbons', desc: 'Shaved evenly from firm green-ripe Pisang Kepok so every slice fries shatteringly crisp.', dot: { x: 48, y: 34 }, pill: { x: 4, y: 16, align: 'left' } },
        { id: 'glaze', label: 'Light Caramel-Salt Glaze', desc: 'A whisper of cane sugar and sea salt enhances natural banana sweetness without feeling sticky.', dot: { x: 64, y: 36 }, pill: { x: 96, y: 18, align: 'right' } },
        { id: 'kepok', label: 'Local Pisang Kepok', desc: 'Starchy local Kepok bananas hold their golden crunch far better than soft dessert bananas.', dot: { x: 24, y: 78 }, pill: { x: 4, y: 84, align: 'left' } },
        { id: 'basket', label: 'Oil-Drained Crisp Finish', desc: 'Drained briskly right out of the wok so every chip stays light, dry, and golden.', dot: { x: 76, y: 76 }, pill: { x: 96, y: 84, align: 'right' } }
      ],
      ingredients: [
        { id: 'banana', name: 'Kepok Banana Slices', role: 'Crisp starchy base', ok: true, texKey: 'ing-banana', imgPath: 'assets/shared/spices/banana.png' },
        { id: 'sugar', name: 'Cane Sugar', role: 'Light golden glaze', ok: true, texKey: 'ing-sugar', imgPath: 'assets/shared/spices/sugar.png' },
        { id: 'warmspices', name: 'Sea Salt Pinch', role: 'Balances sweetness', ok: true, texKey: 'ing-seasalt', imgPath: 'assets/shared/spices/seasalt.png' },
        { id: 'palmsugar', name: 'Gula Jawa Glaze', role: 'Warm caramel notes', ok: true, texKey: 'ing-palmsugar', imgPath: 'assets/shared/spices/palmsugar.png' },
        { id: 'turmeric', name: 'Fresh Turmeric', role: 'Jamu yellow root', ok: false, texKey: 'ing-turmeric', imgPath: 'assets/shared/spices/turmeric.png' },
        { id: 'garlic', name: 'Garlic', role: 'Savory soup bulb', ok: false, texKey: 'ing-garlic', imgPath: 'assets/shared/spices/garlic.png' },
        { id: 'baksopaste', name: 'Beef & Fish Bakso', role: 'Meatball dough', ok: false, texKey: 'ing-baksopaste', imgPath: 'assets/shared/spices/baksopaste.png' },
        { id: 'tamarind', name: 'Tamarind Pods', role: 'Sour jamu fruit', ok: false, texKey: 'ing-tamarind', imgPath: 'assets/shared/spices/tamarind.png' },
        { id: 'chili', name: 'Red Chili', role: 'Spicy sambal heat', ok: false, texKey: 'ing-chili', imgPath: 'assets/shared/spices/chili.png' }
      ],
      stepsLabel: ['Pick Pantry', 'Slice Thin', 'Golden Chip Fry', 'Drain & Pack'],
      step2: {
        mode: 'slice',
        vessel: 'board',
        tool: 'knife',
        title: 'Precision Slice Kepok Banana Wafers',
        instruction: 'Swipe DOWN or tap briskly on the cutting board to shave firm Kepok banana into paper-thin ribbons!',
        fillColor: 0xf4d87a,
        particleColors: [0xfff2b2, 0xf7c957, 0xfffdf7],
        callouts: ['SLICE!', 'PAPER THIN!', 'EVEN RIBBONS!', 'CRISP CUT!'],
        doneTitle: 'Kepok Banana Wafers Sliced!',
        doneSub: 'Even, paper-thin banana ribbons lightly glazed for golden crunch'
      },
      step3: {
        mode: 'stir',
        vessel: 'wok',
        tool: 'spatula',
        title: 'Flash-Seal → Golden Chip Fry',
        instruction: 'Flash-seal slices on HIGH first to drive off moisture, then drop to MED so natural sugars don’t scorch!',
        flames: true,
        targetHeat: 76,
        heatTolerance: 16,
        targetLabel: 'High Heat',
        heatGuide: 'Start at HIGH heat (60–92°) so banana slices seal crisp immediately without soaking oil.',
        midHeat: 46,
        midLabel: 'Med Heat',
        midGuide: 'Lower flame to MED (30–62°) so banana sugars toast pale-golden & crunchy without turning bitter!',
        fillColor: 0xe6b42e,
        particleColors: [0xffe98a, 0xe5a224, 0xfffdf7],
        callouts: ['FLASH SEAL!', 'CRISPING!', 'GOLDEN CHIPS!', 'SNAP CRUNCH!'],
        doneTitle: 'Fried Golden & Crisp!',
        doneSub: 'Wafer-thin Kepok banana chips toasted pale-golden'
      },
      step4: {
        mode: 'finish',
        vessel: 'pack',
        tool: 'strainer',
        title: 'Kinetic Left-Right Strainer Toss',
        instruction: 'Swipe back-and-forth LEFT ↔ RIGHT rapidly across the basket to drain oil & seal the chips!',
        fillColor: 0xf4cf58,
        particleColors: [0xf7c957, 0x175743, 0xb8522e],
        callouts: ['TOSS LEFT!', 'TOSS RIGHT!', 'CRISP PACK!'],
        doneTitle: 'Oil Drained & Packed!',
        doneSub: 'Light, golden Keripik Pisang ready for the booth'
      }
    }
  }
};
