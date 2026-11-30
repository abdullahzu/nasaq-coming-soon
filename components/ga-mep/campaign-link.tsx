'use client'
import {useEffect, useState, type AnchorHTMLAttributes} from 'react'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {href: string; keepDrawing?: boolean}
const sheetNames = ['flow', 'equipment', 'services']

export default function CampaignLink({href, keepDrawing = false, ...props}: Props) {
  const [target, setTarget] = useState(href)
  useEffect(() => {
    const destination = new URL(href, window.location.origin)
    const incoming = new URLSearchParams(window.location.search)
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      const value = incoming.get(key)
      if (value) destination.searchParams.set(key, value.slice(0, 200))
    }
    const update = () => setTarget(destination.pathname + destination.search + destination.hash)
    if (!keepDrawing) {
      update()
      return
    }
    const sheets = document.querySelector<HTMLFieldSetElement>('.gm-sheets')
    const requested = incoming.get('sheet') || ''
    if (sheetNames.includes(requested)) {
      const radio = document.getElementById('gm-' + requested) as HTMLInputElement | null
      if (radio) radio.checked = true
    }
    function updateSheetLink() {
      const selected = sheets?.querySelector<HTMLInputElement>('input:checked')?.value
      if (selected && sheetNames.includes(selected) && selected !== 'flow') {
        destination.searchParams.set('sheet', selected)
        destination.hash = 'drawing'
      } else {
        destination.searchParams.delete('sheet')
        destination.hash = ''
      }
      update()
    }
    updateSheetLink()
    sheets?.addEventListener('change', updateSheetLink)
    return () => sheets?.removeEventListener('change', updateSheetLink)
  }, [href, keepDrawing])
  return <a {...props} href={target}/>
}
