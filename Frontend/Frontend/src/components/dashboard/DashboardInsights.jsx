import Icon from './Icon.jsx'
import { getPostDate } from '../../services/posts.js'

const metrics = [
  { key: 'published', label: 'Published posts', icon: 'send' },
  { key: 'drafts', label: 'Drafts', icon: 'edit' },
  { key: 'scheduled', label: 'Scheduled', icon: 'calendar' },
  { key: 'total', label: 'Total posts', icon: 'chart' },
]

export function MetricsBar({ counts }) {
  return (
    <section className="metrics-grid" aria-label="Post statistics">
      {metrics.map((metric) => (
        <article className="metric-card" key={metric.key}>
          <span className="metric-icon"><Icon name={metric.icon} size={15} /></span>
          <div><strong>{counts[metric.key]}</strong><span>{metric.label}</span></div>
        </article>
      ))}
    </section>
  )
}

function getHashtags(posts) {
  const counts = new Map()
  for (const post of posts) {
    if (post.status && post.status !== 'published') continue
    const tags = post.caption?.match(/#[\p{L}\p{N}_]+/gu) || []
    for (const tag of tags) {
      const normalized = tag.toLowerCase()
      counts.set(normalized, (counts.get(normalized) || 0) + 1)
    }
  }
  return [...counts.entries()].sort((first, second) => second[1] - first[1]).slice(0, 5)
}

export function TrendsPanel({ posts, onSearchTag }) {
  const trends = getHashtags(posts)
  return (
    <section className="insight-card">
      <h2><Icon name="chart" size={15} /> Trending tags</h2>
      {trends.length ? (
        <ul className="trend-list">
          {trends.map(([tag, count]) => (
            <li key={tag}>
              <button type="button" onClick={() => onSearchTag(tag)}><strong>{tag}</strong><span>{count} {count === 1 ? 'post' : 'posts'}</span></button>
              <span className="trend-pill">View</span>
            </li>
          ))}
        </ul>
      ) : <p className="insight-empty">Add hashtags to captions to see what’s trending.</p>}
    </section>
  )
}

export function RecentActivity({ posts }) {
  const recent = [...posts].sort((a, b) => (getPostDate(b)?.getTime() || 0) - (getPostDate(a)?.getTime() || 0)).slice(0, 3)
  return (
    <section className="insight-card">
      <h2>Recent activity</h2>
      {recent.length ? (
        <ul className="activity-list">
          {recent.map((post) => (
            <li key={post._id}>
              <span className="activity-icon"><Icon name={post.status === 'scheduled' ? 'calendar' : 'image'} size={14} /></span>
              <span><strong>{post.status === 'draft' ? 'Draft saved' : post.status === 'scheduled' ? 'Post scheduled' : 'Post published'}</strong><small>{post.caption || 'New post'} · {formatDate(getPostDate(post))}</small></span>
            </li>
          ))}
        </ul>
      ) : <p className="insight-empty">Your activity will show up here.</p>}
    </section>
  )
}

export function AnalyticsPanel({ posts }) {
  const published = posts.filter((post) => !post.status || post.status === 'published').length
  const drafts = posts.filter((post) => post.status === 'draft').length
  const scheduled = posts.filter((post) => post.status === 'scheduled').length
  const total = posts.length
  const rows = [
    { label: 'Published', value: published, color: 'published' },
    { label: 'Drafts', value: drafts, color: 'drafts' },
    { label: 'Scheduled', value: scheduled, color: 'scheduled' },
  ]

  return (
    <section className="analytics-panel">
      <div className="analytics-heading">
        <span className="metric-icon"><Icon name="chart" size={17} /></span>
        <div><h2>Your publishing overview</h2><p>A summary based on your saved posts.</p></div>
      </div>
      <div className="analytics-total"><strong>{total}</strong><span>Total posts</span></div>
      <div className="analytics-bars">
        {rows.map((row) => (
          <div className="analytics-row" key={row.label}>
            <div><span>{row.label}</span><strong>{row.value}</strong></div>
            <div className="analytics-track"><span className={`analytics-fill fill-${row.color}`} style={{ width: `${total ? Math.max(row.value / total * 100, row.value ? 4 : 0) : 0}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="analytics-note">Engagement and reach analytics will be available when those metrics are connected.</p>
    </section>
  )
}

function formatDate(date) {
  if (!date) return 'Recently'
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date)
}
