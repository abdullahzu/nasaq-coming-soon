import type {Metadata} from 'next'
import {copy, type CampaignLanguage} from './copy'

export const campaignPaths = {en: '/GA-MEP', ar: '/ar/GA-MEP'}
export function campaignMetadata(lang: CampaignLanguage): Metadata {
  const {title, description, heroAlt} = copy[lang]
  const path = campaignPaths[lang]
  const image = {url: '/ga-mep-media/share.jpg?v=counter', width: 1200, height: 630, alt: heroAlt}
  return {
    metadataBase: new URL('https://nasaqfb.com'), title, description,
    alternates: {canonical: path, languages: {...campaignPaths, 'x-default': campaignPaths.en}},
    openGraph: {type: 'website', title, description, url: path, siteName:'NASAQ', locale:lang === 'ar' ? 'ar_SA' : 'en_GB', images:[image]},
    twitter: {card:'summary_large_image', title, description, images:[image]},
  }
}
