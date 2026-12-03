import { useEffect, useState } from 'react'
import { Droplets, Globe, Send, ShieldAlert, Sparkles, Sun } from 'lucide-react'
import farmerAdvisoryImg from '../assets/farmer-advisory-tablet.jpg'
import { createAdvisoryApi, getAdvisoriesApi } from '../services/api'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import type { LanguageCode } from '../types'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import StatusBadge from '../components/ui/StatusBadge'
import PageVisualBanner from '../components/visuals/PageVisualBanner'

const advisoryContent: Record<LanguageCode, {
  label: string
  dailyInsight: string
  irrigationTip: string
  protectionTip: string
  seasonalTip: string
  greeting: string
  prompts: { q: string; a: string }[]
}> = {
  en: {
    label: 'English',
    dailyInsight: 'Zone A3 is drying faster than the rest of North Plot. Run a short 22-minute morning drip cycle before temperatures pass 30 °C.',
    irrigationTip: 'Prefer early morning watering (06:00–07:30) to keep root moisture steady and reduce evaporation.',
    protectionTip: 'Inspect lower tomato leaves for early blight spots and keep foliage dry by using root-level drip emitters.',
    seasonalTip: 'During flowering (Day 52), avoid deep dry-downs below 45% VWC to protect fruit set.',
    greeting: 'Hello! Ask me about today’s irrigation plan, Zone A3 moisture, or leaf care.',
    prompts: [
      { q: 'Should I irrigate Zone A3 today?', a: 'Yes: Zone A3 moisture is low. A morning drip pulse brings it back into comfort range.' },
      { q: 'How do I prevent early blight?', a: 'Prune lower leaves touching damp soil, maintain airflow, and avoid overhead spraying in the evening.' },
      { q: 'Why is Zone B1 on Hold?', a: 'Zone B1 moisture is inside optimal hydration—holding water saves volume without stressing crops.' },
    ],
  },
  ta: {
    label: 'தமிழ் (Tamil)',
    dailyInsight: 'மண்டலம் A3-இல் மண் ஈரப்பதம் குறைந்துள்ளது. காலை 6:30 மணிக்கு சொட்டுநீர் பாசனம் பரிந்துரைக்கப்படுகிறது.',
    irrigationTip: 'வெயில் அதிகரிக்கும் முன் அதிகாலை நேரத்தில் (06:00–07:30) பாசனம் செய்வது நீராவி இழப்பைக் குறைக்கும்.',
    protectionTip: 'தக்காளியின் கீழ் இலைகளில் பழுப்பு புள்ளிகள் உள்ளதா எனப் பரிசோதித்து, இலைகள் நனையாமல் வேர் அருகே நீர் பாய்ச்சவும்.',
    seasonalTip: 'பூக்கும் பருவத்தில் மண் ஈரப்பதம் 45%-க்குக் கீழே குறையாமல் பார்த்துக்கொள்வது மகசூலைப் பாதுகாக்கும்.',
    greeting: 'வணக்கம்! இன்றைய பாசனம், மண்டலம் A3 ஈரப்பதம் அல்லது பயிர் பாதுகாப்பு குறித்து கேளுங்கள்.',
    prompts: [
      { q: 'இன்று மண்டலம் A3-க்கு நீர் பாய்ச்சலாமா?', a: 'ஆம்: மண்டலம் A3 ஈரப்பதம் குறைவாக உள்ளது. 22 நிமிட சொட்டுநீர் பாசனம் சிறந்தது.' },
      { q: 'இலைப்புள்ளி நோயை எவ்வாறு தடுப்பது?', a: 'அடிப்பகுதி பாதிக்கப்பட்ட இலைகளை அகற்றி, செடிகளுக்கு இடையே காற்றோட்டம் இருக்கும்படி பராமரிக்கவும்.' },
      { q: 'மண்டலம் B1 ஏன் நிறுத்தப்பட்டுள்ளது?', a: 'மண்டலம் B1-இல் போதுமான ஈரப்பதம் உள்ளது. இப்போது நீர் பாய்ச்சாமல் இருப்பது தண்ணீரைச் சேமிக்கும்.' },
    ],
  },
  hi: {
    label: 'हिन्दी (Hindi)',
    dailyInsight: 'ज़ोन A3 की मिट्टी में नमी कम हो गई है। सुबह 6:30 बजे ड्रिप सिंचाई की सलाह दी जाती है।',
    irrigationTip: 'दोपहर की गर्मी से पहले सुबह 6:00 से 7:30 के बीच सिंचाई करने से वाष्पीकरण कम होता है।',
    protectionTip: 'टमाटर की निचली पत्तियों पर धब्बों की जांच करें और पत्तियों को गीला करने के बजाय जड़ों के पास सिंचाई करें।',
    seasonalTip: 'फूल आने की अवस्था में मिट्टी की नमी 45% से नीचे न जाने दें ताकि फल सुरक्षित रहें।',
    greeting: 'नमस्ते! आज की सिंचाई योजना, ज़ोन A3 की नमी या फसल देखभाल के बारे में पूछें।',
    prompts: [
      { q: 'क्या आज ज़ोन A3 में सिंचाई करनी चाहिए?', a: 'हाँ: ज़ोन A3 की नमी कम है। सुबह 22 मिनट की ड्रिप सिंचाई उपयुक्त है।' },
      { q: 'पत्तियों के धब्बों से बचाव कैसे करें?', a: 'नीचे की प्रभावित पत्तियों को हटा दें, हवा का प्रवाह बनाए रखें और शाम को पत्तियों पर पानी न छिड़कें।' },
      { q: 'ज़ोन B1 होल्ड पर क्यों है?', a: 'ज़ोन B1 में पर्याप्त नमी है, इसलिए अभी सिंचाई रोकने से पानी की बचत होगी।' },
    ],
  },
}

