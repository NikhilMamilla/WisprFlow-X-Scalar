import { useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import LanguageSwitch from '../components/LanguageSwitch'
import AboutScreen from './AboutScreen'
import type { StringLang } from '../i18n/strings'
import { navigate } from '../router'
import './AboutPage.css'

// Reached directly at /about (e.g. from the landing page), so unlike the
// in-flow About toggle it has no dialog language to read — it carries its
// own small language switcher instead, defaulting to Hinglish.
export default function AboutPage() {
  const [lang, setLang] = useState<StringLang>('en')

  return (
    <div className="flow">
      <Header lang={lang} />
      <div className="about-page">
        <LanguageSwitch value={lang} onChange={setLang} />
        <AboutScreen lang={lang} onBack={() => navigate('/')} />
      </div>
      <Footer lang={lang} />
    </div>
  )
}
