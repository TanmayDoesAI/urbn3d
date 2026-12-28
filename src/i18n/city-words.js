/**
 * The texts of the app that name the city, for one that is not Bangalore. operator: who runs the metro, busOperator: who runs the buses,
 * own: the Hindi of names that only this city has, ownMarathi: their Marathi, for a city that speaks it, change: how long changing trains takes, timetable: where the times come from. Each is { en, hi }, and mr where a city has Marathi
 */
export const makeWords = ({ city, operator, busOperator, change, timetable, own = {}, ownMarathi = {} }) => ({
  en: {
    'Plan a metro trip in Bengaluru and see it in 3D: which train, which platform, where to change and which exit to take.': `Plan a metro trip in ${city.en} and see it in 3D: which train, which platform, where to change and which exit to take.`,
    'Trains follow the timetable': 'Trains follow published times',
    'They are not tracked live. BMRCL shares no live positions, so a late train doesn’t show here.': timetable.en,
    'Changing trains is counted as 3 minutes, 4 at Majestic, or 1 on the same platform. Getting between the street and the platform is counted as 2.': `${change.en} Getting between the street and the platform is counted as 2.`,
    'Trains, fares, platforms and first and last trains come from the published metro timetable. Streets, buildings, lakes, lines and station exits come from open map data.':
      'First and last trains, waiting times and fares are taken from published reports and are approximate. Streets, buildings, water, lines and station exits come from open map data.',
    'Not connected with BMRCL or BMTC.': `Not connected with ${operator} or ${busOperator}.`,
    'The exits of this new station aren’t on the map yet.': 'The exits of this station aren’t on the open map yet.',
    'You seem to be outside Bengaluru. Choose a starting station.': `You seem to be outside ${city.en}. Choose a starting station.`,
    '3D map of Bengaluru with metro trains. Drag to move, scroll to zoom, right-drag to turn. Arrow keys, plus, minus, Q and E also work.': `3D map of ${city.en} with metro trains. Drag to move, scroll to zoom, right-drag to turn. Arrow keys, plus, minus, Q and E also work.`,
  },
  hi: {
    ...own,
    '{n} stations are open.': '{n} स्टेशन खुले हैं।',
    'Plan a metro trip in Bengaluru and see it in 3D: which train, which platform, where to change and which exit to take.': `${city.hi} में मेट्रो का सफ़र 3D में देखें: कौन सी ट्रेन, कौन सा प्लेटफ़ॉर्म, कहाँ बदलना है और किस निकास से निकलना है।`,
    'Trains follow the timetable': 'ट्रेनें प्रकाशित समय के अनुसार चलती हैं',
    'They are not tracked live. BMRCL shares no live positions, so a late train doesn’t show here.': timetable.hi,
    'Changing trains is counted as 3 minutes, 4 at Majestic, or 1 on the same platform. Getting between the street and the platform is counted as 2.': `${change.hi} सड़क और प्लेटफ़ॉर्म के बीच 2 मिनट गिने जाते हैं।`,
    'Trains, fares, platforms and first and last trains come from the published metro timetable. Streets, buildings, lakes, lines and station exits come from open map data.':
      'पहली और आख़िरी ट्रेन, इंतज़ार और किराया प्रकाशित ख़बरों से लिए गए हैं और लगभग सही हैं। सड़कें, इमारतें, पानी, लाइनें और स्टेशन के निकास खुले नक्शे के डेटा से हैं।',
    'Not connected with BMRCL or BMTC.': `${operator} या ${busOperator} से कोई संबंध नहीं।`,
    'The exits of this new station aren’t on the map yet.': 'इस स्टेशन के निकास अभी खुले नक्शे में नहीं हैं।',
    'You seem to be outside Bengaluru. Choose a starting station.': `लगता है आप ${city.hi} से बाहर हैं। शुरुआत का स्टेशन चुनें।`,
    '3D map of Bengaluru with metro trains. Drag to move, scroll to zoom, right-drag to turn. Arrow keys, plus, minus, Q and E also work.': `${city.hi} का 3D नक्शा, मेट्रो ट्रेनों के साथ। खींचकर घुमाएँ, स्क्रॉल से पास जाएँ।`,
  },
  ...(city.mr && {
    mr: {
      ...ownMarathi,
      '{n} stations are open.': '{n} स्थानके सुरू आहेत.',
      'Plan a metro trip in Bengaluru and see it in 3D: which train, which platform, where to change and which exit to take.': `${city.mr} मेट्रोचा प्रवास ठरवा आणि तो 3D मध्ये पाहा: कोणती गाडी, कोणता फलाट, कुठे बदलायचे आणि कोणत्या बाजूने बाहेर पडायचे.`,
      'Trains follow the timetable': 'गाड्या प्रसिद्ध झालेल्या वेळांनुसार धावतात',
      'They are not tracked live. BMRCL shares no live positions, so a late train doesn’t show here.': timetable.mr,
      'Changing trains is counted as 3 minutes, 4 at Majestic, or 1 on the same platform. Getting between the street and the platform is counted as 2.': `${change.mr} रस्ता आणि फलाट यांमधील अंतरासाठी 2 मिनिटे धरली आहेत.`,
      'Trains, fares, platforms and first and last trains come from the published metro timetable. Streets, buildings, lakes, lines and station exits come from open map data.':
        'पहिल्या आणि शेवटच्या गाड्या, प्रतीक्षेचा वेळ आणि भाडे प्रसिद्ध झालेल्या बातम्यांमधून घेतले असून ते अंदाजे आहेत. रस्ते, इमारती, पाणी, मेट्रो मार्ग आणि स्थानकांचे निर्गमन मार्ग खुल्या नकाशाच्या माहितीतून आले आहेत.',
      'Not connected with BMRCL or BMTC.': `${operator} किंवा ${busOperator} यांच्याशी संबंध नाही.`,
      'The exits of this new station aren’t on the map yet.': 'या स्थानकाचे निर्गमन मार्ग अजून खुल्या नकाशावर नाहीत.',
      'You seem to be outside Bengaluru. Choose a starting station.': `तुम्ही ${city.mr} शहराबाहेर आहात असे दिसते. सुरुवातीचे स्थानक निवडा.`,
      '3D map of Bengaluru with metro trains. Drag to move, scroll to zoom, right-drag to turn. Arrow keys, plus, minus, Q and E also work.': `${city.mr} शहराचा 3D नकाशा, मेट्रो गाड्यांसह. हलवण्यासाठी ओढा, जवळून पाहण्यासाठी स्क्रोल करा, फिरवण्यासाठी उजव्या बटणाने ओढा. बाण, अधिक, उणे, Q आणि E या कळाही चालतात.`,
    },
  }),
});
const MADE_TIMES = {
  en: 'They are not tracked live, and there is no open timetable for this metro. The trains here are made from the published first and last trains and how often they run, so yours may come a few minutes earlier or later.',
  mr: 'हे थेट मागोवा घेणे नाही आणि या मेट्रोचे वेळापत्रक खुल्या स्वरूपात उपलब्ध नाही. येथील गाड्या पहिल्या आणि शेवटच्या गाडीच्या प्रसिद्ध वेळा आणि त्यांच्यातील अंतर यांवरून तयार केल्या आहेत, त्यामुळे तुमची गाडी काही मिनिटे आधी किंवा उशिरा येऊ शकते.',
  hi: 'यह लाइव ट्रैकिंग नहीं है, और इस मेट्रो की समय-सारणी खुले डेटा में नहीं है। यहाँ की ट्रेनें पहली और आख़िरी ट्रेन के समय और उनके अंतराल से बनाई गई हैं, इसलिए आपकी ट्रेन कुछ मिनट आगे-पीछे आ सकती है।',
};
/** For a metro without open data */
export const wordsForMadeTimes = (names) =>
  makeWords({
    ...names,
    timetable: MADE_TIMES,
    change: {
      en: 'Changing trains is counted as 3 to 5 minutes.',
      hi: 'ट्रेन बदलने के 3 से 5 मिनट गिने जाते हैं।',
      mr: 'गाडी बदलण्यासाठी 3 ते 5 मिनिटे धरली आहेत.',
    },
  });
