import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Sidebar from '../components/dashboard/Sidebar.jsx'
import Icon from '../components/dashboard/Icon.jsx'
import ProfileAvatar from '../components/ProfileAvatar.jsx'
import PostComposer from '../components/dashboard/PostComposer.jsx'
import PostCard from '../components/dashboard/PostCard.jsx'
import { AnalyticsPanel, MetricsBar, RecentActivity, TrendsPanel } from '../components/dashboard/DashboardInsights.jsx'
import { createPost, deletePost, getPostDate, getPosts } from '../services/posts.js'
import '../dashboard.css'

const viewTitles = {
  home: ['Your feed', 'Here is what is happening today.'],
  explore: ['Explore', 'Discover the latest posts from your community.'],
  posts: ['My posts', 'All the posts you have shared.'],
  drafts: ['Your drafts', 'Pick up where you left off.'],
  scheduled: ['Scheduled posts', 'Your upcoming posts, all in one place.'],
  analytics: ['Analytics', 'A clear overview of your publishing activity.'],
  saved: ['Saved posts', 'The moments you have bookmarked.'],
}

function readStoredIds(key) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) || '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function getViewCount(posts) {
  return {
    published: posts.filter((post) => !post.status || post.status === 'published').length,
    drafts: posts.filter((post) => post.status === 'draft').length,
    scheduled: posts.filter((post) => post.status === 'scheduled').length,
    total: posts.length,
  }
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedView = searchParams.get('view')
  const activeView = viewTitles[requestedView] ? requestedView : 'home'
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [savedIds, setSavedIds] = useState(() => readStoredIds('postify-saved'))
  const [likedIds, setLikedIds] = useState(() => readStoredIds('postify-liked'))

  useEffect(() => {
    const controller = new AbortController()
    getPosts(controller.signal)
      .then(setPosts)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Could not load posts. Please try again.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const interval = window.setInterval(() => {
      getPosts(controller.signal)
        .then((loadedPosts) => {
          setPosts(loadedPosts)
          setError('')
        })
        .catch((requestError) => {
          if (requestError.name !== 'AbortError') {
            setError(requestError.message || 'Could not refresh posts.')
          }
        })
    }, 15000)

    return () => {
      controller.abort()
      window.clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem('postify-saved', JSON.stringify(savedIds))
  }, [savedIds])

  useEffect(() => {
    window.localStorage.setItem('postify-liked', JSON.stringify(likedIds))
  }, [likedIds])

  useEffect(() => {
    function focusSearch(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.getElementById('post-search')?.focus()
      }
    }

    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  function navigateToView(view) {
    setSearchParams(view === 'home' ? {} : { view })
  }

  async function handleCreate(postDetails) {
    setIsSubmitting(true)
    try {
      const newPost = await createPost(postDetails)
      setPosts((currentPosts) => [newPost, ...currentPosts])
      setError('')
      if (postDetails.status === 'draft') navigateToView('drafts')
      else if (postDetails.status === 'scheduled') navigateToView('scheduled')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(post) {
    if (!window.confirm('Delete this post? This cannot be undone.')) return
    try {
      await deletePost(post._id)
      setPosts((currentPosts) => currentPosts.filter((item) => item._id !== post._id))
      setSavedIds((currentIds) => currentIds.filter((id) => id !== post._id))
      setLikedIds((currentIds) => currentIds.filter((id) => id !== post._id))
    } catch (requestError) {
      setError(requestError.message || 'The post could not be deleted.')
    }
  }

  function toggleStoredId(setter, currentIds, id) {
    setter(currentIds.includes(id) ? currentIds.filter((item) => item !== id) : [...currentIds, id])
  }

  const counts = useMemo(() => getViewCount(posts), [posts])
  const visiblePosts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return [...posts]
      .filter((post) => {
        const status = post.status || 'published'
        if (activeView === 'drafts') return status === 'draft'
        if (activeView === 'scheduled') return status === 'scheduled'
        if (activeView === 'saved') return savedIds.includes(post._id)
        if (activeView === 'analytics') return false
        if (activeView === 'home' || activeView === 'explore') return status === 'published'
        return true
      })
      .filter((post) => !normalizedSearch || post.caption?.toLowerCase().includes(normalizedSearch))
      .sort((a, b) => (getPostDate(b)?.getTime() || 0) - (getPostDate(a)?.getTime() || 0))
  }, [activeView, posts, savedIds, search])

  const title = viewTitles[activeView]
  const currentDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const showComposer = activeView === 'home'

  return (
    <div className="dashboard-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={navigateToView}
        counts={{ posts: counts.published, drafts: counts.drafts, scheduled: counts.scheduled, saved: savedIds.length }}
      />

      <main className="dashboard-main">
        <header className={`dashboard-topbar${activeView === 'home' ? ' dashboard-topbar-home' : ''}`}>
          <div className="dashboard-heading">
            <p className="dashboard-eyebrow">{currentDate} · YOUR WORKSPACE</p>
            <h1>{activeView === 'home' ? `${getGreeting()}, Rahul` : title[0]}<span>.</span></h1>
            <p>{activeView === 'home' ? 'Here is what is publishing, drafted, and trending today.' : title[1]}</p>
          </div>
          <label className="dashboard-search">
            <Icon name="search" size={16} />
            <span className="sr-only">Search posts</span>
            <input id="post-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search posts, tags, people" />
            <kbd>⌘ K</kbd>
          </label>
          <button className="notification-button" type="button" aria-label="Notifications">
            <Icon name="bell" size={17} />
            <span />
          </button>
          <div className="dashboard-profile" aria-label="Profile: Rahul More">
            <ProfileAvatar className="profile-avatar" alt="" />
            <span className="dashboard-profile-copy"><strong>Rahul More</strong><small>@rahulmore</small></span>
          </div>
        </header>

        <div className="dashboard-grid">
          <section className="dashboard-feed-column">
            <MetricsBar counts={counts} />

            {showComposer && <PostComposer onCreate={handleCreate} submitting={isSubmitting} />}

            {error && activeView === 'analytics' && <div className="dashboard-message error-message" role="alert">{error}</div>}
            {activeView === 'analytics' && <AnalyticsPanel posts={posts} />}

            {activeView !== 'analytics' && (
              <section className="posts-section" aria-label={title[0]}>
                <div className="posts-toolbar">
                  <div className="feed-filter-tabs">
                    {[
                      ['home', 'For you'],
                      ['explore', 'Explore'],
                      ['posts', 'Your posts'],
                    ].map(([view, label]) => (
                      <button
                        key={view}
                        className={`feed-filter${activeView === view ? ' active' : ''}`}
                        type="button"
                        onClick={() => navigateToView(view)}
                      >{label}</button>
                    ))}
                  </div>
                  <span className="sort-label"><Icon name="chart" size={13} /> Newest first</span>
                </div>

                {error && <div className="dashboard-message error-message" role="alert">{error}</div>}
                {isLoading && <div className="dashboard-message">Loading your posts...</div>}
                {!isLoading && !error && visiblePosts.length === 0 && (
                  <div className="dashboard-empty">
                    <span className="empty-icon"><Icon name={activeView === 'saved' ? 'heart' : 'image'} size={23} /></span>
                    <h2>{search ? 'No matching posts' : activeView === 'drafts' ? 'No drafts yet' : activeView === 'scheduled' ? 'Nothing scheduled yet' : activeView === 'saved' ? 'No saved posts yet' : 'Your feed is ready for a first post'}</h2>
                    <p>{search ? 'Try another search term or hashtag.' : activeView === 'saved' ? 'Save a post to keep it close at hand.' : 'Share a photo or thought and it will appear here.'}</p>
                    {activeView !== 'saved' && <button className="empty-create-button" type="button" onClick={() => navigateToView('home')}><Icon name="plus" size={15} /> Create a post</button>}
                  </div>
                )}
                {!isLoading && visiblePosts.length > 0 && (
                  <div className={activeView === 'posts' ? 'my-posts-grid' : 'post-list'}>
                    {visiblePosts.map((post) => (
                      <PostCard
                        key={post._id}
                        post={post}
                        isSaved={savedIds.includes(post._id)}
                        isLiked={likedIds.includes(post._id)}
                        onToggleSave={(id) => toggleStoredId(setSavedIds, savedIds, id)}
                        onToggleLike={(id) => toggleStoredId(setLikedIds, likedIds, id)}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </section>

          <aside className="dashboard-insights" aria-label="Post insights">
            <TrendsPanel posts={posts} onSearchTag={(tag) => {
              setSearch(tag)
              navigateToView('explore')
            }} />
            <RecentActivity posts={posts} />
            <section className="best-time-card">
              <span className="best-time-icon"><Icon name="sparkle" size={17} /></span>
              <h2>Make your next post count</h2>
              <p>Keep your audience in the loop. Draft a post now or schedule it for later.</p>
              <button type="button" onClick={() => {
                navigateToView('home')
                window.setTimeout(() => document.getElementById('post-caption')?.focus(), 0)
              }}>Create a post</button>
            </section>
            <p className="stack-note"><ProfileAvatar className="profile-avatar" alt="" /><span><strong>Built with the MERN stack</strong><small>MongoDB · Express · React · Node</small></span></p>
          </aside>
        </div>
      </main>
    </div>
  )
}
