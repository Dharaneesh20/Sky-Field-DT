const ChatHistory = require('../models/ChatHistory');
const { v4: uuidv4 } = require('crypto');

// Bilingual knowledge base
const KB = {
  en: {
    greet: ['Hello! I am SkyField AI assistant. How can I help you with farming today? 🌾',
            'Welcome! Ask me about crops, weather, fertilizers, or pest control.'],
    crop: {
      rice: 'Rice grows best in clayey soil with 150-200cm rainfall. Best season: June-November. Apply urea in 3 splits.',
      wheat: 'Wheat needs cool weather (15-20°C). Sow in November. Apply DAP at sowing + urea at tillering.',
      cotton: 'Cotton suits black soil with good drainage. Space plants 60×90 cm. Apply potash at squaring.',
      tomato: 'Tomatoes need 20-27°C. Use drip irrigation. Apply 19-19-19 NPK weekly through fertigation.',
      onion: 'Onion needs well-drained loamy soil. Stop irrigation 10 days before harvest.',
      maize: 'Maize needs 60-90cm rainfall. Sow at 60×20 cm spacing. Top-dress urea at knee-high stage.',
      groundnut: 'Groundnut needs sandy loam soil. Apply gypsum at peg formation for better yield.',
      sugarcane: 'Sugarcane needs 90-120cm rainfall. Ratoon crop after harvest increases profit.',
    },
    pest: {
      aphid: 'Apply Imidacloprid 17.8% SL @ 0.5 ml/L. Use yellow sticky traps for monitoring.',
      bollworm: 'Install pheromone traps. Spray Spinosad 45% SC @ 0.3 ml/L. Avoid burning crop residue.',
      whitefly: 'Use reflective mulch. Apply neem oil 3% or Acetamiprid 20% SP.',
      fungal: 'Improve drainage. Apply Carbendazim 50% WP or Mancozeb 75% WP at 2g/L.',
      blight: 'Copper oxychloride 50% WP @ 3g/L. Avoid overhead irrigation.',
    },
    fertilizer: {
      npk: 'NPK ratio depends on crop and soil. For most crops: N:P:K = 120:60:60 kg/ha. Get soil tested first.',
      urea: 'Urea provides nitrogen. Apply in 3 splits — at sowing, 21 days, and 45 days after sowing.',
      organic: 'FYM (Farm Yard Manure) @ 10 tonnes/ha improves soil structure and water retention.',
      compost: 'Well-decomposed compost provides slow-release nutrients. Apply 3-4 tonnes/acre.',
    },
    weather: {
      rain: 'Heavy rain: Drain fields immediately. Avoid pesticide spraying. Harvest mature crops urgently.',
      drought: 'Drought: Use micro-irrigation. Apply mulch to conserve moisture. Choose drought-tolerant varieties.',
      heat: 'Heatwave: Irrigate morning/evening. Provide shade nets for vegetables. Avoid transplanting.',
      cold: 'Cold wave: Use polythene tunnels. Apply potash to improve frost tolerance.',
    },
    irrigation: {
      drip: 'Drip irrigation saves 40-60% water. Best for tomato, chilli, onion, and banana.',
      sprinkler: 'Sprinkler suits groundnut, wheat, pulses. Avoid during high wind periods.',
      flood: 'Flood irrigation for rice and sugarcane. Level field properly for uniform water distribution.',
    },
    soil: {
      test: 'Soil testing is free at government labs. Test every 3 years for N, P, K, pH, EC, and organic carbon.',
      ph: 'Ideal pH 6.0-7.5 for most crops. Add lime if acidic (<5.5). Add gypsum if alkaline (>7.5).',
      organic: 'Low organic matter? Add green manure crops like dhaincha or sunhemp before kharif.',
    },
    government: {
      pm_kisan: 'PM-KISAN gives ₹6,000/year in 3 installments. Register at pmkisan.gov.in',
      fasal_bima: 'Pradhan Mantri Fasal Bima Yojana covers crop losses. Premium: 1.5-5% depending on crop.',
      soil_health: 'Soil Health Card scheme provides free soil testing. Visit your local agriculture office.',
    },
    default: "I'm not sure about that. Please ask about crops, fertilizers, pest control, irrigation, or weather. Type 'help' for topics.",
  },
  ta: {
    greet: ['வணக்கம்! நான் SkyField AI உதவியாளர். விவசாயம் பற்றி உதவ தயாராக இருக்கிறேன் 🌾',
            'வரவேற்கிறோம்! பயிர்கள், உரம், பூச்சி கட்டுப்பாடு பற்றி கேளுங்கள்.'],
    crop: {
      rice: 'நெல் களிமண் மண்ணில் சிறப்பாக வளரும். 150-200 செ.மீ மழை தேவை. ஜூன்-நவம்பர் சிறந்த காலம்.',
      wheat: 'கோதுமைக்கு குளிர் காலநிலை (15-20°C) தேவை. நவம்பரில் விதைக்கவும்.',
      cotton: 'பருத்தி கருப்பு மண்ணில் சிறப்பாக வளரும். நல்ல வடிகால் வசதி தேவை.',
      tomato: 'தக்காளிக்கு 20-27°C தேவை. சொட்டு நீர்ப்பாசனம் சிறந்தது.',
    },
    pest: {
      aphid: 'இமிடாக்லோப்ரிட் 0.5 மில்லி/லிட்டர் தெளிக்கவும். மஞ்சள் பசை பொறி வைக்கவும்.',
      fungal: 'கார்பெண்டாசிம் 2 கிராம்/லிட்டர் தெளிக்கவும். வடிகால் சரிபார்க்கவும்.',
    },
    fertilizer: {
      npk: 'NPK விகிதம் பயிர் மற்றும் மண்ணைப் பொறுத்து மாறும். மண் பரிசோதனை செய்யுங்கள்.',
      urea: 'யூரியா தழைச்சத்து அளிக்கிறது. 3 தவணைகளில் இடவும்.',
      organic: 'தொழு உரம் 10 டன்/ஹெக்டேர் மண்ணின் தரத்தை மேம்படுத்தும்.',
    },
    weather: {
      rain: 'அதிக மழை: உடனடியாக வடிகால் ஏற்படுத்துங்கள். மருந்து தெளிக்க வேண்டாம்.',
      drought: 'வறட்சி: நுண் நீர்ப்பாசனம் பயன்படுத்துங்கள். மல்ச் போட்டு ஈரப்பதம் காக்கவும்.',
    },
    default: 'புரியவில்லை. பயிர்கள், உரம், பூச்சி கட்டுப்பாடு, நீர்ப்பாசனம் பற்றி கேளுங்கள்.',
  },
};

