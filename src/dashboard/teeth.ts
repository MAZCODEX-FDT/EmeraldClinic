import type { DentalChartEntry, ToothCondition } from '@/lib/store'

/** MazMed ToothConditions::CONDITIONS, with chart colours in the Emerald palette. */
export const CONDITIONS: Record<ToothCondition, { en: string; ar: string; fill: string; stroke: string }> = {
  caries: { en: 'Caries', ar: 'تسوس', fill: '#17201D', stroke: '#17201D' },
  fracture: { en: 'Fracture', ar: 'كسر', fill: '#E9DCC3', stroke: '#17201D' },
  periapical: { en: 'Periapical lesion', ar: 'التهاب حول الجذر', fill: '#E9DCC3', stroke: '#686F6A' },
  impacted: { en: 'Impacted', ar: 'مدفونة', fill: '#F4F6F4', stroke: '#686F6A' },
  missing: { en: 'Missing', ar: 'مفقودة', fill: 'transparent', stroke: '#686F6A' },
  filling: { en: 'Filling', ar: 'حشو', fill: '#BFE3D3', stroke: '#007F58' },
  sealant: { en: 'Sealant', ar: 'سيلانت', fill: '#EAF1ED', stroke: '#007F58' },
  inlay_onlay: { en: 'Inlay / onlay', ar: 'إنلاي / أونلاي', fill: '#BFE3D3', stroke: '#04432F' },
  rct: { en: 'Root canal', ar: 'علاج عصب', fill: '#007F58', stroke: '#04432F' },
  post_core: { en: 'Post & core', ar: 'وتد', fill: '#007F58', stroke: '#022A1E' },
  crown: { en: 'Crown', ar: 'تاج', fill: '#04432F', stroke: '#022A1E' },
  veneer: { en: 'Veneer', ar: 'فينير', fill: '#FFFFFF', stroke: '#04432F' },
  bridge_abutment: { en: 'Bridge abutment', ar: 'دعامة كوبري', fill: '#04432F', stroke: '#BFE3D3' },
  bridge_pontic: { en: 'Bridge pontic', ar: 'جسم كوبري', fill: '#05704F', stroke: '#BFE3D3' },
  implant: { en: 'Implant', ar: 'زراعة', fill: '#05704F', stroke: '#BFE3D3' },
  extraction: { en: 'Extraction', ar: 'خلع', fill: '#F4F6F4', stroke: '#17201D' },
}

export const ENTRY_STATUS = { existing: ['Existing', 'موجود'], planned: ['Planned', 'مخطط'], completed: ['Completed', 'تم'] } as const

const HEALTHY = { fill: '#FFFFFF', stroke: '#BFE3D3' }

/** What a tooth shows on the chart: the latest existing/completed entry. Planned entries appear as a marker. */
export function toothLook(entries: DentalChartEntry[], fdi: number) {
  const done = entries.filter((e) => e.tooth === fdi && e.status !== 'planned')
  const top = done[done.length - 1]
  return {
    condition: top?.condition,
    ...(top ? CONDITIONS[top.condition] : HEALTHY),
    planned: entries.some((e) => e.tooth === fdi && e.status === 'planned'),
    missing: done.some((e) => e.condition === 'missing' || e.condition === 'extraction'),
  }
}
