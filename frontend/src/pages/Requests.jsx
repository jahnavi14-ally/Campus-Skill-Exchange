import { useCallback, useEffect, useState } from 'react'
import { exchangesAPI } from '../services/api'
import RequestCard from '../components/RequestCard'
import toast from 'react-hot-toast'

const TABS = [
  { key: 'all',      label: 'All'       },
  { key: 'received', label: 'Received'  },
  { key: 'sent',     label: 'Sent'      },
]

const STATUS_FILTERS = ['All', 'PENDING', 'ACCEPTED', 'COMPLETED', 'REJECTED', 'CANCELLED']

export default function Requests() {
  const [tab,      setTab]      = useState('all')
  const [status,   setStatus]   = useState('All')
  const [requests, setRequests] = useState([])
  const [loading,  setLoading]  = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      let res
      if (tab === 'sent') res = await exchangesAPI.getSent()
      else if (tab === 'received') res = await exchangesAPI.getReceived()
      else res = await exchangesAPI.getAll()
  
      console.log('Exchange response:', res) // <-- Debug: see what backend returns
      setRequests(res.data)
    } catch (err) {
      console.error('Failed to load requests:', err) // <-- Debug: full error
      if (err.response) {
        // Backend responded with status code outside 2xx
        toast.error(
          `Error ${err.response.status}: ${err.response.data?.error || err.response.statusText}`
        )
      } else if (err.request) {
        // Request was made but no response
        toast.error('No response from server. Is the backend running?')
      } else {
        // Something else went wrong
        toast.error(`Request failed: ${err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }, [tab])

  useEffect(() => { load() }, [load])

  const filtered = status === 'All'
    ? requests
    : requests.filter((r) => r.status === status)

  const countsByStatus = requests.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className="page-container">
      <div className="page-header animate-fade-up">
        <h1>Exchange Requests</h1>
        <p>Manage your incoming and outgoing skill exchange proposals</p>
      </div>

      {/* Tab bar */}
      <div style={styles.tabBar} className="animate-fade-up">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            style={{ ...styles.tab, ...(tab === key ? styles.tabActive : {}) }}
            onClick={() => { setTab(key); setStatus('All') }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Status filter */}
      <div style={styles.statusRow} className="animate-fade-up">
        {STATUS_FILTERS.map((s) => {
          const count = s === 'All' ? requests.length : (countsByStatus[s] || 0)
          return (
            <button
              key={s}
              style={{
                ...styles.statusBtn,
                ...(status === s ? styles.statusBtnActive : {}),
              }}
              onClick={() => setStatus(s)}
            >
              {s === 'All' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
              {count > 0 && <span style={styles.statusCount}>{count}</span>}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No requests here</h3>
          <p>
            {tab === 'received'
              ? 'No one has sent you a request yet'
              : tab === 'sent'
              ? "You haven't sent any requests yet. Visit Matches to connect!"
              : 'No exchange requests yet'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="stagger">
          {filtered.map((req) => (
            <RequestCard key={req.id} request={req} onUpdate={load} />
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid var(--border)',
    marginBottom: 20,
    gap: 4,
  },
  tab: {
    padding: '10px 18px',
    background: 'none', border: 'none',
    cursor: 'pointer',
    fontSize: '0.875rem', fontWeight: 500,
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-body)',
    borderBottom: '2px solid transparent',
    transition: 'all 0.2s',
    marginBottom: -1,
  },
  tabActive: {
    color: 'var(--amber)',
    borderBottomColor: 'var(--amber)',
  },
  statusRow: {
    display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28,
  },
  statusBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '5px 14px',
    borderRadius: 100,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    cursor: 'pointer',
    fontSize: '0.78rem', fontWeight: 500,
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-body)',
    transition: 'all 0.2s',
  },
  statusBtnActive: {
    background: 'var(--amber-dim)',
    borderColor: 'var(--amber)',
    color: 'var(--amber)',
  },
  statusCount: {
    background: 'var(--bg-input)',
    borderRadius: 100,
    padding: '1px 6px',
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
  },
}