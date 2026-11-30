import {Fragment} from 'react'
import {Cable, DraftingCompass, PanelsTopLeft, Globe2, Mail} from 'lucide-react'
import {copy, type CampaignLanguage} from './copy'
import {campaignPaths} from './metadata'
import CampaignLink from './campaign-link'
import './campaign.css'

const layers = ['flow', 'equipment', 'services'] as const
const icons = [DraftingCompass, PanelsTopLeft, Cable]

export default function CampaignPage({lang}: {lang: CampaignLanguage}) {
  const c = copy[lang]
  const other = lang === 'en' ? 'ar' : 'en'
  const email = 'mailto:growth@nasaqfb.com?subject=' + encodeURIComponent(c.subject) + '&body=' + encodeURIComponent(c.emailBody)
  return <div className="gm" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <a className="skip" href="#ga-mep-main">{c.skip}</a>
    <header className="gm-top"><div className="gm-wrap gm-nav">
      <a className="gm-logo" href={'/' + lang} aria-label={c.home}>
        <img src="/brand/nasaq-horizontal.webp" alt="NASAQ | نَسَق" width="180" height="59"/>
      </a>
      <nav aria-label={c.nav}><a href="#scope">{c.scope}</a><a href="#drawing">{c.example}</a></nav>
      <div className="gm-tools"><CampaignLink className="gm-language" href={campaignPaths[other]} lang={other} hrefLang={other}><Globe2 size={16} aria-hidden="true"/>{c.other}</CampaignLink>
        <a className="gm-button gm-header-cta" href="#brief">{c.discuss}</a></div>
    </div></header>

    <main id="ga-mep-main" tabIndex={-1}>
      <section className="gm-hero" aria-labelledby="gm-title">
        <div className="gm-hero-inner">
          <div className="gm-hero-copy">
            <div className="gm-kicker gm-hero-label"><span className="gm-rule" aria-hidden="true"/>{c.kicker}</div>
            <h1 id="gm-title">{c.h1} <span>{c.accent}</span></h1>
            <p>{c.intro}</p>
            <div className="gm-actions"><a className="gm-button gm-light" href="#brief">{c.discuss}</a><a className="gm-under" href="#drawing">{c.example}</a></div>
          </div>
          <figure className="gm-photo">
            <img src="/ga-mep-media/hero.webp" srcSet="/ga-mep-media/hero-small.webp 770w, /ga-mep-media/hero.webp 1450w" sizes="(max-width: 800px) 100vw, 56vw" alt={c.heroAlt} width="1450" height="967" fetchPriority="high"/>
            <figcaption><span>{c.caption}</span><span>{c.concept}</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="gm-wrap gm-scope gm-section" id="scope" aria-labelledby="scope-heading">
        <div className="gm-section-head"><p className="gm-kicker">{c.scopeKicker}</p><h2 id="scope-heading">{c.scopeHeading}</h2></div>
        <div className="gm-stages">{c.stages.map((s, i) => {
          const Icon = icons[i]
          return <article key={s.tag} className="gm-stage">
            <div className="gm-stage-mark"><Icon size={28} strokeWidth={1.5} aria-hidden="true"/><span dir="ltr">{s.tag}</span></div>
            <h3>{s.name}</h3><p className="gm-question">{s.question}</p><p className="gm-stage-body">{s.body}</p>
            <div className="gm-output"><strong>{c.outputLabel}</strong><p>{s.output}</p></div>
          </article>
        })}</div>
      </section>

      <section className="gm-drawing gm-section" id="drawing" aria-labelledby="drawing-heading">
        <div className="gm-wrap gm-ex-grid">
          <div className="gm-ex-intro"><p className="gm-kicker">{c.exampleKicker}</p><h2 id="drawing-heading">{c.exampleHeading}</h2><p className="gm-summary">{c.exampleIntro}</p></div>
          <fieldset className="gm-sheets">
            <legend className="gm-sr">{c.layerLabel}</legend>
            {layers.map((key, i) => <Fragment key={key}>
              <input className="gm-radio" id={'gm-'+key} name="gm-layer" type="radio" defaultChecked={i===0} aria-controls={'gm-panel-'+key}/>
              <label className="gm-tab" htmlFor={'gm-'+key}>{c.layerCopy[i].label}</label>
            </Fragment>)}
            {layers.map((key, i) => <figure className={'gm-panel gm-panel-'+key} id={'gm-panel-'+key} key={key}>
              <div className="gm-drawing-label"><strong>{c.sheet}</strong><span>{c.drawingNote}</span></div>
              <img src={'/ga-mep-media/'+key+'-'+lang+'.svg'} alt={c.layerCopy[i].alt} width="620" height="370" loading="lazy"/>
              <figcaption><strong>{c.layerCopy[i].head}</strong><p>{c.layerCopy[i].body}</p><a className="gm-full-size" href={'/ga-mep-media/'+key+'-'+lang+'.svg'}>{c.fullDrawing}</a></figcaption>
            </figure>)}
          </fieldset>
          <aside className="gm-handoff"><h3>{c.handover}</h3><p>{c.handoverBody}</p></aside>
        </div>
      </section>

      <section className="gm-wrap gm-brief gm-section" id="brief" aria-labelledby="brief-heading">
        <div className="gm-brief-copy"><p className="gm-kicker">{c.briefKicker}</p><h2 id="brief-heading">{c.briefHead}</h2><p className="gm-summary">{c.briefText}</p></div>
        <div className="gm-brief-actions"><CampaignLink className="gm-button" href={'/'+lang+'?intent=ga-mep#contact'}>{c.contactLabel}</CampaignLink><a className="gm-email" href={email}><Mail size={18} aria-hidden="true"/>{c.email}</a><p>{c.note}</p></div>
      </section>
    </main>
    <footer className="gm-footer"><div className="gm-wrap gm-footer-row"><a className="gm-logo" href={'/' + lang} aria-label={c.home}><img src="/brand/nasaq-horizontal.webp" alt="NASAQ | نَسَق" width="155" height="51" loading="lazy"/></a><div><a href={'/'+lang+'/services'}>{c.allServices}</a><a href={'/'+lang+'/privacy'}>{c.privacy}</a></div></div></footer>
  </div>
}