export default function FarmerAdvisory() {
  const { settings, setLanguage, isBackendSession, pushToast } = useAppContext()
  const t = useT()
  const content = advisoryContent[settings.language]
  const [messages, setMessages] = useState<{ role: 'bot' | 'user'; text: string }[]>([{ role: 'bot', text: content.greeting }])
  const [input, setInput] = useState('')
  const [tipsOverride, setTipsOverride] = useState<Record<string, string> | null>(null)

  useEffect(() => {
    setMessages([{ role: 'bot', text: advisoryContent[settings.language].greeting }])
    if (!isBackendSession) {
      setTipsOverride(null)
      return
    }
    getAdvisoriesApi(settings.language)
      .then((res) => {
        setTipsOverride(res.data.tips)
        if (res.data.history.length > 0) {
          const histMsgs = res.data.history
            .slice(0, 6)
            .reverse()
            .flatMap((h) => [
              ...(h.question ? [{ role: 'user' as const, text: h.question }] : []),
              { role: 'bot' as const, text: h.message },
            ])
          setMessages([{ role: 'bot', text: advisoryContent[settings.language].greeting }, ...histMsgs])
        }
      })
      .catch(() => setTipsOverride(null))
  }, [settings.language, isBackendSession])

  const handleLangChange = (lang: LanguageCode) => {
    setLanguage(lang)
  }

  const sendPrompt = async (question: string, predefinedAnswer?: string) => {
    if (!question.trim()) return
    const qLower = question.toLowerCase()
    let reply =
      predefinedAnswer ??
      content.prompts.find((p) => p.q.toLowerCase().split(' ').some((w) => w.length > 3 && qLower.includes(w)))?.a ??
      content.dailyInsight

    if (isBackendSession) {
      try {
        const res = await createAdvisoryApi({
          language: settings.language,
          category: 'chat',
          cropContext: settings.primaryCrop,
          question,
        })
        reply = predefinedAnswer || res.data.message
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Failed to save advisory to MongoDB', 'warning')
      }
    }

    setMessages((prev) => [...prev, { role: 'user', text: question }, { role: 'bot', text: reply }])
    setInput('')
  }

  return (
    <>
      <PageHeader
        title={t.pages.advisoryTitle}
        description={t.pages.advisoryDesc}
        action={
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-white p-1">
            <Globe size={14} className="ml-2 text-forest" />
            {(['en', 'ta', 'hi'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleLangChange(lang)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  settings.language === lang ? 'bg-forest text-white' : 'text-ink/70 hover:bg-sage-light'
                }`}
              >
                {lang === 'en' ? 'English' : lang === 'ta' ? 'தமிழ்' : 'हिन्दी'}
              </button>
            ))}
          </div>
        }
      />

      <PageVisualBanner
        imageSrc={farmerAdvisoryImg}
        imageAlt="Farmer inspecting vegetable rows with digital advisory tablet"
        badge={`Active Language: ${content.label}`}
        title="Clear, Actionable Guidance in Your Language"
        subtitle="Switch seamlessly between English, Tamil, and Hindi for irrigation advice, crop protection, and seasonal tips."
      />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Advisory queries are saved to MongoDB (/api/advisory) using multilingual backend templates.'
            : 'Advisory cards and chat replies use predefined multilingual templates.'}
        </DemoNote>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="card card-pad">
          <StatusBadge status="info">Daily Insight</StatusBadge>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">{tipsOverride?.daily || content.dailyInsight}</p>
        </article>
        <article className="card card-pad">
          <div className="flex items-center gap-2 text-forest"><Droplets size={16} /><span className="text-xs font-bold uppercase">Irrigation Advice</span></div>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">{tipsOverride?.irrigation || content.irrigationTip}</p>
        </article>
        <article className="card card-pad">
          <div className="flex items-center gap-2 text-amberish"><ShieldAlert size={16} /><span className="text-xs font-bold uppercase">Crop Protection</span></div>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">{tipsOverride?.protection || content.protectionTip}</p>
        </article>
        <article className="card card-pad">
          <div className="flex items-center gap-2 text-forest"><Sun size={16} /><span className="text-xs font-bold uppercase">Seasonal Tip</span></div>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">{tipsOverride?.seasonal || content.seasonalTip}</p>
        </article>
      </div>

      <section className="card card-pad mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-sage-light p-2 text-forest"><Sparkles size={16} /></span>
            <div>
              <h2 className="font-display text-lg font-bold">Farmer Advisory Assistant ({content.label})</h2>
              <p className="text-xs text-ink/55">{isBackendSession ? 'Synced with /api/advisory' : 'Template-based Q&A'}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {content.prompts.map((p) => (
            <button key={p.q} type="button" onClick={() => sendPrompt(p.q, p.a)} className="btn py-1.5 text-xs">
              {p.q}
            </button>
          ))}
        </div>

        <div className="mt-4 max-h-72 space-y-3 overflow-y-auto rounded-2xl bg-ivory p-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xl rounded-2xl px-4 py-2.5 text-sm ${m.role === 'user' ? 'bg-forest text-white' : 'border border-ink/10 bg-white text-ink'}`}>
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); sendPrompt(input) }} className="mt-3 flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a question about irrigation, crops, or zones…" className="input-field" />
          <button type="submit" className="btn-primary shrink-0 px-4"><Send size={15} /> Send</button>
        </form>
      </section>
    </>
  )
}
