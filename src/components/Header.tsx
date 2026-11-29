import { t, type StringLang } from '../i18n/strings'

export default function Header({ lang = 'en', onBack }: { lang?: StringLang; onBack?: () => void }) {
  return (
    <header className="app-header">
      {onBack && (
        <button type="button" className="header-back" aria-label={t(lang, 'back_label')} onClick={onBack}>
          &larr;
        </button>
      )}
      <img className="app-logo" src="/Logo.png" alt="" />
      <span>Haq Bolo</span>
    </header>
  )
}
