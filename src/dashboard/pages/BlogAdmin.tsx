import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { byDateDesc, cairoToday, deletePost, postStatus, savePost, slugify, useBlog, type BlogPost } from '@/lib/blog'
import { PageHeader, Card, Btn, Modal, Field, inputCls, Empty, Toggle, useTr, fmtDate } from '../ui'

const statusCls = { draft: 'bg-stone/10 text-stone', scheduled: 'bg-beige text-charcoal', live: 'bg-emerald text-ivory' }

const blank = (): BlogPost => ({
  slug: '', publish_at: cairoToday(), is_published: true,
  category: '', category_ar: '', title: '', title_ar: '', excerpt: '', excerpt_ar: '', body: '', body_ar: '',
})

export default function BlogAdmin() {
  const tr = useTr()
  const { lang, l } = useLang()
  const posts = useBlog()
  const today = cairoToday()
  const [filter, setFilter] = useState<'all' | 'live' | 'scheduled' | 'draft'>('all')
  const [edit, setEdit] = useState<{ f: BlogPost; original?: string } | null>(null)
  const sorted = useMemo(() => [...posts].sort(byDateDesc), [posts])
  const shown = sorted.filter((p) => filter === 'all' || postStatus(p, today) === filter)
  const label = { live: tr('Live', 'ظاهر'), scheduled: tr('Scheduled', 'مجدول'), draft: tr('Draft', 'مسودة') }
  const count = (s: keyof typeof label) => posts.filter((p) => postStatus(p, today) === s).length

  const f = edit?.f
  const up = (patch: Partial<BlogPost>) => edit && setEdit({ ...edit, f: { ...edit.f, ...patch } })
  const slug = f ? f.slug || slugify(f.title || f.title_ar) : ''
  const clash = !!f && slug !== edit?.original && posts.some((p) => p.slug === slug)
  const canSave = !!f && !!(f.title || f.title_ar) && !!f.publish_at && !clash

  const pair = (key: 'category' | 'title' | 'excerpt' | 'body', en: string, ar: string, rows?: number) => {
    if (!f) return null
    const El = rows ? 'textarea' : 'input'
    const k_ar = `${key}_ar` as const
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <Field label={en}><El rows={rows} dir="ltr" className={inputCls} value={f[key]} onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => up({ [key]: e.target.value })} /></Field>
        <Field label={ar}><El rows={rows} dir="rtl" className={inputCls} value={f[k_ar]} onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => up({ [k_ar]: e.target.value })} /></Field>
      </div>
    )
  }

  return (
    <>
      <PageHeader title={tr('Blog', 'المدونة')}
        sub={tr('A scheduled post appears on the website by itself on its publish date (Cairo time).', 'المقال المجدول بيظهر على الموقع لوحده يوم تاريخ النشر (بتوقيت القاهرة).')}
        actions={<>
          <Link to="/blog" target="_blank" className="inline-flex items-center gap-2 rounded-full border border-deep/15 px-4 py-2.5 text-sm font-medium text-deep hover:bg-deep/5"><ExternalLink className="size-4" />{tr('View blog', 'عرض المدونة')}</Link>
          <Btn onClick={() => setEdit({ f: blank() })}><Plus className="size-4" />{tr('New post', 'مقال جديد')}</Btn>
        </>} />

      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'live', 'scheduled', 'draft'] as const).map((k) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-4 py-2 text-sm transition-colors ${filter === k ? 'bg-deep text-ivory' : 'border border-deep/15 text-deep hover:bg-deep/5'}`}>
            {k === 'all' ? `${tr('All', 'الكل')} (${posts.length})` : `${label[k]} (${count(k)})`}
          </button>
        ))}
      </div>

      <Card>
        {shown.length === 0 ? <Empty>{tr('No posts here', 'مفيش مقالات هنا')}</Empty> : (
          <div className="divide-y divide-deep/5">
            {shown.map((p) => {
              const st = postStatus(p, today)
              return (
                <div key={p.slug} className="flex flex-col gap-3 py-3 md:flex-row md:items-center">
                  <div className="w-32 shrink-0 text-sm text-stone">{fmtDate(p.publish_at, lang, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-charcoal">{l(p, 'title')}</div>
                    <div className="truncate text-xs text-stone">{l(p, 'category')}</div>
                  </div>
                  <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[0.7rem] font-medium ${statusCls[st]}`}>{label[st]}</span>
                  <div className="flex gap-2">
                    <Btn variant="ghost" aria-label={tr('Edit', 'تعديل')} onClick={() => setEdit({ f: structuredClone(p), original: p.slug })}><Pencil className="size-4" /></Btn>
                    <Btn variant="ghost" aria-label={tr('Delete', 'حذف')} onClick={() => { if (window.confirm(tr('Delete this post?', 'تحذف المقال ده؟'))) deletePost(p.slug) }}><Trash2 className="size-4" /></Btn>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <Modal open={!!edit} wide onClose={() => setEdit(null)} title={edit?.original ? tr('Edit post', 'تعديل مقال') : tr('New post', 'مقال جديد')}>
        {f && (
          <div className="grid gap-4">
            <div className="grid gap-3 md:grid-cols-3">
              <Field label={tr('Publish date (shown from this day)', 'تاريخ النشر (بيظهر من اليوم ده)')}><input type="date" className={inputCls} value={f.publish_at} onChange={(e) => up({ publish_at: e.target.value })} /></Field>
              <Field label={tr('Link (slug)', 'الرابط')}>
                <input dir="ltr" className={inputCls} value={f.slug} placeholder={slug} onChange={(e) => up({ slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} />
                {clash && <span className="mt-1 block text-xs text-red-700">{tr('This link is already used', 'الرابط ده مستخدم')}</span>}
              </Field>
              <div className="flex items-center gap-3 self-end pb-2.5 text-sm text-charcoal"><Toggle on={f.is_published} onChange={(v) => up({ is_published: v })} />{tr('Published (not a draft)', 'منشور (مش مسودة)')}</div>
            </div>
            {pair('category', tr('Category (English)', 'القسم (إنجليزي)'), tr('Category (Arabic)', 'القسم (عربي)'))}
            {pair('title', tr('Title (English)', 'العنوان (إنجليزي)'), tr('Title (Arabic)', 'العنوان (عربي)'))}
            {pair('excerpt', tr('Summary (English)', 'الملخص (إنجليزي)'), tr('Summary (Arabic)', 'الملخص (عربي)'), 2)}
            {pair('body', tr('Body (English, blank line between paragraphs)', 'النص (إنجليزي)'), tr('Body (Arabic)', 'النص (عربي، سطر فاضي بين الفقرات)'), 10)}
            <div className="flex justify-end gap-2">
              <Btn variant="ghost" onClick={() => setEdit(null)}>{tr('Cancel', 'إلغاء')}</Btn>
              <Btn disabled={!canSave} onClick={() => { savePost({ ...f, slug }, edit?.original); setEdit(null) }}>{tr('Save', 'حفظ')}</Btn>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
