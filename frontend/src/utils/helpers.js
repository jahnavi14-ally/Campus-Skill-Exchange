// ─── Date / Time ─────────────────────────────────────────
export const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }
  
  export const timeAgo = (dateStr) => {
    if (!dateStr) return ''
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins  = Math.floor(diff / 60000)
    const hours = Math.floor(mins / 60)
    const days  = Math.floor(hours / 24)
    if (mins < 1)   return 'just now'
    if (mins < 60)  return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7)   return `${days}d ago`
    return formatDate(dateStr)
  }
  
  // ─── Strings ──────────────────────────────────────────────
  export const capitalize = (str = '') =>
    str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  
  export const titleCase = (str = '') =>
    str.replace(/_/g, ' ').replace(/\w\S*/g, capitalize)
  
  export const initials = (name = '') =>
    name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
  
  export const truncate = (str = '', len = 80) =>
    str.length > len ? str.slice(0, len) + '…' : str
  
  // ─── Status Helpers ───────────────────────────────────────
  export const statusMeta = {
    PENDING:   { label: 'Pending',   badge: 'badge-amber',  icon: '⏳' },
    ACCEPTED:  { label: 'Accepted',  badge: 'badge-teal',   icon: '✅' },
    REJECTED:  { label: 'Rejected',  badge: 'badge-rose',   icon: '✗'  },
    COMPLETED: { label: 'Completed', badge: 'badge-sage',   icon: '🎓' },
    CANCELLED: { label: 'Cancelled', badge: 'badge-muted',  icon: '⊘'  },
  }
  
  export const proficiencyMeta = {
    BEGINNER:     { label: 'Beginner',     color: 'badge-muted'  },
    INTERMEDIATE: { label: 'Intermediate', color: 'badge-amber'  },
    ADVANCED:     { label: 'Advanced',     color: 'badge-teal'   },
    EXPERT:       { label: 'Expert',       color: 'badge-rose'   },
  }
  
  // ─── Avatar color from name ────────────────────────────────
  const AVATAR_COLORS = [
    ['#e8a838', '#0e0f14'],
    ['#4ecdc4', '#0e0f14'],
    ['#e05c7a', '#fff'],
    ['#7cb88a', '#0e0f14'],
    ['#8b9cf4', '#0e0f14'],
    ['#f4a261', '#0e0f14'],
  ]
  
  export const avatarColor = (name = '') => {
    const idx = name ? name.charCodeAt(0) % AVATAR_COLORS.length : 0;
    return AVATAR_COLORS[idx]
  }
  
  // ─── Category Icons ────────────────────────────────────────
  const CAT_ICONS = {
    'web development': '🌐',
    'programming':     '💻',
    'electronics':     '⚡',
    'ai/ml':           '🤖',
    'databases':       '🗄️',
    'devops':          '🐳',
    'design':          '🎨',
    'fabrication':     '🔧',
    'data science':    '📊',
    'mobile':          '📱',
  }
  
  export const categoryIcon = (cat = '') =>
    CAT_ICONS[cat.toLowerCase()] ?? '📚'
  
  // ─── Local storage helpers ────────────────────────────────
  export const getToken = () => localStorage.getItem('token')
  export const getUser  = () => {
    try { return JSON.parse(localStorage.getItem('user') || 'null') }
    catch { return null }
  }
  export const setAuth  = (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
  }
  export const clearAuth = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }