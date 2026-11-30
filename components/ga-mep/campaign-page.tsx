import {Fragment} from 'react'
import {ArrowRight, Cable, Download, DraftingCompass, Expand, Globe2, Layers2, Mail, PanelsTopLeft, Route} from 'lucide-react'
import {copy, type CampaignLanguage} from './copy'
import {campaignPaths} from './metadata'
import CampaignLink from './campaign-link'
import './campaign.css'

const drawings = [
  {file: 'flow', icon: Route},
  {file: 'equipment', icon: PanelsTopLeft},
  {file: 'services', icon: Cable},
] as const
const guide = '/ga-mep-media/NASAQ_Kitchen_Planning_GA_MEP.pdf'

export default function CampaignPage({lang}: {lang: CampaignLanguage}) {
  const c = copy[lang]
  const other = lang === 'en' ? 'ar' : 'en'
  const enquiry = '/' + lang + '?intent=ga-mep#contact'
  const email = 'mailto:growth@nasaqfb.com?subject=' + encodeURIComponent(c.subject) + '&body=' + encodeURIComponent(c.emailBody)

  return <div className="gm" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <a className="skip" href="#ga-mep-main">{c.skip}</a>
    <header className="gm-top">
      <div className="gm-wrap gm-nav">
        <a className="gm-logo" href={'/' + lang} aria-label={c.home}>
          <img src="/brand/nasaq-horizontal.webp" alt="NASAQ | نَسَق" width="180" height="59"/>
        </a>
        <nav aria-label={c.nav}><a href="#drawing">{c.example}</a><a href="#scope">{c.scope}</a></nav>
        <div className="gm-tools">
          <CampaignLink className="gm-language" href={campaignPaths[other]} lang={other} hrefLang={other}><Globe2 aria-hidden="true" size={16}/>{c.other}</CampaignLink>
          <CampaignLink className="gm-button gm-header-cta" href={enquiry}>{c.discuss}</CampaignLink>
        </div>
      </div>
    </header>

    <main id="ga-mep-main" tabIndex={-1}>
      <section className="gm-hero" aria-labelledby="gm-title">
        <div className="gm-wrap gm-hero-grid">
          <div className="gm-hero-copy">
            <p className="gm-eyebrow">{c.kicker}</p>
            <h1 id="gm-title">{c.h1} <span>{c.accent}</span></h1>
            <p className="gm-intro">{c.intro}</p>
            <div className="gm-actions">
              <CampaignLink className="gm-button" href={enquiry}>{c.discuss}<ArrowRight size={18} className="gm-arrow" aria-hidden="true"/></CampaignLink>
              <a className="gm-text-link" href={guide} download><Download size={16} aria-hidden="true"/>{c.download}</a>
            </div>
          </div>

          <section className="gm-desk" id="drawing" aria-labelledby="drawing-heading">
            <header className="gm-desk-header">
              <h2 id="drawing-heading"><Layers2 size={19} aria-hidden="true"/>{c.exampleHeading}</h2>
            </header>
            <fieldset className="gm-sheets">
              <legend className="gm-sr">{c.layerLabel}</legend>
              {drawings.map(({file, icon: Icon}, i) => <Fragment key={file}>
                <input className="gm-radio" id={'gm-' + file} name="gm-layer" type="radio" defaultChecked={i === 0} aria-controls={'gm-panel-' + file}/>
                <label className="gm-tab" htmlFor={'gm-' + file}><Icon size={15} aria-hidden="true"/>{c.layerCopy[i].label}</label>
              </Fragment>)}
              {drawings.map(({file}, i) => <figure className={'gm-panel gm-panel-' + file} id={'gm-panel-' + file} key={file}>
                <a className="gm-drawing-link" href={'/ga-mep-media/' + file + '-' + lang + '.svg'} title={c.fullDrawing} aria-label={c.fullDrawing + ' · ' + c.layerCopy[i].label}>
                  <img src={'/ga-mep-media/' + file + '-' + lang + '.svg'} alt={c.layerCopy[i].alt} width="620" height="370"/>
                  <span className="gm-expand"><Expand size={18} aria-hidden="true"/></span>
                </a>
                <figcaption><h3>{c.layerCopy[i].head}</h3><p>{c.layerCopy[i].body}</p></figcaption>
              </figure>)}
            </fieldset>
          </section>
        </div>
      </section>

      <section className="gm-wrap gm-section" id="scope" aria-labelledby="scope-heading">
        <div className="gm-section-head"><p className="gm-eyebrow">{c.scopeKicker}</p><h2 id="scope-heading">{c.scopeHeading}</h2></div>
        <div className="gm-stages">{c.stages.map(stage => <article className="gm-stage" key={stage.tag}>
          <div className="gm-stage-title"><span className="gm-tag" dir="ltr">{stage.tag}</span><h3>{stage.name}</h3></div>
          <p>{stage.body}</p>
          <div className="gm-output"><strong>{c.outputLabel}</strong><p>{stage.output}</p></div>
        </article>)}</div>
        <aside className="gm-handoff"><DraftingCompass size={24} aria-hidden="true"/><div><h3>{c.handover}</h3><p>{c.handoverBody}</p></div></aside>
      </section>

      <section className="gm-brief" id="brief" aria-labelledby="brief-heading">
        <div className="gm-wrap gm-brief-inner">
          <div><p className="gm-eyebrow">{c.briefKicker}</p><h2 id="brief-heading">{c.briefHead}</h2><p className="gm-brief-text">{c.briefText}</p></div>
          <div className="gm-brief-actions">
            <CampaignLink className="gm-button" href={enquiry}>{c.contactLabel}<ArrowRight size={18} className="gm-arrow" aria-hidden="true"/></CampaignLink>
            <a className="gm-text-link" href={email}><Mail size={17} aria-hidden="true"/>{c.email}</a>
            <p>{c.note}</p>
          </div>
        </div>
      </section>
    </main>

    <footer className="gm-footer"><div className="gm-wrap gm-footer-row">
      <a className="gm-logo" href={'/' + lang} aria-label={c.home}><img src="/brand/nasaq-horizontal.webp" alt="NASAQ | نَسَق" width="145" height="48" loading="lazy"/></a>
      <p>{c.footer}</p><div><a href={'/' + lang + '/services'}>{c.allServices}</a><a href={'/' + lang + '/privacy'}>{c.privacy}</a></div>
    </div></footer>
  </div>
}
