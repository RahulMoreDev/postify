import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPosts } from '../services/posts.js'
import ProfileAvatar from '../components/ProfileAvatar.jsx'

export default function Feed() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getPosts(controller.signal)
      .then(setPosts)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Could not connect to the server. Please try again.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const publishedPosts = posts.filter((post) => !post.status || post.status === 'published')

  return (
    <section className="feed-page">
      <div className="feed-heading">
        <div className="page-intro">
          <p className="eyebrow">THE COMMUNITY</p>
          <h1>Your feed<span>.</span></h1>
          <p className="intro-copy">Small moments, shared with everyone.</p>
        </div>
        <button className="new-post-button" type="button" onClick={() => navigate('/create')}>
          <span aria-hidden="true">＋</span> New post
        </button>
      </div>

      {isLoading && <div className="feed-message">Gathering the latest moments...</div>}
      {!isLoading && error && <div className="feed-message error-message" role="alert">{error}</div>}
      {!isLoading && !error && publishedPosts.length === 0 && (
        <div className="empty-feed">
          <span className="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
          </span>
          <h2>It starts with a moment.</h2>
          <p>Your feed is quiet for now. Share the first photo and set the tone.</p>
          <button className="publish-button" type="button" onClick={() => navigate('/create')}>
            Create your first post <span aria-hidden="true">↗</span>
          </button>
        </div>
      )}
      {!isLoading && !error && publishedPosts.length > 0 && (
        <div className="post-grid">
          {publishedPosts.map((post) => (
            <article className="feed-card" key={post._id}>
              {post.image && <img src={post.image} alt={post.caption} loading="lazy" />}
              <div className="feed-card-caption">
                <ProfileAvatar className="post-avatar" />
                <p>{post.caption}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
