import type {MetadataRoute} from 'next'
import {allPaths,href} from '@/content/site'
export default function sitemap(): MetadataRoute.Sitemap {
  const cataloguePages = allPaths.flatMap(path => (['ar', 'en'] as const).map(lang => ({
    url: `https://nasaqfb.com${href(lang, path)}`,
    alternates: {languages: {
      ar: `https://nasaqfb.com${href('ar', path)}`,
      en: `https://nasaqfb.com${href('en', path)}`,
    }},
    changeFrequency: 'monthly' as const,
    priority: path ? 0.7 : 1,
  })))
  const languages = {en: 'https://nasaqfb.com/GA-MEP', ar: 'https://nasaqfb.com/ar/GA-MEP'}
  return [...cataloguePages, ...Object.values(languages).map(url => ({
    url, alternates: {languages}, changeFrequency: 'monthly' as const, priority: 0.7,
  }))]
}
