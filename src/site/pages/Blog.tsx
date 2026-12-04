import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { useLivePosts, type BlogPost } from '@/lib/blog'
import { PageHero } from './PageHero'
import { Cta } from '../sections/Cta'

function useMeta(title: string, description: string) {
  useEffect(() => {
    const prev = document.title
    const tag = document.querySelector('meta[name="description"]')
    const prevDesc = tag?.getAttribute('content') ?? ''
    document.title = title
    if (description) tag?.setAttribute('content', description)
    return () => { document.title = prev; tag?.setAttribute('content', prevDesc) }
  }, [title, description])
}

const fmt = (d: string, lang: string) => new Date(`${d}T12:00:00`).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function PostCard({ p }: { p: BlogPost }) {
  const { l, lang } = useLang()
  return (
    <Link to={`/blog/${p.slug}`} className="group flex flex-col rounded-[1.75rem] border border-deep/10 bg-white p-7 transition-all hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(14,77,60,.35)]">
      <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-charcoal/55">
        <span className="rounded-full bg-jade/50 px-3 py-1 text-deep">{l(p, 'category')}</span>
        <span>{fmt(p.publish_at, lang)}</span>
      </div>
      <h2 className={`${lang === 'ar' ? 'font-ar-display' : 'font-display'} text-2xl leading-snug text-charcoal group-hover:text-emerald`}>{l(p, 'title')}</h2>
      <p className="mt-3 leading-relaxed text-charcoal/65">{l(p, 'excerpt')}</p>
    </Link>
  )
}

export function BlogIndex() {
  const { lang } = useLang()
  const posts = useLivePosts()
  const ar = lang === 'ar'
  useMeta(ar ? 'مقالات عن صحة الأسنان | إميرالد لطب الأسنان' : 'Dental health articles | Emerald Dental Clinic',
    ar ? 'مقالات بسيطة من أطباء إميرالد عن الوقاية والحشو واللثة والتجميل وأسنان الأطفال.' : 'Plain-language articles from the Emerald dentists on prevention, fillings, gums, cosmetic care and children\'s teeth.')
  return (
    <>
      <PageHero eyebrow={ar ? 'المدونة' : 'Journal'} title={ar ? 'نشرح قبل ما نعالج.' : 'We explain before we treat.'} sub={ar ? 'مقالات قصيرة تساعدك تفهم سنانك وتقرر وانت مرتاح.' : 'Short reads that help you understand your teeth and decide with confidence.'} />
      <section className="px-6 pb-24">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <PostCard key={p.slug} p={p} />)}
        </div>
        {posts.length === 0 && <p className="mx-auto max-w-6xl text-charcoal/60">{ar ? 'المقالات جاية قريب.' : 'Articles are coming soon.'}</p>}
      </section>
      <Cta />
    </>
  )
}

export function BlogArticle() {
  const { slug } = useParams()
  const { l, lang } = useLang()
  const ar = lang === 'ar'
  const posts = useLivePosts()
  const post = posts.find((p) => p.slug === slug)
  useMeta(post ? `${l(post, 'title')} | ${ar ? 'إميرالد لطب الأسنان' : 'Emerald Dental Clinic'}` : (ar ? 'المقال غير متاح' : 'Article not available'), post ? l(post, 'excerpt') : '')
  const Back = ar ? ArrowRight : ArrowLeft
  const back = <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-emerald hover:text-deep"><Back className="size-4" />{ar ? 'كل المقالات' : 'All articles'}</Link>

  if (!post) return (
    <section className="px-6 pt-44 pb-28">
      <div className="mx-auto max-w-3xl">
        <h1 className={`${ar ? 'font-ar-display' : 'font-display'} text-4xl text-charcoal`}>{ar ? 'المقال ده مش متاح' : 'This article is not available'}</h1>
        <div className="mt-6">{back}</div>
      </div>
    </section>
  )

  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 3)
  return (
    <>
      <article className="px-6 pt-40 pb-20 md:pt-48">
        <div className="mx-auto max-w-3xl">
          {back}
          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-charcoal/55">
            <span className="rounded-full bg-jade/50 px-3 py-1 text-deep">{l(post, 'category')}</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />{fmt(post.publish_at, lang)}</span>
          </div>
          <h1 className={`${ar ? 'font-ar-display leading-[1.25]' : 'font-display leading-[1.05] tracking-[-0.02em]'} mt-5 text-4xl text-charcoal md:text-5xl`}>{l(post, 'title')}</h1>
          <p className="mt-6 text-xl leading-relaxed text-charcoal/65">{l(post, 'excerpt')}</p>
          <div className="mt-10 space-y-6 text-lg leading-[1.9] text-charcoal/85">
            {l(post, 'body').split(/\n\s*\n/).map((para, i) => <p key={i} className="whitespace-pre-line">{para.trim()}</p>)}
          </div>
          <p className="mt-12 border-t border-deep/10 pt-6 text-sm text-charcoal/50">{ar ? 'المعلومات دي للتوعية ومش بديل عن الكشف.' : 'This article is for general information and does not replace an examination.'}</p>
        </div>
      </article>
      {more.length > 0 && (
        <section className="px-6 pb-24">
          <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">{more.map((p) => <PostCard key={p.slug} p={p} />)}</div>
        </section>
      )}
      <Cta />
    </>
  )
}
