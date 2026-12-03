const TEMPLATES = {
  en: {
    daily: 'Monitor dry zones early in the morning before afternoon heat rises.',
    irrigation: 'Prefer early morning drip pulses (06:00–07:30) to minimize evaporation loss.',
    protection: 'Inspect lower crop foliage for spots and avoid overhead watering.',
    seasonal: 'Maintain steady root-zone moisture (45–65%) during flowering to protect fruit set.',
    fallback: 'Check Zone A3 soil moisture and keep morning drip schedules targeted to root depth.',
  },
  ta: {
    daily: 'பிற்பகல் வெப்பம் அதிகரிக்கும் முன் காலையில் மண் ஈரப்பதத்தை சரிபார்க்கவும்.',
    irrigation: 'நீராவி இழப்பைக் குறைக்க அதிகாலை (06:00–07:30) சொட்டுநீர் பாசனம் சிறந்தது.',
    protection: 'அடி இலைகளில் புள்ளிகள் உள்ளதா எனப் பார்த்து, இலைகள் நனையாமல் வேருக்கு நீர் பாய்ச்சவும்.',
    seasonal: 'பூக்கும் பருவத்தில் மண் ஈரப்பதம் 45–65% அளவில் இருக்க பராமரிக்கவும்.',
    fallback: 'மண்டலம் A3 ஈரப்பதத்தைச் சரிபார்த்து காலை சொட்டுநீர் பாசனத்தைப் பயன்படுத்தவும்.',
  },
  hi: {
    daily: 'दोपहर की गर्मी बढ़ने से पहले सुबह मिट्टी की नमी की जांच करें।',
    irrigation: 'वाष्पीकरण कम करने के लिए सुबह (06:00–07:30) ड्रिप सिंचाई करना बेहतर है।',
    protection: 'निचली पत्तियों पर धब्बों की जांच करें और पत्तियों के बजाय जड़ों के पास सिंचाई करें।',
    seasonal: 'फूल आने की अवस्था में मिट्टी की नमी 45–65% के बीच बनाए रखें।',
    fallback: 'ज़ोन A3 की नमी जांचें और सुबह की ड्रिप सिंचाई को जड़ों तक सीमित रखें।',
  },
};

function generateAdvisory({ language = 'en', category = 'daily', crop = 'Tomato', moisture, temperature, question }) {
  const langPack = TEMPLATES[language] || TEMPLATES.en;
  const baseMessage = langPack[category] || langPack.fallback;

  let contextNote = '';
  if (typeof moisture === 'number' && moisture < 45) {
    contextNote =
      language === 'ta'
        ? ` (${crop}: ஈரப்பதம் ${moisture}% — 45%-க்குக் கீழே உள்ளது.)`
        : language === 'hi'
          ? ` (${crop}: नमी ${moisture}% — 45% से कम है।)`
          : ` (${crop}: moisture is ${moisture}%, below the 45% target floor.)`;
  } else if (typeof temperature === 'number' && temperature >= 32) {
    contextNote =
      language === 'ta'
        ? ` (வெப்பநிலை ${temperature}°C அதிகமாக உள்ளது.)`
        : language === 'hi'
          ? ` (तापमान ${temperature}°C अधिक है।)`
          : ` (Ambient temperature is ${temperature}°C; avoid midday watering.)`;
  }

  return {
    language,
    category,
    cropContext: crop,
    question: question || '',
    message: `${baseMessage}${contextNote}`,
    isTemplateResponse: true,
    tips: langPack,
  };
}

module.exports = { generateAdvisory, TEMPLATES };
