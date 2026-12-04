/**
 * Google Analytics 4 and Meta (Facebook) Pixel, loaded only when their IDs are set at build
 * time: VITE_GA4_ID=G-XXXXXXXXXX and VITE_META_PIXEL_ID=123456789012345 (in .env.local, or as
 * repository variables for the GitHub build). Empty = nothing is loaded and every call here
 * does nothing. Start it from the public site only, never from the dashboard.
 *
 * WhatsApp and phone clicks are reported as leads automatically; forms call trackLead().
 */
const GA4_ID = (import.meta.env.VITE_GA4_ID ?? '').trim()
const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID ?? '').trim()

type Fn = (...args: unknown[]) => void
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Fn
    fbq?: Fn & { callMethod?: Fn; queue?: unknown[]; loaded?: boolean; version?: string; push?: Fn }
    _fbq?: unknown
  }
}

let started = false

function addScript(src: string) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

export function startAnalytics() {
  if (started || typeof window === 'undefined' || navigator.webdriver || (!GA4_ID && !PIXEL_ID)) return
  started = true

  if (GA4_ID) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function gtag() {
      // gtag.js expects the arguments object itself, as in Google's snippet
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments)
    }
    window.gtag('js', new Date())
    window.gtag('config', GA4_ID)
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`)
  }

  if (PIXEL_ID && !window.fbq) {
    const fbq: NonNullable<Window['fbq']> = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue!.push(args)
    }
    fbq.queue = []
    fbq.loaded = true
    fbq.version = '2.0'
    fbq.push = fbq
    window.fbq = fbq
    window._fbq = fbq
    addScript('https://connect.facebook.net/en_US/fbevents.js')
    fbq('init', PIXEL_ID)
    fbq('track', 'PageView')
  }

  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]')
    const href = a?.getAttribute('href') || ''
    if (/wa\.me|whatsapp\.com/i.test(href)) trackLead('whatsapp')
    else if (/^tel:/i.test(href)) trackLead('phone')
  })
}

/** A lead: a WhatsApp or phone click, or a submitted form ('booking_form', 'contact_form', …) */
export function trackLead(method: string) {
  window.gtag?.('event', 'generate_lead', { method })
  window.fbq?.('track', method.endsWith('_form') ? 'Lead' : 'Contact', { method })
}
