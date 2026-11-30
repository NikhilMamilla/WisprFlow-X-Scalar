// One string per key, in Hindi (hi), Hinglish (hinglish, Roman script) and Telugu (te).
// Every user-facing string lives here: screens must not hardcode their own text.
// English lives in ./english.ts, keyed identically, so this file stays the three
// Indian-language dictionary and the two never drift (a test checks both sides).
// Telugu entries are marked // NEEDS NATIVE TELUGU REVIEW and are written to be
// simple and conversational; a missing Telugu string falls back to Hindi, never
// to English.
import type { LanguageCode } from '../core/dialog'
import { ENGLISH } from './english'

export type StringLang = 'hi' | 'te' | 'hinglish' | 'en'
type Entry = { hi: string; te?: string; hinglish: string }

export const STRINGS: Record<string, Entry> = {
  welcome: {
    hinglish: 'Haq Bolo mein aapka swaagat hai. Apni kahani bataiye: aap kya kaam karte hain, ghar mein kitne log hain. Jab ready ho, mic dabaiye.',
    hi: 'हक़ बोलो में आपका स्वागत है। अपनी कहानी बताइए: आप क्या काम करते हैं, घर में कितने लोग हैं। जब तैयार हों, माइक दबाइए।',
    te: 'హక్ బోలోకి స్వాగతం. మీ గురించి చెప్పండి: మీరు ఏమి పని చేస్తారు, ఇంట్లో ఎంత మంది ఉన్నారు. సిద్ధంగా ఉన్నప్పుడు మైక్ నొక్కండి.', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- story screen ---
  eyebrow_story: { hinglish: 'Your story', hi: 'आपकी कहानी', te: 'మీ కథ' }, // NEEDS NATIVE TELUGU REVIEW
  story_prompt: {
    hinglish: 'Apni kahani bataiye — aap kya kaam karte hain, ghar mein kitne log hain.',
    hi: 'अपनी कहानी बताइए — आप क्या काम करते हैं, घर में कितने लोग हैं।',
    te: 'మీ కథ చెప్పండి — మీరు ఏమి పని చేస్తారు, ఇంట్లో ఎంత మంది ఉన్నారు.', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- numbers read back before use ---
  readback_age: {
    hinglish: 'Maine suna aapki umar {value} saal hai. Sahi hai?',
    hi: 'मैंने सुना आपकी उम्र {value} साल है। सही है?',
    te: 'మీ వయస్సు {value} సంవత్సరాలు అని విన్నాను. సరైనదా?', // NEEDS NATIVE TELUGU REVIEW
  },
  readback_income: {
    hinglish: 'Maine suna aapki mahine ki income {value} rupaye hai. Sahi hai?',
    hi: 'मैंने सुना आपकी महीने की आय {value} रुपये है। सही है?',
    te: 'మీ నెల ఆదాయం {value} రూపాయలు అని విన్నాను. సరైనదా?', // NEEDS NATIVE TELUGU REVIEW
  },
  readback_income_roughly: {
    hinglish: 'Maine suna aapki mahine ki income roughly {value} rupaye hai. Sahi hai?',
    hi: 'मैंने सुना आपकी महीने की आय लगभग {value} रुपये है। सही है?',
    te: 'మీ నెల ఆదాయం సుమారు {value} రూపాయలు అని విన్నాను. సరైనదా?', // NEEDS NATIVE TELUGU REVIEW
  },
  ask_again_age: {
    hinglish: 'Theek hai, dobara bataiye: aapki umar kitne saal hai?',
    hi: 'ठीक है, दोबारा बताइए: आपकी उम्र कितने साल है?',
    te: 'సరే, మళ్ళీ చెప్పండి: మీ వయస్సు ఎంత?', // NEEDS NATIVE TELUGU REVIEW
  },
  ask_again_monthly_income: {
    hinglish: 'Theek hai, dobara bataiye: mahine mein kitna kamate hain?',
    hi: 'ठीक है, दोबारा बताइए: महीने में कितना कमाते हैं?',
    te: 'సరే, మళ్ళీ చెప్పండి: నెలకు ఎంత సంపాదిస్తారు?', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- follow-up questions ---
  followup_has_bank_account: {
    hinglish: 'Kya aapka apna bank account hai, aapke naam par?',
    hi: 'क्या आपका अपना बैंक खाता है, आपके नाम पर?',
    te: 'మీ పేరు మీద మీ సొంత బ్యాంక్ ఖాతా ఉందా?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_worked_90_days_construction: {
    hinglish: 'Pichhle 12 mahine mein building ya construction ka kaam 90 din ya zyada kiya hai?',
    hi: 'पिछले 12 महीनों में क्या आपने 90 दिन या ज़्यादा भवन या निर्माण का काम किया है?',
    te: 'గత 12 నెలల్లో భవనం లేదా నిర్మాణ పని 90 రోజులు లేదా ఎక్కువ చేశారా?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_has_aadhaar: {
    hinglish: 'Kya aapke paas Aadhaar card hai?',
    hi: 'क्या आपके पास आधार कार्ड है?',
    te: 'మీ దగ్గర ఆధార్ కార్డు ఉందా?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_in_epf_esic_nps: {
    hinglish: 'Kya aapki tankhwah se koi company PF ya ESIC katti hai?',
    hi: 'क्या आपकी तनख़्वाह से कोई कंपनी पीएफ़ या ईएसआईसी काटती है?',
    te: 'మీ జీతం నుండి కంపెనీ పీఎఫ్ లేదా ఈఎస్ఐసీ కడుతుందా?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_pays_income_tax: {
    hinglish: 'Kya aap income tax bharte hain?',
    hi: 'क्या आप इनकम टैक्स भरते हैं?',
    te: 'మీరు ఇన్‌కమ్ ట్యాక్స్ కడతారా?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_urban_or_rural: {
    hinglish: 'Kya aap shahar mein rehte hain?',
    hi: 'क्या आप शहर में रहते हैं?',
    te: 'మీరు పట్నంలో నివసిస్తారా?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_age: {
    hinglish: 'Aapki umar kitne saal hai?',
    hi: 'आपकी उम्र कितने साल है?',
    te: 'మీ వయస్సు ఎంత?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_monthly_income: {
    hinglish: 'Aap mahine mein kitna kamate hain?',
    hi: 'आप महीने में कितना कमाते हैं?',
    te: 'మీరు నెలకు ఎంత సంపాదిస్తారు?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_state: {
    hinglish: 'Aap kis state mein rehte hain?',
    hi: 'आप किस राज्य में रहते हैं?',
    te: 'మీరు ఏ రాష్ట్రంలో నివసిస్తున్నారు?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_place_name: {
    hinglish: 'Aap kis shahar ya gaon mein rehte hain?',
    hi: 'आप किस शहर या गाँव में रहते हैं?',
    te: 'మీరు ఏ నగరం లేదా గ్రామంలో నివసిస్తున్నారు?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_district: {
    hinglish: 'Aap kis district mein rehte hain?',
    hi: 'आप किस ज़िले में रहते हैं?',
    te: 'మీరు ఏ జిల్లాలో నివసిస్తున్నారు?', // NEEDS NATIVE TELUGU REVIEW
  },
  followup_occupation: {
    hinglish: 'Aap kaun sa kaam karte hain?',
    hi: 'आप कौन सा काम करते हैं?',
    te: 'మీరు ఏ పని చేస్తారు?', // NEEDS NATIVE TELUGU REVIEW
  },
  ask_occupation_open: {
    hinglish: 'Aap kya kaam karte hain?',
    hi: 'आप क्या काम करते हैं?',
    te: 'మీరు ఏమి పని చేస్తారు?', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- result statuses ---
  // Unverified rules must never read as a guarantee: see status_possible_confirm.
  status_qualifies: { hinglish: 'Aap qualify karte hain', hi: 'आप योग्य हैं', te: 'మీరు అర్హులు' }, // NEEDS NATIVE TELUGU REVIEW
  status_possible_confirm: {
    hinglish: 'Ho sakta hai — office mein confirm kariye',
    hi: 'हो सकता है — कार्यालय में पुष्टि करें',
    te: 'అవకాశం ఉంది — కార్యాలయంలో నిర్ధారించండి', // NEEDS NATIVE TELUGU REVIEW
  },
  status_maybe: {
    hinglish: 'Shayad, kuch jaankari aur chahiye',
    hi: 'शायद, कुछ जानकारी और चाहिए',
    te: 'బహుశా, మరికొంత సమాచారం కావాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  status_do_this_first: {
    hinglish: 'Pehle yeh kariye',
    hi: 'पहले यह करिए',
    te: 'మొదట ఇది చేయండి', // NEEDS NATIVE TELUGU REVIEW
  },
  status_not_eligible: {
    hinglish: 'Aapke jawab ke hisaab se abhi eligible nahi',
    hi: 'आपके जवाब के हिसाब से अभी योग्य नहीं',
    te: 'మీ జవాబుల ప్రకారం ఇప్పుడు అర్హులు కాదు', // NEEDS NATIVE TELUGU REVIEW
  },
  status_not_needed: {
    hinglish: 'Zaroorat nahi, aapke paas pehle se hai',
    hi: 'ज़रूरत नहीं, आपके पास पहले से है',
    te: 'అవసరం లేదు, మీకు ఇప్పటికే ఉంది', // NEEDS NATIVE TELUGU REVIEW
  },
  status_unlocks_after: { hinglish: 'Baad mein', hi: 'बाद में', te: 'తర్వాత' }, // NEEDS NATIVE TELUGU REVIEW
  status_not_applicable: {
    hinglish: 'Aapke liye lagu nahi',
    hi: 'आपके लिए लागू नहीं',
    te: 'మీకు వర్తించదు', // NEEDS NATIVE TELUGU REVIEW
  },
  results_line: { hinglish: '{scheme}: {status}.', hi: '{scheme}: {status}।', te: '{scheme}: {status}.' },
  results_summary_header: {
    hinglish: 'Yeh hai aapka natija:',
    hi: 'यह है आपका नतीजा:',
    te: 'ఇది మీ ఫలితం:', // NEEDS NATIVE TELUGU REVIEW
  },
  results_summary: {
    hinglish: 'Aapka natija taiyaar hai. Neeche dekhiye.',
    hi: 'आपका नतीजा तैयार है। नीचे देखिए।',
    te: 'మీ ఫలితం సిద్ధంగా ఉంది. కింద చూడండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  results_trust_note: {
    hinglish: 'Yeh shuruaati jaankari hai, sarkar ka faisla nahi. Har scheme office mein confirm kariye.',
    hi: 'यह शुरुआती जानकारी है, सरकार का फैसला नहीं। हर योजना कार्यालय में पुष्टि करें।',
    te: 'ఇది ప్రాథమిక సమాచారం, ప్రభుత్వ నిర్ణయం కాదు. ప్రతి పథకాన్ని కార్యాలయంలో నిర్ధారించుకోండి.', // NEEDS NATIVE TELUGU REVIEW
  },

  results_heading_do_first: {
    hinglish: 'Pehle yeh kariye',
    hi: 'पहले यह करिए',
    te: 'మొదట ఇది చేయండి', // NEEDS NATIVE TELUGU REVIEW
  },
  results_heading_qualify: {
    hinglish: 'In schemes ke liye aap aa sakte hain',
    hi: 'इन योजनाओं के लिए आप आ सकते हैं',
    te: 'ఈ పథకాలకు మీరు అర్హులు కావచ్చు', // NEEDS NATIVE TELUGU REVIEW
  },
  results_heading_unlocks_after: {
    hinglish: 'Yeh iske baad unlock hoga',
    hi: 'यह इसके बाद अनलॉक होगा',
    te: 'ఇది తర్వాత అందుబాటులోకి వస్తుంది', // NEEDS NATIVE TELUGU REVIEW
  },
  results_heading_maybe: {
    hinglish: 'Shayad — aur jaankari chahiye',
    hi: 'शायद — और जानकारी चाहिए',
    te: 'బహుశా — మరికొంత సమాచారం కావాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  results_heading_not_eligible: {
    hinglish: 'Aapke jawab ke hisaab se abhi eligible nahi',
    hi: 'आपके जवाब के हिसाब से अभी योग्य नहीं',
    te: 'మీ జవాబుల ప్రకారం ఇప్పుడు అర్హులు కాదు', // NEEDS NATIVE TELUGU REVIEW
  },
  results_cta_sheet: {
    hinglish: 'Sheet dekhiye',
    hi: 'सूची देखिए',
    te: 'షీట్ చూడండి', // NEEDS NATIVE TELUGU REVIEW
  },
  needs_prerequisite_reason: {
    hinglish: 'Pehle {scheme} banayein, phir yeh unlock ho jaayega.',
    hi: 'पहले {scheme} बनाएं, फिर यह अनलॉक हो जाएगा।',
    te: 'మొదట {scheme} చేయండి, తర్వాత ఇది అందుబాటులోకి వస్తుంది.', // NEEDS NATIVE TELUGU REVIEW
  },
  needs_info_reason: { hinglish: 'Abhi pata nahi: {fields}', hi: 'अभी पता नहीं: {fields}', te: 'ఇంకా తెలియదు: {fields}' }, // NEEDS NATIVE TELUGU REVIEW

  // Names for the profile fields a result can still be missing.
  field_age: { hinglish: 'age', hi: 'उम्र', te: 'వయస్సు' }, // NEEDS NATIVE TELUGU REVIEW
  field_monthly_income: { hinglish: 'monthly income', hi: 'महीने की आय', te: 'నెల ఆదాయం' }, // NEEDS NATIVE TELUGU REVIEW
  field_occupation: { hinglish: 'work', hi: 'काम', te: 'పని' }, // NEEDS NATIVE TELUGU REVIEW
  field_urban_or_rural: { hinglish: 'city or village', hi: 'शहर या गांव', te: 'పట్నం లేదా గ్రామం' }, // NEEDS NATIVE TELUGU REVIEW
  field_has_bank_account: { hinglish: 'bank account', hi: 'बैंक खाता', te: 'బ్యాంక్ ఖాతా' }, // NEEDS NATIVE TELUGU REVIEW
  field_worked_90_days_construction: { hinglish: '90 days of construction work', hi: '90 दिन निर्माण कार्य', te: '90 రోజుల నిర్మాణ పని' }, // NEEDS NATIVE TELUGU REVIEW
  field_has_aadhaar: { hinglish: 'Aadhaar card', hi: 'आधार कार्ड', te: 'ఆధార్ కార్డు' }, // NEEDS NATIVE TELUGU REVIEW
  field_in_epf_esic_nps: { hinglish: 'PF/ESIC/NPS', hi: 'पीएफ़/ईएसआईसी/एनपीएस', te: 'పీఎఫ్/ఈఎస్ఐసీ/ఎన్‌పీఎస్' }, // NEEDS NATIVE TELUGU REVIEW
  field_pays_income_tax: { hinglish: 'income tax', hi: 'इनकम टैक्स', te: 'ఇన్‌కమ్ ట్యాక్స్' }, // NEEDS NATIVE TELUGU REVIEW
  field_state: { hinglish: 'state', hi: 'राज्य', te: 'రాష్ట్రం' }, // NEEDS NATIVE TELUGU REVIEW
  field_district: { hinglish: 'district', hi: 'ज़िला', te: 'జిల్లా' }, // NEEDS NATIVE TELUGU REVIEW
  link_source: { hinglish: 'Source', hi: 'स्रोत', te: 'మూలం' }, // NEEDS NATIVE TELUGU REVIEW
  checked_on: { hinglish: 'Checked on', hi: 'जाँच की तारीख', te: 'తనిఖీ తేదీ' }, // NEEDS NATIVE TELUGU REVIEW
  badge_unverified: {
    hinglish: 'Rules not fully verified — confirm at the office',
    hi: 'नियम पूरी तरह सत्यापित नहीं हैं — कार्यालय में पुष्टि करें',
    te: 'నియమాలు పూర్తిగా ధృవీకరించబడలేదు — కార్యాలయంలో నిర్ధారించండి', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- rule failure reasons ---
  rule_age_min: {
    hinglish: 'umar {actual} hai, kam se kam {expected} chahiye',
    hi: 'उम्र {actual} है, कम से कम {expected} चाहिए',
    te: 'వయస్సు {actual}, కనీసం {expected} ఉండాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_age_max: {
    hinglish: 'umar {actual} hai, zyada se zyada {expected} chahiye',
    hi: 'उम्र {actual} है, अधिकतम {expected} चाहिए',
    te: 'వయస్సు {actual}, గరిష్ఠంగా {expected} ఉండాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_income_max_monthly: {
    hinglish: 'mahine ki income {actual} hai, zyada se zyada {expected} honi chahiye',
    hi: 'महीने की आय {actual} है, अधिकतम {expected} होनी चाहिए',
    te: 'నెల ఆదాయం {actual}, గరిష్ఠంగా {expected} ఉండాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_occupation_in: {
    hinglish: 'yeh kaam is scheme mein nahi aata',
    hi: 'यह काम इस योजना में नहीं आता',
    te: 'మీ పని ఈ పథకంలో రాదు', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_urban_only: {
    hinglish: 'aap gaon mein rehte hain, yeh scheme shahar ke liye hai',
    hi: 'आप गांव में रहते हैं, यह योजना शहर के लिए है',
    te: 'మీరు గ్రామంలో ఉంటారు, ఈ పథకం పట్నం వారికి', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_not_pays_income_tax: {
    hinglish: 'aap income tax bharte hain',
    hi: 'आप इनकम टैक्स भरते हैं',
    te: 'మీరు ఇన్‌కమ్ ట్యాక్స్ కడతారు', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_not_in_epf_esic_nps: {
    hinglish: 'aap PF/ESIC/NPS mein hain',
    hi: 'आप पीएफ़/ईएसआईसी/एनपीएस में हैं',
    te: 'మీరు పీఎఫ్/ఈఎస్ఐసీ/ఎన్‌పీఎస్‌లో ఉన్నారు', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_requires_has_aadhaar: { hinglish: 'Aadhaar card nahi hai', hi: 'आधार कार्ड नहीं है', te: 'ఆధార్ కార్డు లేదు' }, // NEEDS NATIVE TELUGU REVIEW
  rule_requires_worked_90_days_construction: {
    hinglish: '90 din construction kaam pichhle 12 mahine mein nahi hua',
    hi: 'पिछले 12 महीनों में 90 दिन निर्माण कार्य नहीं हुआ',
    te: 'గత 12 నెలల్లో 90 రోజుల నిర్మాణ పని లేదు', // NEEDS NATIVE TELUGU REVIEW
  },
  rule_requires_has_bank_account: {
    hinglish: 'apna bank account nahi hai',
    hi: 'अपना बैंक खाता नहीं है',
    te: 'మీ పేరు మీద బ్యాంక్ ఖాతా లేదు', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- printed sheet ---
  eyebrow_sheet: { hinglish: 'Your sheet', hi: 'आपकी सूची', te: 'మీ షీట్' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_title: { hinglish: 'Aapki scheme sheet', hi: 'आपकी योजना सूची', te: 'మీ పథకాల షీట్' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_documents_heading: { hinglish: 'Saath le jaayein', hi: 'साथ ले जाएं', te: 'వెంట తీసుకెళ్లండి' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_age_label: { hinglish: 'Age', hi: 'उम्र', te: 'వయస్సు' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_occupation_label: { hinglish: 'Occupation', hi: 'काम', te: 'పని' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_location_label: { hinglish: 'Place', hi: 'जगह', te: 'ప్రాంతం' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_note_unverified: {
    hinglish: 'Kuch schemes ke niyam abhi poore verify nahi hue. Wahan confirm kariye.',
    hi: 'कुछ योजनाओं के नियम अभी पूरे सत्यापित नहीं हुए। वहां पुष्टि करें।',
    te: 'కొన్ని పథకాల నియమాలు ఇంకా పూర్తిగా ధృవీకరించబడలేదు. అక్కడ నిర్ధారించుకోండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  sheet_footer: {
    hinglish: 'Haq Bolo dwara taiyaar. Yeh application nahi hai. Ise CSC ya labour office le jaayein.',
    hi: 'हक़ बोलो द्वारा तैयार। यह आवेदन नहीं है। इसे सीएससी या श्रम कार्यालय ले जाएं।',
    te: 'హక్ బోలో ద్వారా తయారు చేయబడింది. ఇది దరఖాస్తు కాదు. దీన్ని సీఎస్సీ లేదా కార్మిక కార్యాలయానికి తీసుకెళ్లండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  print_label: { hinglish: 'Print', hi: 'प्रिंट करें', te: 'ప్రింట్ చేయండి' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_details_heading: { hinglish: 'Aapki jaankari', hi: 'आपकी जानकारी', te: 'మీ వివరాలు' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_schemes_heading: { hinglish: 'Yeh schemes', hi: 'ये योजनाएं', te: 'ఈ పథకాలు' }, // NEEDS NATIVE TELUGU REVIEW
  sheet_not_told: { hinglish: 'Bataya nahi', hi: 'बताया नहीं', te: 'చెప్పలేదు' }, // NEEDS NATIVE TELUGU REVIEW
  results_docs_toggle: { hinglish: 'Kya le jaana hai', hi: 'क्या ले जाना है', te: 'ఏమి తీసుకెళ్లాలి' }, // NEEDS NATIVE TELUGU REVIEW
  results_not_eligible_toggle: {
    hinglish: 'Abhi eligible nahi ({n})',
    hi: 'अभी योग्य नहीं ({n})',
    te: 'ఇప్పుడు అర్హులు కాదు ({n})', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- about ---
  app_about_link: { hinglish: 'About', hi: 'जानकारी', te: 'గురించి' }, // NEEDS NATIVE TELUGU REVIEW
  eyebrow_about: { hinglish: 'About', hi: 'जानकारी', te: 'గురించి' }, // NEEDS NATIVE TELUGU REVIEW
  about_title: { hinglish: 'Haq Bolo ke baare mein', hi: 'हक़ बोलो के बारे में', te: 'హక్ బోలో గురించి' }, // NEEDS NATIVE TELUGU REVIEW
  about_honesty_schemes: {
    hinglish: 'Yeh list haath se bani hai aur abhi sirf 7 schemes ko dekhti hai (6 poore India ke, 1 Telangana ka). Poori list nahi hai.',
    hi: 'यह सूची हाथ से बनी है और अभी केवल 7 योजनाओं को देखती है (6 पूरे भारत की, 1 तेलंगाना की)। पूरी सूची नहीं है।',
    te: 'ఈ జాబితా చేతితో తయారు చేసినది, ప్రస్తుతం 7 పథకాలను మాత్రమే చూస్తుంది (6 దేశవ్యాప్తం, 1 తెలంగాణది). పూర్తి జాబితా కాదు.', // NEEDS NATIVE TELUGU REVIEW
  },
  about_honesty_decision: {
    hinglish: 'Yeh sirf margdarshan hai, sarkar ka faisla nahi. Office jaakar confirm kariye.',
    hi: 'यह केवल मार्गदर्शन है, सरकार का फैसला नहीं। कार्यालय जाकर पुष्टि करें।',
    te: 'ఇది కేవలం మార్గదర్శనం, ప్రభుత్వ నిర్ణయం కాదు. కార్యాలయంలో నిర్ధారించుకోండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  about_honesty_voice: {
    hinglish: 'Aapki awaaz aapke browser ki speech service se samjhi jaati hai. Matching is app mein plain rules se hoti hai; koi AI model aapki kahani nahi padhta. Hamare server par kuch store nahi hota.',
    hi: 'आपकी आवाज़ आपके ब्राउज़र की स्पीच सेवा से समझी जाती है। मिलान इस ऐप में सरल नियमों से होता है; कोई AI मॉडल आपकी कहानी नहीं पढ़ता। हमारे सर्वर पर कुछ स्टोर नहीं होता।',
    te: 'మీ మాటను మీ బ్రౌజర్ స్పీచ్ సేవ అర్థం చేసుకుంటుంది. పథకాల సరిపోలిక ఈ యాప్‌లో సాధారణ నియమాలతో జరుగుతుంది; ఏ AI మోడల్ మీ కథను చదవదు. మా సర్వర్‌లో ఏమీ నిల్వ చేయబడదు.', // NEEDS NATIVE TELUGU REVIEW
  },
  back_label: { hinglish: 'Back', hi: 'वापस', te: 'వెనుకకు' }, // NEEDS NATIVE TELUGU REVIEW

  // --- labels for profile values ---
  label_occupation_street_vendor: {
    hinglish: 'Thela / Rehdi vendor',
    hi: 'ठेला / रेहड़ी विक्रेता',
    te: 'తోపుడు బండి / వీధి వ్యాపారి', // NEEDS NATIVE TELUGU REVIEW
  },
  label_occupation_construction_worker: {
    hinglish: 'Construction mazdoor',
    hi: 'निर्माण मज़दूर',
    te: 'నిర్మాణ కార్మికుడు', // NEEDS NATIVE TELUGU REVIEW
  },
  label_occupation_delivery_rider: {
    hinglish: 'Delivery rider',
    hi: 'डिलीवरी राइडर',
    te: 'డెలివరీ రైడర్', // NEEDS NATIVE TELUGU REVIEW
  },
  label_occupation_domestic_worker: {
    hinglish: 'Ghar ka kaam karne waale',
    hi: 'घर का काम करने वाले',
    te: 'ఇంటి పని చేసేవారు', // NEEDS NATIVE TELUGU REVIEW
  },
  label_occupation_other: { hinglish: 'Doosra kaam', hi: 'दूसरा काम', te: 'ఇతర పని' }, // NEEDS NATIVE TELUGU REVIEW
  label_urban: { hinglish: 'Shahar', hi: 'शहर', te: 'పట్నం' }, // NEEDS NATIVE TELUGU REVIEW
  label_rural: { hinglish: 'Gaon', hi: 'गांव', te: 'గ్రామం' }, // NEEDS NATIVE TELUGU REVIEW
  label_yes: { hinglish: 'Haan', hi: 'हां', te: 'అవును' }, // NEEDS NATIVE TELUGU REVIEW
  label_no: { hinglish: 'Nahi', hi: 'नहीं', te: 'కాదు' }, // NEEDS NATIVE TELUGU REVIEW

  quick_vendor: { hinglish: 'Thela / Rehdi', hi: 'ठेला / रेहड़ी', te: 'తోపుడు బండి' }, // NEEDS NATIVE TELUGU REVIEW
  quick_construction: { hinglish: 'Construction', hi: 'निर्माण', te: 'నిర్మాణం' }, // NEEDS NATIVE TELUGU REVIEW
  quick_delivery: { hinglish: 'Delivery', hi: 'डिलीवरी', te: 'డెలివరీ' }, // NEEDS NATIVE TELUGU REVIEW
  quick_other: { hinglish: 'Doosra', hi: 'दूसरा', te: 'ఇతర' }, // NEEDS NATIVE TELUGU REVIEW

  chip_age: { hinglish: 'Umar', hi: 'उम्र', te: 'వయస్సు' }, // NEEDS NATIVE TELUGU REVIEW
  chip_income: { hinglish: 'Aamdani', hi: 'आमदनी', te: 'ఆదాయం' }, // NEEDS NATIVE TELUGU REVIEW
  chip_month_suffix: { hinglish: '/mahina', hi: '/महीना', te: '/నెల' }, // NEEDS NATIVE TELUGU REVIEW
  chip_dependants: { hinglish: 'Parivar', hi: 'परिवार', te: 'కుటుంబం' }, // NEEDS NATIVE TELUGU REVIEW
  chip_state: { hinglish: 'Rajya', hi: 'राज्य', te: 'రాష్ట్రం' }, // NEEDS NATIVE TELUGU REVIEW
  chip_city_town: { hinglish: 'Shahar/Gaon', hi: 'शहर/गाँव', te: 'నగరం/గ్రామం' }, // NEEDS NATIVE TELUGU REVIEW
  chip_district: { hinglish: 'Zila', hi: 'ज़िला', te: 'జిల్లా' }, // NEEDS NATIVE TELUGU REVIEW
  chip_occupation: { hinglish: 'Kaam', hi: 'काम', te: 'పని' }, // NEEDS NATIVE TELUGU REVIEW
  chip_place: { hinglish: 'Jagah', hi: 'जगह', te: 'ప్రాంతం' }, // NEEDS NATIVE TELUGU REVIEW
  chip_bank: { hinglish: 'Bank account', hi: 'बैंक खाता', te: 'బ్యాంక్ ఖాతా' }, // NEEDS NATIVE TELUGU REVIEW
  chip_aadhaar: { hinglish: 'Aadhaar', hi: 'आधार', te: 'ఆధార్' }, // NEEDS NATIVE TELUGU REVIEW
  chip_epf_esic: { hinglish: 'PF/ESIC', hi: 'पीएफ़/ईएसआईसी', te: 'పీఎఫ్/ఈఎస్ఐసీ' }, // NEEDS NATIVE TELUGU REVIEW
  chip_income_tax: { hinglish: 'Income tax', hi: 'इनकम टैक्स', te: 'ఇన్‌కమ్ ట్యాక్స్' }, // NEEDS NATIVE TELUGU REVIEW
  chip_construction_90: {
    hinglish: 'Construction ke 90+ din',
    hi: 'निर्माण के 90+ दिन',
    te: 'నిర్మాణంలో 90+ రోజులు', // NEEDS NATIVE TELUGU REVIEW
  },
  location_unknown: {
    hinglish: 'Yeh jagah samajh nahi aayi. Rajya ya zile ka naam phir se boliye, ya neeche type kariye.',
    hi: 'यह जगह समझ नहीं आई। राज्य या ज़िले का नाम फिर से बोलिए, या नीचे टाइप करें।',
    te: 'ఈ ప్రాంతం అర్థం కాలేదు. రాష్ట్రం లేదా జిల్లా పేరు మళ్ళీ చెప్పండి, లేదా కింద టైప్ చేయండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  results_change_location: {
    hinglish: 'Jagah badlein',
    hi: 'जगह बदलें',
    te: 'ప్రాంతం మార్చండి', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- voice controls and fallbacks ---
  eyebrow_question: { hinglish: 'Question', hi: 'सवाल', te: 'ప్రశ్న' }, // NEEDS NATIVE TELUGU REVIEW
  eyebrow_conflict: { hinglish: 'Which one?', hi: 'कौन सा?', te: 'ఏది?' }, // NEEDS NATIVE TELUGU REVIEW
  eyebrow_results: { hinglish: 'Results', hi: 'नतीजे', te: 'ఫలితాలు' }, // NEEDS NATIVE TELUGU REVIEW
  type_instead_placeholder: {
    hinglish: 'Yahan type kariye...',
    hi: 'यहां टाइप करें...',
    te: 'ఇక్కడ టైప్ చేయండి...', // NEEDS NATIVE TELUGU REVIEW
  },
  submit_label: { hinglish: 'Submit', hi: 'भेजें', te: 'సమర్పించండి' }, // NEEDS NATIVE TELUGU REVIEW
  play_sample_label: { hinglish: 'Sample sunayein', hi: 'नमूना सुनाएं', te: 'నమూనా వినండి' }, // NEEDS NATIVE TELUGU REVIEW
  mic_start: { hinglish: 'Boliye', hi: 'बोलिए', te: 'చెప్పండి' }, // NEEDS NATIVE TELUGU REVIEW
  mic_stop: { hinglish: 'Rukiye', hi: 'रुकिए', te: 'ఆపండి' }, // NEEDS NATIVE TELUGU REVIEW
  mic_tap_to_speak: {
    hinglish: 'Bolne ke liye dabaiye',
    hi: 'बोलने के लिए दबाएं',
    te: 'మాట్లాడటానికి నొక్కండి', // NEEDS NATIVE TELUGU REVIEW
  },
  mic_listening: { hinglish: 'Sun raha hoon...', hi: 'सुन रहा हूं...', te: 'వింటున్నాను...' }, // NEEDS NATIVE TELUGU REVIEW
  listening_speak_now: { hinglish: 'Boliye, main sun raha hoon.', hi: 'बोलिए, मैं सुन रहा हूं।', te: 'చెప్పండి, నేను వింటున్నాను.' }, // NEEDS NATIVE TELUGU REVIEW
  no_voice_notice: {
    hinglish: 'Is bhasha ke liye koi awaaz nahi mili. Sab kuch yahan likha hua dikhega.',
    hi: 'इस भाषा के लिए कोई आवाज़ नहीं मिली। सब कुछ यहां लिखा हुआ दिखेगा।',
    te: 'ఈ భాషకు వాయిస్ దొరకలేదు. అన్నీ ఇక్కడ రాతపూర్వకంగా కనిపిస్తాయి.', // NEEDS NATIVE TELUGU REVIEW
  },

  low_confidence: {
    hinglish: 'Awaaz saaf nahi aayi, phone paas rakhiye aur dobara boliye.',
    hi: 'आवाज़ साफ़ नहीं आई, फ़ोन पास रखिए और दोबारा बोलिए।',
    te: 'మీ వాయిస్ స్పష్టంగా వినబడలేదు, ఫోన్ దగ్గరగా పట్టుకొని మళ్ళీ చెప్పండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  silence_nudge: {
    hinglish: 'Boliye, main sun raha hoon.',
    hi: 'बोलिए, मैं सुन रहा हूं।',
    te: 'చెప్పండి, నేను వింటున్నాను.', // NEEDS NATIVE TELUGU REVIEW
  },
  off_topic_hint: {
    hinglish: 'Samajh nahi aaya. Sawaal phir se suniye aur Haan, Nahi ya number mein jawab dijiye.',
    hi: 'समझ नहीं आया। सवाल फिर से सुनिए और हां, नहीं या नंबर में जवाब दीजिए।',
    te: 'అర్థం కాలేదు. ప్రశ్న మళ్ళీ వినండి, అవును, కాదు లేదా సంఖ్యలో జవాబు ఇవ్వండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  conflict_age: {
    hinglish: 'Aapne do umar bataayi: {a} aur {b}. Kaun si sahi hai?',
    hi: 'आपने दो उम्र बताई: {a} और {b}। कौन सी सही है?',
    te: 'మీరు రెండు వయస్సులు చెప్పారు: {a} మరియు {b}. ఏది సరైనది?', // NEEDS NATIVE TELUGU REVIEW
  },
  conflict_generic: {
    hinglish: 'Aapne do alag jawab diye: {a} aur {b}. Kaun sa sahi hai?',
    hi: 'आपने दो अलग जवाब दिए: {a} और {b}। कौन सा सही है?',
    te: 'మీరు రెండు వేరే జవాబులు చెప్పారు: {a} మరియు {b}. ఏది సరైనది?', // NEEDS NATIVE TELUGU REVIEW
  },
  skip_label: { hinglish: 'Skip kariye', hi: 'छोड़ दें', te: 'దాటవేయండి' }, // NEEDS NATIVE TELUGU REVIEW
  mic_denied_message: {
    hinglish: 'Mic ki permission nahi mili. Neeche type kariye ya sample sunayein.',
    hi: 'माइक की अनुमति नहीं मिली। नीचे टाइप करें या नमूना सुनें।',
    te: 'మైక్ అనుమతి రాలేదు. కింద టైప్ చేయండి లేదా నమూనా వినండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  recognition_unsupported_message: {
    hinglish: 'Is browser mein awaaz pehchaanna kaam nahi karta. Neeche type kariye ya sample sunayein.',
    hi: 'इस ब्राउज़र में आवाज़ पहचानना काम नहीं करता। नीचे टाइप करें या नमूना सुनें।',
    te: 'ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు పని చేయదు. కింద టైప్ చేయండి లేదా నమూనా వినండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  language_unsupported_message: {
    hinglish: 'Is browser mein is bhasha ki awaaz pehchaan nahi paate. Neeche type kariye ya sample sunayein.',
    hi: 'इस ब्राउज़र में इस भाषा की आवाज़ नहीं पहचान पाते। नीचे टाइप करें या नमूना सुनें।',
    te: 'ఈ బ్రౌజర్‌లో ఈ భాష వాయిస్ గుర్తించలేము. కింద టైప్ చేయండి లేదా నమూనా వినండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  what_i_understood: { hinglish: 'What I understood', hi: 'मैंने यह समझा', te: 'నేను ఇది అర్థం చేసుకున్నాను' }, // NEEDS NATIVE TELUGU REVIEW
  what_i_understood_count: {
    hinglish: 'Maine yeh samjha ({n})',
    hi: 'मैंने यह समझा ({n})',
    te: 'నేను ఇది అర్థం చేసుకున్నాను ({n})', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- before the language is known: shown in every language at once ---
  choose_language: {
    hinglish: 'Apni bhasha chuniye',
    hi: 'अपनी भाषा चुनिए',
    te: 'మీ భాషను ఎంచుకోండి', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- how do you want to continue: talk or type ---
  mode_title: {
    hinglish: 'Aap kaise aage badhna chahenge?',
    hi: 'आप कैसे आगे बढ़ना चाहेंगे?',
    te: 'మీరు ఎలా ముందుకు వెళ్లాలనుకుంటున్నారు?', // NEEDS NATIVE TELUGU REVIEW
  },
  mode_subtitle: {
    hinglish: 'Dono kaam karte hain. Jo aasaan lage wahi chuniye.',
    hi: 'दोनों काम करते हैं। जो आसान लगे वही चुनिए।',
    te: 'రెండూ పని చేస్తాయి. మీకు సులభమైనది ఎంచుకోండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  mode_talk_title: {
    hinglish: 'Baat kariye',
    hi: 'बात कीजिए',
    te: 'మాట్లాడండి', // NEEDS NATIVE TELUGU REVIEW
  },
  mode_talk_body: {
    hinglish: 'Aaram se boliye. Hum sawaal poochhenge aur aapki baat sunenge.',
    hi: 'आराम से बोलिए। हम सवाल पूछेंगे और आपकी बात सुनेंगे।',
    te: 'ప్రశాంతంగా మాట్లాడండి. మేము ప్రశ్నలు అడిగి మీ మాట వింటాము.', // NEEDS NATIVE TELUGU REVIEW
  },
  mode_type_title: {
    hinglish: 'Type kariye',
    hi: 'टाइप कीजिए',
    te: 'టైప్ చేయండి', // NEEDS NATIVE TELUGU REVIEW
  },
  mode_type_body: {
    hinglish: 'Sawaal padhiye aur apna jawab type kariye.',
    hi: 'सवाल पढ़िए और अपना जवाब टाइप कीजिए।',
    te: 'ప్రశ్న చదివి మీ జవాబు టైప్ చేయండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  mode_talk_hint: {
    hinglish: 'Mic ki zaroorat hai. Aapki bhasha mein awaaz chahiye.',
    hi: 'माइक की ज़रूरत है। आपकी भाषा में आवाज़ चाहिए।',
    te: 'మైక్ కావాలి. మీ భాషలో వాయిస్ ఉండాలి.', // NEEDS NATIVE TELUGU REVIEW
  },
  mode_type_hint: {
    hinglish: 'Mic ki zaroorat nahi. Koi awaaz nahi suni jaayegi.',
    hi: 'माइक की ज़रूरत नहीं। कोई आवाज़ नहीं सुनी जाएगी।',
    te: 'మైక్ అవసరం లేదు. ఏ వాయిస్ వినబడదు.', // NEEDS NATIVE TELUGU REVIEW
  },
  voice_optional_hint: {
    hinglish: 'Type karna mushkil ho to aap bol bhi sakte hain.',
    hi: 'टाइप करना मुश्किल हो तो आप बोल भी सकते हैं।',
    te: 'టైప్ చేయడం కష్టమైతే మీరు మాట్లాడవచ్చు.', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- talk-mode controls and recovery ---
  mic_retry_label: {
    hinglish: 'Phir boliye',
    hi: 'फिर बोलिए',
    te: 'మళ్ళీ చెప్పండి', // NEEDS NATIVE TELUGU REVIEW
  },
  stop_listening_label: {
    hinglish: 'Ruk jaaiye',
    hi: 'रुक जाइए',
    te: 'ఆపండి', // NEEDS NATIVE TELUGU REVIEW
  },
  heard_you_said: {
    hinglish: 'Aapne kaha: {text}',
    hi: 'आपने कहा: {text}',
    te: 'మీరు చెప్పింది: {text}', // NEEDS NATIVE TELUGU REVIEW
  },
  nothing_heard_message: {
    hinglish: 'Kuch sunai nahi diya. Dobara boliye, ya neeche type kariye.',
    hi: 'कुछ सुनाई नहीं दिया। दोबारा बोलिए, या नीचे टाइप करें।',
    te: 'ఏమీ వినిపించలేదు. మళ్ళీ చెప్పండి లేదా కింద టైప్ చేయండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  type_story_hint: {
    hinglish: 'Apni baat apne shabdon mein likhiye, phir Submit dabaiye.',
    hi: 'अपनी बात अपने शब्दों में लिखिए, फिर भेजें दबाइए।',
    te: 'మీ మాట మీ మాటల్లో రాయండి, తర్వాత సమర్పించండి నొక్కండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  invalid_number_message: {
    hinglish: 'Sirf number likhiye. Jaise 35 ya 8000.',
    hi: 'सिर्फ़ नंबर लिखिए। जैसे 35 या 8000।',
    te: 'సంఖ్య మాత్రమే రాయండి. ఉదాహరణకు 35 లేదా 8000.', // NEEDS NATIVE TELUGU REVIEW
  },
  enter_number_hint: {
    hinglish: 'Number likhkar Submit dabaiye',
    hi: 'नंबर लिखकर भेजें दबाइए',
    te: 'సంఖ్య రాసి సమర్పించండి నొక్కండి', // NEEDS NATIVE TELUGU REVIEW
  },
  answer_placeholder: {
    hinglish: 'Apna jawab yahan likhiye...',
    hi: 'अपना जवाब यहां लिखिए...',
    te: 'మీ జవాబు ఇక్కడ రాయండి...', // NEEDS NATIVE TELUGU REVIEW
  },

  // --- scheme explorer ---
  explore_eyebrow: { hinglish: 'Saari yojanaayein', hi: 'सभी योजनाएँ', te: 'అన్ని పథకాలు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_title: {
    hinglish: 'Haq Bolo ki saari yojanaayein',
    hi: 'हक़ बोलो की सभी योजनाएँ',
    te: 'హక్ బోలోకి తెలిసిన అన్ని పథకాలు', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_intro: {
    hinglish: 'Yeh hamari poori list hai: {total} yojanaayein. Aapka apna nateeja alag hai — is list mein woh yojanaayein bhi hain jo aaj aap par lagu nahi hoti.',
    hi: 'यह हमारी पूरी सूची है: {total} योजनाएँ। आपका अपना नतीजा अलग है — इस सूची में वे योजनाएँ भी हैं जो आज आप पर लागू नहीं होतीं।',
    te: 'ఇది మా పూర్తి జాబితా: {total} పథకాలు. మీ స్వంత ఫలితం వేరు — ఈ జాబితాలో ఈరోజు మీకు వర్తించని పథకాలూ ఉన్నాయి.', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_stat_total: { hinglish: 'yojanaayein', hi: 'योजनाएँ', te: 'పథకాలు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_stat_central: { hinglish: 'poore Bharat ke liye', hi: 'पूरे भारत के लिए', te: 'భారతదేశం మొత్తానికి' }, // NEEDS NATIVE TELUGU REVIEW
  explore_stat_state: { hinglish: 'ek rajya ke liye', hi: 'एक राज्य के लिए', te: 'ఒక రాష్ట్రానికి' }, // NEEDS NATIVE TELUGU REVIEW
  explore_stat_categories: { hinglish: 'tarah ki madad', hi: 'तरह की मदद', te: 'రకాల సహాయం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_search_label: { hinglish: 'Yojana khojein', hi: 'योजना खोजें', te: 'పథకం వెతకండి' }, // NEEDS NATIVE TELUGU REVIEW
  explore_search_placeholder: {
    hinglish: 'pension, thela, bank khata, Telangana',
    hi: 'पेंशन, ठेला, बैंक खाता, तेलंगाना',
    te: 'పెన్షన్, బండి, బ్యాంక్ ఖాతా, తెలంగాణ', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_search_clear: { hinglish: 'Khoj mitaayein', hi: 'खोज मिटाएँ', te: 'వెతుకుడు తొలగించండి' }, // NEEDS NATIVE TELUGU REVIEW
  explore_count: {
    hinglish: '{total} mein se {shown} yojanaayein',
    hi: '{total} में से {shown} योजनाएँ',
    te: '{total}లో {shown} పథకాలు', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_none_title: { hinglish: 'Kuch nahi mila', hi: 'कुछ नहीं मिला', te: 'ఏదీ కనబడలేదు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_none_body: {
    hinglish: 'Abhi humare paas sirf {total} yojanaayein likhi hain. Ek shabd aazmaayein, ya khoj aur filter mitaa dein.',
    hi: 'अभी हमारे पास सिर्फ़ {total} योजनाएँ लिखी हैं। एक शब्द आज़माएँ, या खोज और फ़िल्टर मिटा दें।',
    te: 'ఇప్పుడు మా దగ్గర {total} పథకాలే ఉన్నాయి. ఒక మాట ప్రయత్నించండి, లేదా వెతుకుడు, ఫిల్టర్లు తొలగించండి.', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_clear_all: {
    hinglish: 'Khoj aur filter mitaayein',
    hi: 'खोज और फ़िल्टर मिटाएँ',
    te: 'వెతుకుడు, ఫిల్టర్లు తొలగించండి', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_filter_title: { hinglish: 'Filter', hi: 'फ़िल्टर', te: 'ఫిల్టర్లు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_count: { hinglish: 'Filter ({n})', hi: 'फ़िल्टर ({n})', te: 'ఫిల్టర్లు ({n})' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_who: { hinglish: 'Kiske liye', hi: 'किसके लिए', te: 'ఎవరికి' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_kind: { hinglish: 'Madad ki tarah', hi: 'मदद की तरह', te: 'సహాయం రకం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_where: { hinglish: 'Kahaan lagu', hi: 'कहाँ लागू', te: 'ఎక్కడ వర్తిస్తుంది' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_result: { hinglish: 'Aapka nateeja', hi: 'आपका नतीजा', te: 'మీ ఫలితం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_scope_all: { hinglish: 'Har jagah', hi: 'हर जगह', te: 'అన్నిచోట్లా' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_scope_central: { hinglish: 'Poora Bharat', hi: 'पूरा भारत', te: 'భారతదేశం మొత్తం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_filter_scope_state: {
    hinglish: 'Sirf {state}',
    hi: 'सिर्फ़ {state}',
    te: '{state}లో మాత్రమే', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_label_group_individual: { hinglish: 'Ek vyakti', hi: 'एक व्यक्ति', te: 'ఒక వ్యక్తి' }, // NEEDS NATIVE TELUGU REVIEW
  explore_label_group_worker: { hinglish: 'Ek mazdoor', hi: 'एक मज़दूर', te: 'ఒక కూలీ' }, // NEEDS NATIVE TELUGU REVIEW
  explore_label_group_business: { hinglish: 'Ek dhandha', hi: 'एक धंधा', te: 'ఒక వ్యాపారం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_label_group_household: { hinglish: 'Ek ghar', hi: 'एक परिवार', te: 'ఒక కుటుంబం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_label_category_labour: {
    hinglish: 'Kaam aur mazdoori',
    hi: 'काम और मज़दूरी',
    te: 'పని మరియు కూలీ', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_label_category_pension: { hinglish: 'Pension', hi: 'पेंशन', te: 'పెన్షన్' }, // NEEDS NATIVE TELUGU REVIEW
  explore_label_category_insurance: { hinglish: 'Bima', hi: 'बीमा', te: 'బీమా' }, // NEEDS NATIVE TELUGU REVIEW
  explore_label_category_entrepreneurship: {
    hinglish: 'Dhandha aur karz',
    hi: 'धंधा और कर्ज़',
    te: 'వ్యాపారం మరియు అప్పు', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_label_category_financial_inclusion: {
    hinglish: 'Bank khata',
    hi: 'बैंक खाता',
    te: 'బ్యాంక్ ఖాతా', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_status_eligible: { hinglish: 'Aapko mil sakti hai', hi: 'आपको मिल सकती है', te: 'మీకు రావచ్చు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_status_step: { hinglish: 'Ek kadam door', hi: 'एक कदम दूर', te: 'ఒక అడుగు దూరం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_status_more: {
    hinglish: 'Aur jaankari chahiye',
    hi: 'और जानकारी चाहिए',
    te: 'ఇంకా సమాచారం కావాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_status_no: { hinglish: 'Mail nahi khaati', hi: 'मेल नहीं खाती', te: 'సరిపోదు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_status_not_needed: {
    hinglish: 'Aapke paas pehle se hai',
    hi: 'आपके पास पहले से है',
    te: 'ఇది మీకు ఇప్పటికే ఉంది', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_status_not_checked: { hinglish: 'Abhi jaanchi nahi', hi: 'अभी जाँची नहीं', te: 'ఇంకా చూడలేదు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_sort_label: { hinglish: 'Kram', hi: 'क्रम', te: 'క్రమం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_sort_relevance: { hinglish: 'Sabse sahi', hi: 'सबसे सही', te: 'బాగా సరిపోయేది' }, // NEEDS NATIVE TELUGU REVIEW
  explore_sort_name: { hinglish: 'Naam se', hi: 'नाम से', te: 'పేరుతో' }, // NEEDS NATIVE TELUGU REVIEW
  explore_sort_category: { hinglish: 'Madad ki tarah', hi: 'मदद की तरह', te: 'సహాయం రకం' }, // NEEDS NATIVE TELUGU REVIEW
  explore_card_details: { hinglish: 'Poori jaankari', hi: 'पूरी जानकारी', te: 'పూర్తి వివరాలు' }, // NEEDS NATIVE TELUGU REVIEW
  explore_back_results: {
    hinglish: 'Mere nateeje par wapas',
    hi: 'मेरे नतीजे पर वापस',
    te: 'నా ఫలితానికి తిరిగి', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_cta: {
    hinglish: 'Saari {total} yojanaayein dekhein',
    hi: 'सभी {total} योजनाएँ देखें',
    te: 'అన్ని {total} పథకాలు చూడండి', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_cta_note: {
    hinglish: 'Un yojanaon ke saath jo aaj aap par lagu nahi hoti',
    hi: 'उन योजनाओं के साथ जो आज आप पर लागू नहीं होतीं',
    te: 'ఈరోజు మీకు సరిపోని పథకాలతో సహా', // NEEDS NATIVE TELUGU REVIEW
  },
  explore_verified_note: {
    hinglish: '{total} mein se {verified} yojanaon ke niyam poori tarah jaanche gaye hain; baaki card par likha hai.',
    hi: '{total} में से {verified} योजनाओं के नियम पूरी तरह जाँचे गए हैं; बाकी कार्ड पर लिखा है।',
    te: '{total}లో {verified} పథకాల నియమాలు పూర్తిగా చెక్ చేయబడ్డాయి; మిగిలినవి కార్డులో చెప్పాం.', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_close: { hinglish: 'Band karein', hi: 'बंद करें', te: 'మూసివేయండి' }, // NEEDS NATIVE TELUGU REVIEW
  detail_overview: { hinglish: 'Isse kya milta hai', hi: 'इससे क्या मिलता है', te: 'దీనితో ఏం లభిస్తుంది' }, // NEEDS NATIVE TELUGU REVIEW
  detail_who: { hinglish: 'Kaun le sakta hai', hi: 'कौन ले सकता है', te: 'ఎవరు పొందవచ్చు' }, // NEEDS NATIVE TELUGU REVIEW
  detail_age_range: {
    hinglish: 'Umar {min} se {max} saal',
    hi: 'उम्र {min} से {max} साल',
    te: 'వయస్సు {min} నుండి {max} సంవత్సరాలు', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_age_min: {
    hinglish: 'Umar {min} saal ya zyada',
    hi: 'उम्र {min} साल या ज़्यादा',
    te: 'వయస్సు {min} సంవత్సరాలు లేదా ఎక్కువ', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_age_max: {
    hinglish: 'Umar {max} saal ya kam',
    hi: 'उम्र {max} साल या कम',
    te: 'వయస్సు {max} సంవత్సరాలు లేదా తక్కువ', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_income: {
    hinglish: 'Mahine ki income {max} rupaye tak',
    hi: 'महीने की आय {max} रुपये तक',
    te: 'నెల ఆదాయం {max} రూపాయల వరకు', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_occupation: { hinglish: 'Kaam: {list}', hi: 'काम: {list}', te: 'పని: {list}' }, // NEEDS NATIVE TELUGU REVIEW
  detail_city_only: {
    hinglish: 'Sirf shehar ya kasbe mein rehne walon ke liye',
    hi: 'सिर्फ़ शहर या कस्बे में रहने वालों के लिए',
    te: 'పట్టణంలో నివసించేవారికి మాత్రమే', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_req_has_aadhaar: {
    hinglish: 'Aadhaar card chahiye',
    hi: 'आधार कार्ड चाहिए',
    te: 'ఆధార్ కార్డు ఉండాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_req_has_bank_account: {
    hinglish: 'Apne naam ka bank khata chahiye',
    hi: 'अपने नाम का बैंक खाता चाहिए',
    te: 'మీ పేరుపై బ్యాంక్ ఖాతా ఉండాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_req_worked_90_days_construction: {
    hinglish: 'Pichhle 12 mahine mein 90 din ya zyada construction kaam chahiye',
    hi: 'पिछले 12 महीनों में 90 दिन या ज़्यादा निर्माण काम चाहिए',
    te: 'గత 12 నెలల్లో 90 రోజులు లేదా ఎక్కువ నిర్మాణ పని ఉండాలి', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_req_generic: { hinglish: '{field} chahiye', hi: '{field} चाहिए', te: '{field} ఉండాలి' }, // NEEDS NATIVE TELUGU REVIEW
  detail_excl_pays_income_tax: {
    hinglish: 'Jo income tax bharte hain, unke liye nahi',
    hi: 'जो इनकम टैक्स भरते हैं, उनके लिए नहीं',
    te: 'ఇన్‌కమ్ ట్యాక్స్ కట్టేవారికి కాదు', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_excl_in_epf_esic_nps: {
    hinglish: 'Jo PF, ESIC ya NPS mein hain, unke liye nahi',
    hi: 'जो PF, ESIC या NPS में हैं, उनके लिए नहीं',
    te: 'PF, ESIC లేదా NPS ఉన్నవారికి కాదు', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_excl_generic: {
    hinglish: '{field} walon ke liye nahi',
    hi: '{field} वालों के लिए नहीं',
    te: '{field} ఉన్నవారికి కాదు', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_documents: { hinglish: 'Kya lekar jaana hai', hi: 'क्या लेकर जाना है', te: 'ఏం తీసుకెళ్లాలి' }, // NEEDS NATIVE TELUGU REVIEW
  detail_apply: { hinglish: 'Aavedan kaise karein', hi: 'आवेदन कैसे करें', te: 'ఎలా దరఖాస్తు చేయాలి' }, // NEEDS NATIVE TELUGU REVIEW
  detail_apply_missing: {
    hinglish: 'Is yojana ke aavedan ka tareeka humare record mein abhi nahi hai.',
    hi: 'इस योजना के आवेदन का तरीका हमारे रिकॉर्ड में अभी नहीं है।',
    te: 'ఈ పథకం దరఖాస్తు విధానం మా రికార్డులో ఇంకా లేదు.', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_department: { hinglish: 'Kaun chalata hai', hi: 'कौन चलाता है', te: 'ఎవరు నిర్వహిస్తారు' }, // NEEDS NATIVE TELUGU REVIEW
  detail_where: { hinglish: 'Kahaan lagu', hi: 'कहाँ लागू', te: 'ఎక్కడ వర్తిస్తుంది' }, // NEEDS NATIVE TELUGU REVIEW
  detail_where_central: { hinglish: 'Poora Bharat', hi: 'पूरा भारत', te: 'భారతదేశం మొత్తం' }, // NEEDS NATIVE TELUGU REVIEW
  detail_where_state: { hinglish: 'Sirf {state}', hi: 'सिर्फ़ {state}', te: '{state}లో మాత్రమే' }, // NEEDS NATIVE TELUGU REVIEW
  detail_category: { hinglish: 'Madad ki tarah', hi: 'मदद की तरह', te: 'సహాయం రకం' }, // NEEDS NATIVE TELUGU REVIEW
  detail_source: { hinglish: 'Sarkari source', hi: 'सरकारी स्रोत', te: 'ప్రభుత్వ మూలం' }, // NEEDS NATIVE TELUGU REVIEW
  detail_checked: { hinglish: 'Aakhri jaanch', hi: 'आख़िरी जाँच', te: 'చివరిగా చెక్ చేసిన రోజు' }, // NEEDS NATIVE TELUGU REVIEW
  detail_note: { hinglish: 'Humari jaanch se note', hi: 'हमारी जाँच से नोट', te: 'మా పరిశోధన నోట్' }, // NEEDS NATIVE TELUGU REVIEW
  detail_your_result: { hinglish: 'Aapka nateeja', hi: 'आपका नतीजा', te: 'మీ ఫలితం' }, // NEEDS NATIVE TELUGU REVIEW
  detail_why_yes: {
    hinglish: 'Yeh aapse kyun milti hai',
    hi: 'यह आपसे क्यों मिलती है',
    te: 'ఇది మీకు ఎందుకు సరిపోతుంది', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_why_no: {
    hinglish: 'Yeh kyun nahi milti',
    hi: 'यह क्यों नहीं मिलती',
    te: 'ఇది ఎందుకు సరిపోదు', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_missing_fields: {
    hinglish: 'Hamein abhi yeh pata nahi: {fields}',
    hi: 'हमें अभी यह पता नहीं: {fields}',
    te: 'మాకు ఇంకా తెలియనిది: {fields}', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_no_result: {
    hinglish: 'Humne yeh yojana aapki jaankari se nahi jaanchi.',
    hi: 'हमने यह योजना आपकी जानकारी से नहीं जाँची है।',
    te: 'ఈ పథకాన్ని మీ వివరాలతో మేము చెక్ చేయలేదు.', // NEEDS NATIVE TELUGU REVIEW
  },
  detail_check_cta: {
    hinglish: 'Dekhein aapko kya mil sakta hai',
    hi: 'देखें आपको क्या मिल सकता है',
    te: 'మీకు ఏం రావచ్చో చూడండి', // NEEDS NATIVE TELUGU REVIEW
  },
}

// A picked language IS the UI language now, so this is an identity mapping kept
// as one named place rather than sprinkling casts through the screens.
export function stringLangFor(code: LanguageCode): StringLang {
  return code
}

// Resolves a key for a language, falling back Telugu -> Hindi and
// English -> Hinglish, and interpolates {name} params.
export function t(lang: StringLang, key: string, params?: Record<string, string | number | boolean>): string {
  const entry = STRINGS[key]
  if (!entry) return key
  const text =
    lang === 'te'
      ? (entry.te ?? entry.hi)
      : lang === 'hi'
        ? entry.hi
        : lang === 'en'
          ? (ENGLISH[key] ?? entry.hinglish)
          : entry.hinglish
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? ''))
}
