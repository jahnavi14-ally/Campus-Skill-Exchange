import { useState } from 'react'
import { initials, avatarColor, statusMeta, timeAgo, truncate } from '../utils/helpers'
import { exchangesAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function RequestCard({ request, onUpdate }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(null)

  const {
    id, requester, receiver, offeredSkill, wantedSkill,
    message, status, createdAt,
  } = request

  const isRequester = user?.id === requester?.id
  const meta = statusMeta[status] || {}
  const other = isRequester ? receiver : requester
  const [bg, fg] = avatarColor(other?.name || '')

  const action = async (fn, label) => {
    setLoading(label)
    try {
      await fn(id)
      toast.success(`Request ${label.toLowerCase()}d`)
      onUpdate?.()
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to ${label.toLowerCase()}`)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ ...styles.avatar, background: bg, color: fg }}>
          {initials(other?.name || '?')}
        </div>
        <div style={styles.headerInfo}>
          <div style={styles.name}>{other?.name}</div>
          <div style={styles.meta}>
            {isRequester ? 'sent to' : 'received from'} · {other?.department}
          </div>
        </div>
        <span style={styles.statusBadge}>
          <span className={`badge ${meta.badge}`}>{meta.icon} {meta.label}</span>
        </span>
      </div>

      {/* Skills row */}
      <div style={styles.skillRow}>
        {offeredSkill && (
          <div style={styles.skillChip}>
            <span style={styles.chipLabel}>Offering</span>
            <span style={styles.chipName}>{offeredSkill.name}</span>
          </div>
        )}
        {offeredSkill && wantedSkill && <div style={styles.arrow}>⇄</div>}
        {wantedSkill && (
          <div style={{ ...styles.skillChip, ...styles.skillChipWanted }}>
            <span style={styles.chipLabel}>For</span>
            <span style={styles.chipName}>{wantedSkill.name}</span>
          </div>
        )}
      </div>

      {/* Message */}
      {message && (
        <div style={styles.message}>
          <span style={styles.quote}>"</span>
          {truncate(message, 120)}
          <span style={styles.quote}>"</span>
        </div>
      )}

      {/* Footer */}
      <div style={styles.footer}>
        <span style={styles.time}>{timeAgo(createdAt)}</span>

        <div style={styles.actions}>
          {/* Receiver can accept/reject pending */}
          {!isRequester && status === 'PENDING' && (
            <>
              <button
                className="btn btn-sm btn-primary"
                disabled={!!loading}
                onClick={() => action(exchangesAPI.accept, 'Accept')}
              >
                {loading === 'Accept' ? '…' : 'Accept'}
              </button>
              <button
                className="btn btn-sm btn-danger"
                disabled={!!loading}
                onClick={() => action(exchangesAPI.reject, 'Reject')}
              >
                {loading === 'Reject' ? '…' : 'Reject'}
              </button>
            </>
          )}

          {/* Requester can cancel pending */}
          {isRequester && status === 'PENDING' && (
            <button
              className="btn btn-sm btn-ghost"
              disabled={!!loading}
              onClick={() => action(exchangesAPI.cancel, 'Cancel')}
            >
              {loading === 'Cancel' ? '…' : 'Cancel'}
            </button>
          )}

          {/* Either party can complete accepted */}
          {status === 'ACCEPTED' && (
            <button
              className="btn btn-sm btn-secondary"
              disabled={!!loading}
              onClick={() => action(exchangesAPI.complete, 'Complete')}
            >
              {loading === 'Complete' ? '…' : '🎓 Complete'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
    display: 'flex', flexDirection: 'column', gap: 14,
    transition: 'all 0.2s',
  },
  header: { display: 'flex', alignItems: 'center', gap: 14 },
  avatar: {
    width: 40, height: 40, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.8rem', fontWeight: 700, flexShrink: 0,
  },
  headerInfo: { flex: 1 },
  name: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.95rem', fontWeight: 600,
    color: 'var(--text-primary)',
  },
  meta: { fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 },
  statusBadge: { flexShrink: 0 },
  skillRow: {
    display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
  },
  skillChip: {
    display: 'flex', flexDirection: 'column',
    background: 'var(--teal-dim)',
    border: '1px solid rgba(78,205,196,0.2)',
    borderRadius: 8,
    padding: '6px 12px',
  },
  skillChipWanted: {
    background: 'var(--amber-dim)',
    border: '1px solid rgba(232,168,56,0.2)',
  },
  chipLabel: { fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' },
  chipName: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 },
  arrow: { fontSize: '1.1rem', color: 'var(--text-muted)' },
  message: {
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontStyle: 'italic',
    lineHeight: 1.6,
  },
  quote: { color: 'var(--amber)', fontStyle: 'normal', fontWeight: 700, margin: '0 2px' },
  footer: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  time: { fontSize: '0.75rem', color: 'var(--text-muted)' },
  actions: { display: 'flex', gap: 8 },
}