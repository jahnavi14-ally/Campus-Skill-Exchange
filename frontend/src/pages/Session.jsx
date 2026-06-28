import { useEffect, useState, useCallback } from 'react'
import { exchangesAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { initials, avatarColor, timeAgo, formatDate } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Session() {
  const { user } = useAuth()
  const [accepted,  setAccepted]  = useState([])
  const [completed, setCompleted] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [completing, setCompleting] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [aRes, cRes] = await Promise.all([
        exchangesAPI.getAll({ status: 'ACCEPTED'  }),
        exchangesAPI.getAll({ status: 'COMPLETED' }),
      ])
      setAccepted(aRes.data)
      setCompleted(cRes.data)
    } catch {
      toast.error('Failed to load sessions')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleComplete = async (id) => {
    setCompleting(id)
    try {
      await exchangesAPI.complete(id)
      toast.success('Session marked as completed! 🎓')
      load()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to complete')
    } finally {
      setCompleting(null)
    }
  }

  const SessionCard = ({ exchange, showComplete }) => {
    const isRequester = user?.id === exchange.requester?.id
    const partner = isRequester ? exchange.receiver : exchange.requester
    const [bg, fg] = avatarColor(partner?.name || '')

   // Inside SessionCard component, add scheduled time display
return (
    <div style={styles.sessionCard}>
      <div style={styles.sessionHeader}>
        <div style={{ ...styles.avatar, background: bg, color: fg }}>
          {initials(partner?.name || '?')}
        </div>
        <div style={styles.partnerInfo}>
          <div style={styles.partnerName}>{partner?.name}</div>
          <div style={styles.partnerDept}>{partner?.department}</div>
        </div>
        {showComplete ? (
          <span style={styles.activePill}>● Active</span>
        ) : (
          <span style={styles.donePill}>✓ Done</span>
        )}
      </div>
  
      {/* Skills */}
      <div style={styles.skillExchange}>
        {exchange.offeredSkill && (
          <div style={styles.skillBlock}>
            <div style={styles.skillBlockLabel}>
              {isRequester ? 'You teach' : 'They teach you'}
            </div>
            <div style={styles.skillBlockName}>
              {isRequester ? exchange.offeredSkill?.name : exchange.wantedSkill?.name || '—'}
            </div>
          </div>
        )}
        <div style={styles.exchangeArrow}>⇄</div>
        {exchange.wantedSkill && (
          <div style={{ ...styles.skillBlock, ...styles.skillBlockRight }}>
            <div style={styles.skillBlockLabel}>
              {isRequester ? 'They teach you' : 'You teach'}
            </div>
            <div style={styles.skillBlockName}>
              {isRequester ? exchange.wantedSkill?.name : exchange.offeredSkill?.name || '—'}
            </div>
          </div>
        )}
      </div>
  
      {exchange.message && (
        <div style={styles.sessionMsg}>"{exchange.message}"</div>
      )}
  
      {/* Scheduled time */}
      {exchange.scheduledTime && (
        <div style={styles.scheduledTime}>
          📅 Scheduled: {formatDate(exchange.scheduledTime)}
        </div>
      )}
  
      <div style={styles.sessionFooter}>
        <span style={styles.sessionDate}>
          {showComplete ? `Started ${timeAgo(exchange.createdAt)}` : `Completed ${formatDate(exchange.updatedAt)}`}
        </span>
        {showComplete && (
          <button
            className="btn btn-sm btn-secondary"
            disabled={completing === exchange.id}
            onClick={() => handleComplete(exchange.id)}
          >
            {completing === exchange.id ? '…' : '🎓 Mark Complete'}
          </button>
        )}
      </div>
    </div>
  )
  }

  if (loading) return <div className="spinner" />

  return (
    <div className="page-container">
      <div className="page-header animate-fade-up">
        <h1>My Sessions</h1>
        <p>Track active skill exchanges and your learning history</p>
      </div>

      {/* Stats */}
      <div style={styles.statsRow} className="animate-fade-up">
        <div style={styles.statItem}>
          <div style={styles.statNum}>{accepted.length}</div>
          <div style={styles.statLbl}>Active Sessions</div>
        </div>
        <div style={styles.statDivider} />
        <div style={styles.statItem}>
          <div style={{ ...styles.statNum, color: 'var(--sage)' }}>{completed.length}</div>
          <div style={styles.statLbl}>Completed</div>
        </div>
        <div style={styles.statDivider} />
        <div style={styles.statItem}>
          <div style={{ ...styles.statNum, color: 'var(--teal)' }}>{accepted.length + completed.length}</div>
          <div style={styles.statLbl}>Total Exchanges</div>
        </div>
      </div>

      {/* Active sessions */}
      <section style={{ marginBottom: 48 }}>
        <h2 style={styles.sectionTitle}>
          <span style={styles.activeDot} />
          Active Sessions
          {accepted.length > 0 && <span style={styles.badge}>{accepted.length}</span>}
        </h2>

        {accepted.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h3>No active sessions</h3>
            <p>Accept an exchange request to start a session</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="stagger">
            {accepted.map((ex) => (
              <SessionCard key={ex.id} exchange={ex} showComplete />
            ))}
          </div>
        )}
      </section>

      {/* Completed */}
      <section>
        <h2 style={styles.sectionTitle}>
          🎓 Completed Sessions
          {completed.length > 0 && <span style={styles.badge}>{completed.length}</span>}
        </h2>

        {completed.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏆</div>
            <h3>No completed sessions yet</h3>
            <p>Finish a skill exchange to see it here</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="stagger">
            {completed.map((ex) => (
              <SessionCard key={ex.id} exchange={ex} showComplete={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

const styles = {
  statsRow: {
    display: 'flex', alignItems: 'center',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '24px 32px',
    marginBottom: 40,
    gap: 32,
  },
  statItem: { textAlign: 'center' },
  statNum: {
    fontFamily: 'var(--font-display)',
    fontSize: '2.2rem', fontWeight: 700,
    color: 'var(--amber)', lineHeight: 1,
  },
  statLbl: {
    fontSize: '0.75rem', color: 'var(--text-muted)',
    textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: 6,
  },
  statDivider: { height: 40, width: 1, background: 'var(--border)', flex: 0 },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.3rem', fontWeight: 600,
    marginBottom: 20,
    display: 'flex', alignItems: 'center', gap: 10,
  },
  activeDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: 'var(--sage)',
    boxShadow: '0 0 0 3px rgba(124,184,138,0.3)',
    display: 'inline-block',
  },
  badge: {
    fontSize: '0.75rem',
    background: 'var(--amber-dim)',
    color: 'var(--amber)',
    padding: '2px 9px', borderRadius: 100,
    fontFamily: 'var(--font-body)',
  },
  sessionCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '22px',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  sessionHeader: { display: 'flex', alignItems: 'center', gap: 14 },
  avatar: {
    width: 44, height: 44, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.9rem', fontWeight: 700, flexShrink: 0,
  },
  partnerInfo: { flex: 1 },
  partnerName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)',
  },
  partnerDept: { fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 },
  activePill: {
    fontSize: '0.75rem', fontWeight: 600,
    color: 'var(--sage)', background: 'var(--sage-dim)',
    padding: '4px 12px', borderRadius: 100,
  },
  donePill: {
    fontSize: '0.75rem', fontWeight: 600,
    color: 'var(--text-muted)', background: 'rgba(90,90,90,0.15)',
    padding: '4px 12px', borderRadius: 100,
  },
  skillExchange: {
    display: 'flex', alignItems: 'center', gap: 12,
    flexWrap: 'wrap',
  },
  skillBlock: {
    background: 'var(--teal-dim)',
    border: '1px solid rgba(78,205,196,0.2)',
    borderRadius: 8, padding: '8px 14px',
  },
  skillBlockRight: {
    background: 'var(--amber-dim)',
    border: '1px solid rgba(232,168,56,0.2)',
  },
  skillBlockLabel: {
    fontSize: '0.65rem', textTransform: 'uppercase',
    letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: 3,
  },
  skillBlockName: {
    fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)',
  },
  exchangeArrow: { fontSize: '1.1rem', color: 'var(--text-muted)' },
  sessionMsg: {
    fontSize: '0.83rem', color: 'var(--text-secondary)',
    fontStyle: 'italic', lineHeight: 1.6,
    borderLeft: '2px solid var(--amber)',
    paddingLeft: 12,
  },
  sessionFooter: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  sessionDate: { fontSize: '0.75rem', color: 'var(--text-muted)' },
}