const detectIntent = (message, lang) => {
  const m = message.toLowerCase();
  if (/hello|hi|help|vanakkam|வணக்கம்/.test(m)) return 'greet';
  if (/rice|wheat|cotton|sugarcane|maize|groundnut|tomato|onion|நெல்|கோதுமை|பருத்தி|தக்காளி/.test(m)) return 'crop';
  if (/pest|aphid|bollworm|whitefly|fungal|blight|பூச்சி/.test(m)) return 'pest';
  if (/fertilizer|npk|urea|dap|organic|compost|உரம்/.test(m)) return 'fertilizer';
  if (/rain|drought|heat|cold|wind|weather|மழை|வறட்சி/.test(m)) return 'weather';
  if (/irrigation|drip|sprinkler|flood|நீர்ப்பாசனம்/.test(m)) return 'irrigation';
  if (/soil|ph|test|மண்/.test(m)) return 'soil';
  if (/government|scheme|pm.kisan|fasal|subsidy|திட்டம்/.test(m)) return 'government';
  return 'default';
};

const getResponse = (message, lang = 'en') => {
  const intent = detectIntent(message, lang);
  const kb = KB[lang] || KB.en;
  const section = kb[intent];

  if (!section) return kb.default;
  if (Array.isArray(section)) return section[Math.floor(Math.random() * section.length)];
  if (typeof section === 'string') return section;

  // Sub-intent matching for nested objects
  const m = message.toLowerCase();
  for (const key of Object.keys(section)) {
    if (m.includes(key)) return section[key];
  }

  // Return all sub-topics as a menu
  return Object.values(section)[0] || kb.default;
};

// @route POST /api/chat/message
const sendMessage = async (req, res) => {
  try {
    const { message, sessionId, language = 'en' } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message cannot be empty' });
    }

    const sid = sessionId || `${req.user._id}-${Date.now()}`;
    const botResponse = getResponse(message, language);
    const intent = detectIntent(message, language);

    // Save chat to DB
    let chat = await ChatHistory.findOne({ userId: req.user._id, sessionId: sid });
    if (!chat) {
      chat = new ChatHistory({ userId: req.user._id, sessionId: sid, language });
    }
    chat.messages.push({ role: 'user', content: message, intent });
    chat.messages.push({ role: 'bot', content: botResponse, intent });
    await chat.save();

    res.json({
      success: true,
      data: {
        sessionId: sid,
        userMessage: message,
        botResponse,
        intent,
        language,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/chat/history
const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;
    const filter = { userId: req.user._id };
    if (sessionId) filter.sessionId = sessionId;

    const history = await ChatHistory.find(filter).sort({ updatedAt: -1 }).limit(5);
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { sendMessage, getChatHistory };
