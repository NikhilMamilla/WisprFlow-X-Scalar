import { useState } from 'react'
import Footer from '../components/Footer'
import Header from '../components/Header'
import LanguageSwitch from '../components/LanguageSwitch'
import ExploreScreen from './ExploreScreen'
import type { StringLang } from '../i18n/strings'
import { lastEvaluation } from '../explore/session'
import { navigate } from '../router'

// /explore is the explorer reached outside the voice journey — from the landing
// page, a shared link, or the browser back button after a run. It carries its own
// language switcher (like /about) and shows per-scheme results only when this tab
// has just completed an evaluation.
export default function ExplorePage() {
  const [lang, setLang] = useState<StringLang>('en')
  const evaluation = lastEvaluation()

  return (
    <div className="flow">
      <Header lang={lang} onBack={() => navigate('/')} />
      <div className="screen-enter">
        <LanguageSwitch value={lang} onChange={setLang} />
        <ExploreScreen
          lang={lang}
          results={evaluation?.results ?? []}
          onStartCheck={() => navigate('/start')}
        />
      </div>
      <Footer lang={lang} />
    </div>
  )
}
