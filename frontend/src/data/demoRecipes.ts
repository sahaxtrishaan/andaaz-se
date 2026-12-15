import { RecipeManifest } from "@/types/recipe";

function makeStageSvg(title: string, subtitle: string, bgHex: string, panHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <rect width="640" height="360" fill="${bgHex}"/>
    <circle cx="320" cy="175" r="118" fill="#1A1A1A" opacity="0.92"/>
    <circle cx="320" cy="175" r="102" fill="${panHex}"/>
    <rect x="432" y="164" width="120" height="22" rx="11" fill="#1A1A1A"/>
    <text x="32" y="42" font-family="Georgia, serif" font-size="22" fill="#1A1A1A" font-weight="bold">${title}</text>
    <text x="32" y="330" font-family="sans-serif" font-size="15" fill="#1A1A1A">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_RECIPES: RecipeManifest[] = [
  {
    recipe_id: "gajar-halwa-dadi",
    user_id: "demo-family",
    title: {
      english: "Dadi's Winter Gajar ka Halwa",
      roman_transliteration: "Dadi ka Sardi Wala Gajar ka Halwa",
      native_scripts: {
        hi: "दादी का सर्दी वाला गाजर का हलवा",
        bn: "দাদির শীতের গাজরের হালুয়া",
        ta: "பாட்டியின் குளிர்கால கேரட் அல்வா",
        te: "నానమ్మ శీతాకాలపు క్యారెట్ హల్వా",
      },
    },
    detected_languages: ["hi-IN", "en-IN"],
    region_or_cuisine: "North Indian (Awadhi / Punjabi)",
    base_servings: 4,
    source_video_s3_uri: "s3://andaaz-se-media/raw-videos/demo-family/gajar-halwa.mp4",
    steps: [
      {
        step_number: 1,
        timestamp_start_ms: 12000,
        timestamp_end_ms: 48000,
        reference_frame_url: makeStageSvg(
          "Stage 1 · Ghee & Carrot Bhunai",
          "Visual Checkpoint: Carrots turn deep orange-red; raw moisture evaporates",
          "#F6F6DF",
          "#D95D24"
        ),
        reference_frame_s3_uri: "s3://andaaz-se-media/keyframes/gajar-halwa-dadi/frame_0036000ms.jpg",
        vernacular_quote:
          "Kadhai mein thoda sa desi ghee daal ke gajar ko tab tak bhuno jab tak rang gehra na ho jaye.",
        instruction: {
          english:
            "Melt 2 tbsp (30g) desi ghee in a heavy kadhai and sauté 500g grated red carrots until raw moisture evaporates and the color deepens.",
          roman_transliteration:
            "Bhari kadhai mein 2 tbsp (30g) desi ghee garam karein aur 500g kaddukas kiye gajar ko gehra rang aane tak bhunein.",
          native_scripts: {
            hi: "भारी कड़ाही में 2 बड़े चम्मच (30 ग्राम) देसी घी गर्म करें और 500 ग्राम कद्दूकस की हुई लाल गाजर को नमी सूखने और रंग गहरा होने तक भूनें।",
            bn: "ভারী কড়াইতে ২ টেবিল চামচ (৩০ গ্রাম) দেশি ঘি গরম করে ৫০০ গ্রাম গ্রেট করা লাল গাজর কাঁচা গন্ধ যাওয়া ও রং গাঢ় হওয়া পর্যন্ত ভাজুন।",
            ta: "கனமான கடாயில் 2 மேசைக்கரண்டி (30 கிராம்) நெய் உருக்கி, 500 கிராம் துருவிய கேரட்டை ஈரப்பதம் வற்றி நிறம் மாறும் வரை வதக்கவும்.",
            te: "మందపాటి కడాయిలో 2 టేబుల్ స్పూన్లు (30 గ్రా) నెయ్యి వేడి చేసి, 500 గ్రా తురిమిన క్యారెట్‌ను తేమ ఆరి రంగు మారే వరకు వేయించండి.",
          },
        },
        inferred_ingredients: [
          {
            name: "Desi Ghee",
            regional_name: "देसी घी",
            spoken_cue: "thoda sa desi ghee",
            estimated_grams: 30,
            estimated_household_unit: "2 tbsp (1 big ladle pour)",
          },
          {
            name: "Red Carrots (Grated)",
            regional_name: "लाल गाजर",
            spoken_cue: "andaze se gajar",
            estimated_grams: 500,
            estimated_household_unit: "4 medium katoris",
          },
        ],
        visual_checkpoint: {
          description: "Carrots glisten with ghee, shrink by ~25%, and turn vibrant deep orange-red.",
          color_cue: "Deep glossy orange-red",
          texture_cue: "No watery puddle at the base of the kadhai",
          aroma_cue: "Sweet roasted carrot aroma",
        },
        technique_warning: "Keep flame medium-high and stir continuously so carrots do not catch at the bottom.",
      },
      {
        step_number: 2,
        timestamp_start_ms: 52000,
        timestamp_end_ms: 118000,
        reference_frame_url: makeStageSvg(
          "Stage 2 · Milk Reduction & Ghee Separation",
          "Visual Checkpoint: Ghee chhodne tak bhuno — glossy sheen on pan edges",
          "#F6F6DF",
          "#B83B1D"
        ),
        reference_frame_s3_uri: "s3://andaaz-se-media/keyframes/gajar-halwa-dadi/frame_0112000ms.jpg",
        vernacular_quote:
          "Ek katori doodh aur mutthi bhar cheeni daal ke ghee chhodne tak bhuno, phir chutki bhar elaichi.",
        instruction: {
          english:
            "Simmer with 250ml full-fat milk until reduced, add 80g sugar (1/2 katori) and 1/4 tsp crushed green cardamom, then bhuno until ghee separates at the edges.",
          roman_transliteration:
            "250ml full-fat doodh ke saath pakayein, phir 80g cheeni aur 1/4 tsp elaichi daal kar ghee chhodne tak bhunein.",
          native_scripts: {
            hi: "250 मिली फुल-फैट दूध के साथ गाढ़ा होने तक पकाएं, फिर 80 ग्राम चीनी और 1/4 चम्मच इलायची पाउडर डालकर घी छोड़ने तक भूनें।",
            bn: "২৫০ মিলি ফুল-ফ্যাট দুধ দিয়ে ঘন হওয়া পর্যন্ত রান্না করুন, তারপর ৮০ গ্রাম চিনি ও ১/৪ চামচ এলাচ গুঁড়ো দিয়ে ঘি ছাড়া পর্যন্ত কষুন।",
            ta: "250 மி.லி பாலுடன் சேர்த்து சுண்ட வைத்து, 80 கிராம் சர்க்கரை மற்றும் 1/4 தேக்கரண்டி ஏலக்காய் சேர்த்து நெய் பிரியும் வரை கிளறவும்.",
            te: "250 మి.లీ పాలతో ఉడికించి, 80 గ్రా చక్కెర మరియు 1/4 టీస్పూన్ యాలకుల పొడి వేసి నెయ్యి విడిపోయే వరకు వేయించండి.",
          },
        },
        inferred_ingredients: [
          {
            name: "Full-Fat Milk",
            regional_name: "दूध",
            spoken_cue: "ek katori doodh",
            estimated_grams: 250,
            estimated_household_unit: "1 full katori (250 ml)",
          },
          {
            name: "Sugar",
            regional_name: "चीनी",
            spoken_cue: "mutthi bhar cheeni",
            estimated_grams: 80,
            estimated_household_unit: "1/2 katori",
          },
          {
            name: "Cardamom Powder",
            regional_name: "इलायची",
            spoken_cue: "chutki bhar elaichi",
            estimated_grams: 2,
            estimated_household_unit: "1/4 tsp (2 generous pinches)",
          },
        ],
        visual_checkpoint: {
          description: "Milk is completely absorbed; tiny beads of clear ghee glisten along the edges of the halwa.",
          color_cue: "Rich caramelized brick-red",
          texture_cue: "Fudgy, cohesive mass that leaves the sides cleanly",
          aroma_cue: "Warm caramelized milk & cardamom",
        },
        technique_warning: "Lower the flame during the final 3 minutes to prevent sugar from scorching.",
      },
    ],
    macros: {
      base_servings: 4,
      total_calories_kcal: 1120,
      total_protein_g: 16.4,
      total_carbs_g: 142.0,
      total_fat_g: 54.0,
      per_serving_calories_kcal: 280,
      per_serving_protein_g: 4.1,
      per_serving_carbs_g: 35.5,
      per_serving_fat_g: 13.5,
    },
  },
  {
    recipe_id: "aloo-posto-ma",
    user_id: "demo-family",
    title: {
      english: "Ma's Classic Bengali Aloo Posto",
      roman_transliteration: "Ma-er Hater Bangali Aloo Posto",
      native_scripts: {
        hi: "माँ के हाथ का बंगाली आलू पोस्तो",
        bn: "মায়ের হাতের বাঙালি আলু পোস্ত",
        ta: "அம்மாவின் பெங்காலி உருளைக்கிழங்கு கசகசா",
        te: "అమ్మ చేసిన బెంగాలీ ఆలూ పోస్తో",
      },
    },
    detected_languages: ["bn-IN", "en-IN"],
    region_or_cuisine: "East Indian (Bengali)",
    base_servings: 4,
    source_video_s3_uri: "s3://andaaz-se-media/raw-videos/demo-family/aloo-posto.mp4",
    steps: [
      {
        step_number: 1,
        timestamp_start_ms: 8000,
        timestamp_end_ms: 42000,
        reference_frame_url: makeStageSvg(
          "Stage 1 · Kalo Jeera Phoron & Potato Crisp",
          "Visual Checkpoint: Mustard oil smokes lightly; potatoes get golden edges",
          "#F6F6DF",
          "#E6B84C"
        ),
        reference_frame_s3_uri: "s3://andaaz-se-media/keyframes/aloo-posto-ma/frame_0030000ms.jpg",
        vernacular_quote:
          "Koraite ektu shorsher tel gorom kore kalo jeera phoron dao, tarpor samanya holud diye aloo bheje nao.",
        instruction: {
          english:
            "Heat 2 tbsp (28g) mustard oil until smoking point, temper with 1/2 tsp nigella seeds (kalonji), and fry 400g cubed potatoes with a pinch of turmeric.",
          roman_transliteration:
            "Koraite 2 tbsp shorsher tel gorom kore 1/2 tsp kalo jeera phoron din, ebar 400g aloo samanya holud diye bheje nin.",
          native_scripts: {
            hi: "कड़ाही में 2 बड़े चम्मच सरसों का तेल धुआं उठने तक गर्म करें, 1/2 चम्मच कलौंजी का तड़का लगाएं और 400 ग्राम आलू को चुटकी भर हल्दी के साथ भूनें।",
            bn: "কড়াইতে ২ টেবিল চামচ সরষের তেল ধোঁয়া ওঠা পর্যন্ত গরম করে ১/২ চামচ কালোজিরে ফোড়ন দিন, এরপর ৪০০ গ্রাম আলু সামান্য হলুদ দিয়ে ভাজুন।",
            ta: "கடாயில் 2 மேசைக்கரண்டி கடுகு எண்ணெய் சூடாக்கி 1/2 தேக்கரண்டி கருஞ்சீரகம் தாளித்து, 400 கிராம் உருளைக்கிழங்கை மஞ்சளுடன் வதக்கவும்.",
            te: "కడాయిలో 2 టేబుల్ స్పూన్ల ఆవనూనె వేడి చేసి, 1/2 టీస్పూన్ నల్ల జీలకర్ర వేసి, 400 గ్రా బంగాళాదుంపలను చిటికెడు పసుపుతో వేయించండి.",
          },
        },
        inferred_ingredients: [
          {
            name: "Mustard Oil",
            regional_name: "সরষের তেল",
            spoken_cue: "ektu shorsher tel",
            estimated_grams: 28,
            estimated_household_unit: "2 tbsp",
          },
          {
            name: "Potatoes (Cubed)",
            regional_name: "আলু",
            spoken_cue: "andaze aloo",
            estimated_grams: 400,
            estimated_household_unit: "3 medium potatoes",
          },
        ],
        visual_checkpoint: {
          description: "Potatoes develop light golden-brown edges without turning mushy.",
          color_cue: "Pale golden edges",
          texture_cue: "Crisp exterior, 70% cooked inside",
          aroma_cue: "Pungent toasted mustard oil & kalonji",
        },
      },
      {
        step_number: 2,
        timestamp_start_ms: 46000,
        timestamp_end_ms: 92000,
        reference_frame_url: makeStageSvg(
          "Stage 2 · Posto Bata & Final Drizzle",
          "Visual Checkpoint: Creamy white poppy-seed coat clings to potatoes",
          "#F6F6DF",
          "#F2E8C6"
        ),
        reference_frame_s3_uri: "s3://andaaz-se-media/keyframes/aloo-posto-ma/frame_0085000ms.jpg",
        vernacular_quote:
          "Ek mutho posto bata ar du-to kancha lonka diye makha-makha kore namiye upore kancha shorsher tel chhoriye dao.",
        instruction: {
          english:
            "Fold in 60g freshly ground poppy-seed paste (posto bata) and 2 slit green chilies; cook on low until creamy and clinging, then finish with 1 tsp raw mustard oil.",
          roman_transliteration:
            "60g posto bata ar 2-to kancha lonka diye kom aache makha-makha korun, sheshe 1 tsp kancha shorsher tel chhoriye din.",
          native_scripts: {
            hi: "60 ग्राम पिसा हुआ पोस्तो और 2 हरी मिर्च डालकर धीमी आंच पर लटपटा पकाएं, अंत में 1 चम्मच कच्चा सरसों का तेल डालें।",
            bn: "৬০ গ্রাম পোস্ত বাটা ও ২টো কাঁচালঙ্কা দিয়ে কম আঁচে মাখা-মাখা করে রান্না করুন, শেষে ১ চামচ কাঁচা সরষের তেল ছড়িয়ে দিন।",
            ta: "60 கிராம் அரைத்த கசகசா விழுது மற்றும் 2 பச்சை மிளகாய் சேர்த்து குறைந்த தீயில் கிளறி, 1 தேக்கரண்டி பச்சை கடுகு எண்ணெய் சேர்க்கவும்.",
            te: "60 గ్రా రుబ్బిన గసగసాల పేస్ట్, 2 పచ్చిమిర్చి వేసి సన్నని మంటపై ఉడికించి, చివరగా 1 టీస్పూన్ పచ్చి ఆవనూనె చల్లండి.",
          },
        },
        inferred_ingredients: [
          {
            name: "Poppy Seeds (Posto)",
            regional_name: "পোস্ত বাটা",
            spoken_cue: "ek mutho posto bata",
            estimated_grams: 60,
            estimated_household_unit: "4 tbsp soaked & ground",
          },
        ],
        visual_checkpoint: {
          description: "Thick, nutty white coating clings evenly to each potato cube with zero excess water.",
          color_cue: "Creamy ivory-gold",
          texture_cue: "Makha-makha (velvety, clingy)",
          aroma_cue: "Fresh raw mustard oil & green chili",
        },
        technique_warning: "Never over-boil poppy seed paste on high heat or it will split and lose its nutty sweetness.",
      },
    ],
    macros: {
      base_servings: 4,
      total_calories_kcal: 890,
      total_protein_g: 19.2,
      total_carbs_g: 84.8,
      total_fat_g: 53.6,
      per_serving_calories_kcal: 222.5,
      per_serving_protein_g: 4.8,
      per_serving_carbs_g: 21.2,
      per_serving_fat_g: 13.4,
    },
  },
];
