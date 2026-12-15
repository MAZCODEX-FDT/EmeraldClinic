import { useLang } from '@/lib/i18n'

/** Width ÷ height of the final mark and horizontal lockup (branding/logo-final/svg). */
const MARK_RATIO = 375.12 / 257.04
const LOCKUP_RATIO = 375.12 / 127.92

/**
 * Emarled's mark (final logo, Dec 2026): a looped "e" that runs into a smile.
 * "light" is the colourway for light backgrounds (Emerald Deep), "dark" the one for
 * Emerald Deep backgrounds (Ivory). `size` is the mark's height in px; the mark is wider than tall.
 */
export function Mark({ size = 40, tone = 'light', className = '', opacity }: { size?: number; tone?: 'light' | 'dark'; className?: string; opacity?: number }) {
  return (
    <img
      src={tone === 'dark' ? '/brand/emarled-mark-ivory.svg' : '/brand/emarled-mark-green.svg'}
      width={Math.round(size * MARK_RATIO)}
      height={size}
      alt=""
      aria-hidden
      draggable={false}
      className={`select-none object-contain ${className}`}
      style={opacity === undefined ? undefined : { opacity }}
    />
  )
}

/**
 * The primary logo. English uses the outlined horizontal lockup from the final logo files:
 * lowercase "emarled" (Nunito Black) with "dental clinic" (Nunito ExtraBold, spaced) under it.
 * Arabic keeps the Latin wordmark (one spelling everywhere) with "لطب الأسنان" under it, as in the
 * stacked Arabic lockup; Noto Kufi Arabic stands in for Milligram until its licence is bought.
 * `size` is roughly the mark's height in px.
 */
export function Logo({ light = false, size = 38 }: { light?: boolean; size?: number }) {
  const { lang } = useLang()
  if (lang === 'ar') {
    const name = light ? 'text-ivory' : 'text-deep'
    const sub = light ? 'text-beige' : 'text-emerald'
    return (
      <span className="inline-flex items-center gap-2" dir="ltr">
        <Mark size={size * 0.95} tone={light ? 'dark' : 'light'} />
        <span className="flex flex-col items-center leading-none">
          <span className={name} style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 900, fontSize: size * 0.72, letterSpacing: '-0.01em' }}>emarled</span>
          <span className={sub} style={{ fontFamily: '"Noto Kufi Arabic", sans-serif', fontWeight: 700, fontSize: size * 0.34, marginTop: size * 0.08 }} dir="rtl">لطب الأسنان</span>
        </span>
      </span>
    )
  }
  const h = size * 1.6
  return (
    <img
      src={light ? '/brand/emarled-logo-horizontal-ivory.svg' : '/brand/emarled-logo-horizontal-green.svg'}
      width={Math.round(h * LOCKUP_RATIO)}
      height={Math.round(h)}
      alt="Emarled Dental Clinic"
      draggable={false}
      className="select-none"
    />
  )
}
