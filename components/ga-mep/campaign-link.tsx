'use client'
import {useEffect, useState, type AnchorHTMLAttributes} from 'react'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {href: string}

// Keep a partner or campaign referral when visitors change language or open the enquiry form.
export default function CampaignLink({href, ...props}: Props) {
  const [target, setTarget] = useState(href)
  useEffect(() => {
    const destination = new URL(href, window.location.origin)
    const incoming = new URLSearchParams(window.location.search)
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      const value = incoming.get(key)
      if (value) destination.searchParams.set(key, value.slice(0, 200))
    }
    setTarget(destination.pathname + destination.search + destination.hash)
  }, [href])
  return <a {...props} href={target}/>
}
