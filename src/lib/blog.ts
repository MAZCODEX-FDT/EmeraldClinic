import { useSyncExternalStore } from 'react'
import { page } from './mazmed/live'
import { seedPosts } from '@/content/blog-posts'

/**
 * Blog posts with a publish date. A post shows on the website only when it is published AND its
 * publish date (Cairo) has arrived, so posts can be written ahead and go live on their own.
 * Bilingual columns follow the MazMed convention (`title` / `title_ar`), so loc() works on them.
 *
 * Off MazMed: the seed posts plus anything added in the demo dashboard (kept in this browser).
 * On MazMed: posts come from window.__MAZMED__.posts when MazMed provides them, else the seed posts.
 */
export type BlogPost = {
  slug: string
  publish_at: string // YYYY-MM-DD, the Cairo date the post goes live
  is_published: boolean // false = draft, never shown
  category: string; category_ar: string
  title: string; title_ar: string
  excerpt: string; excerpt_ar: string
  body: string; body_ar: string // paragraphs separated by a blank line
}

type State = { posts: BlogPost[]; removed: string[] }
const KEY = 'emerald.blog.v1'
const livePosts = page?.posts

export function cairoToday(now: Date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}
export const isLive = (p: BlogPost, today = cairoToday()) => p.is_published && !!p.publish_at && p.publish_at <= today
export function postStatus(p: BlogPost, today = cairoToday()): 'draft' | 'scheduled' | 'live' {
  if (!p.is_published) return 'draft'
  return p.publish_at > today ? 'scheduled' : 'live'
}
export const byDateDesc = (a: BlogPost, b: BlogPost) => b.publish_at.localeCompare(a.publish_at)

function load(): State {
  if (page) return { posts: livePosts ?? structuredClone(seedPosts), removed: [] }
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw) as State
      // Seed posts added in later releases join the saved list unless the admin deleted them.
      const have = new Set(saved.posts.map((p) => p.slug))
      const removed = new Set(saved.removed ?? [])
      return { posts: [...saved.posts, ...seedPosts.filter((p) => !have.has(p.slug) && !removed.has(p.slug))], removed: [...removed] }
    }
  } catch { /* ignore */ }
  return { posts: structuredClone(seedPosts), removed: [] }
}

let state = load()
const listeners = new Set<() => void>()
function set(next: State) {
  state = next
  if (!page) { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* quota / private */ } }
  listeners.forEach((l) => l())
}
function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } }

export function useBlog() { return useSyncExternalStore(subscribe, () => state).posts }
export function useLivePosts() { return useBlog().filter((p) => isLive(p)).sort(byDateDesc) }

export function savePost(post: BlogPost, original?: string) {
  const key = original ?? post.slug
  const exists = state.posts.some((p) => p.slug === key)
  set({ ...state, posts: exists ? state.posts.map((p) => (p.slug === key ? post : p)) : [post, ...state.posts] })
}
export function deletePost(slug: string) {
  set({ posts: state.posts.filter((p) => p.slug !== slug), removed: [...new Set([...state.removed, slug])] })
}
export function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, '-').replace(/^-+|-+$/g, '') || `post-${Date.now().toString(36)}`
}
