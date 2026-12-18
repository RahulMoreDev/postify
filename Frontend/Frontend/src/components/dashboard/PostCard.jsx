import Icon from './Icon.jsx'
import ProfileAvatar from '../ProfileAvatar.jsx'
import { getPostDate } from '../../services/posts.js'

function formatTime(post) {
  const date = getPostDate(post)
  if (!date) return 'Recently'
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date)
}

function formatScheduledTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'a later time'
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export default function PostCard({ post, isSaved, isLiked, onToggleSave, onToggleLike, onDelete }) {
  const statusLabel = post.status === 'scheduled'
    ? 'Scheduled'
    : post.status === 'draft' ? 'Draft' : 'Published'

  async function copyPostLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?post=${post._id}`)
    } catch {
      window.prompt('Copy this link to share your post:', `${window.location.origin}/?post=${post._id}`)
    }
  }

  return (
    <article className="post-card">
      <header className="post-card-header">
        <ProfileAvatar className="profile-avatar post-avatar" alt="" />
        <div className="post-author">
          <strong>Rahul More</strong>
          <span>@rahulmore · {formatTime(post)}</span>
        </div>
        <span className={`post-status status-${post.status || 'published'}`}>
          <Icon name={post.status === 'scheduled' ? 'clock' : 'check'} size={12} />
          {statusLabel}
        </span>
        <button className="icon-button post-delete" type="button" aria-label="Delete post" onClick={() => onDelete(post)}>
          <Icon name="trash" size={15} />
        </button>
      </header>
      {post.image && <img className="post-image" src={post.image} alt={post.caption || 'Shared post'} loading="lazy" />}
      <div className="post-card-content">
        {post.caption && <p className="post-caption">{post.caption}</p>}
        {post.status === 'scheduled' && post.scheduledAt && (
          <p className="scheduled-time"><Icon name="clock" size={13} /> Scheduled for {formatScheduledTime(post.scheduledAt)}</p>
        )}
      </div>
      <footer className="post-card-footer">
        <button className={`post-action${isLiked ? ' is-liked' : ''}`} type="button" onClick={() => onToggleLike(post._id)} aria-pressed={isLiked}>
          <Icon name="heart" size={15} /> {isLiked ? 'Liked' : 'Like'}
        </button>
        <button className={`post-action${isSaved ? ' is-saved' : ''}`} type="button" onClick={() => onToggleSave(post._id)} aria-pressed={isSaved}>
          <Icon name="heart" size={14} /> {isSaved ? 'Saved' : 'Save'}
        </button>
        <button className="post-action share-action" type="button" onClick={copyPostLink}>
          <Icon name="copy" size={14} /> Copy link
        </button>
        <button className="post-action delete-action" type="button" onClick={() => onDelete(post)}>
          <Icon name="trash" size={14} /> Delete
        </button>
      </footer>
    </article>
  )
}
