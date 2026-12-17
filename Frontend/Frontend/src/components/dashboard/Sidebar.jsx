import Icon from './Icon.jsx'

const navigation = [
  { id: 'home', label: 'Home', icon: 'grid' },
  { id: 'explore', label: 'Explore', icon: 'compass' },
  { id: 'posts', label: 'My posts', icon: 'image' },
  { id: 'drafts', label: 'Drafts', icon: 'edit' },
  { id: 'scheduled', label: 'Scheduled', icon: 'calendar' },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'saved', label: 'Saved', icon: 'heart' },
]

export default function Sidebar({ activeView, onNavigate, counts }) {
  return (
    <aside className="dashboard-sidebar">
      <a className="postify-brand" href="/" onClick={(event) => {
        event.preventDefault()
        onNavigate('home')
      }}>
        <span className="postify-brand-mark"><Icon name="send" size={16} /></span>
        <span className="postify-brand-copy">
          <strong>Postify</strong>
          <small>Create · Publish · Grow</small>
        </span>
      </a>

      <button className="sidebar-create" type="button" onClick={() => {
        onNavigate('home')
        window.setTimeout(() => document.getElementById('post-caption')?.focus(), 0)
      }}>
        <Icon name="plus" size={16} /> Create new post
      </button>

      <nav className="sidebar-navigation" aria-label="Dashboard">
        {navigation.map((item) => (
          <button
            className={`sidebar-link${activeView === item.id ? ' active' : ''}`}
            key={item.id}
            type="button"
            aria-current={activeView === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <Icon name={item.icon} size={16} />
            <span>{item.label}</span>
            {counts[item.id] > 0 && <span className="sidebar-count">{counts[item.id]}</span>}
          </button>
        ))}
      </nav>

      <div className="storage-card">
        <div className="storage-heading"><Icon name="image" size={15} /><strong>Media storage</strong></div>
        <p>Images are stored securely with your posts.</p>
        <div className="storage-meter"><span /></div>
        <span className="storage-caption">Upload up to 10 MB per image</span>
      </div>

      <div className="sidebar-profile">
        <span className="profile-avatar">RM</span>
        <span><strong>Rahul More</strong><small>@rahulmore</small></span>
      </div>
    </aside>
  )
}
