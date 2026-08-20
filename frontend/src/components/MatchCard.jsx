import { useState } from 'react'
import {
  initials,
  avatarColor,
  truncate,
} from '../utils/helpers'
import { exchangesAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function MatchCard({ match }) {

  const {
    userId,
    userName,
    userEmail,
    department,
    year,
    bio,
    theyCanTeachYou = [],
    youCanTeachThem = [],
    matchScore,
  } = match || {}

  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const [bg, fg] = avatarColor(userName || '')

  const handleConnect = async () => {

    setSending(true)

    try {

      await exchangesAPI.create({
        receiverId: userId,
        message: `Hi ${userName}! I'd love to exchange skills with you.`,
      })

      toast.success(`Request sent to ${userName}!`)

      setSent(true)

    } catch (err) {

      toast.error(
        err.response?.data?.error ||
        'Failed to send request'
      )

    } finally {

      setSending(false)

    }
  }

  return (
    <div style={styles.card}>

      {/* Match score */}
      <div style={styles.scoreBadge}>
        <span style={styles.scoreNum}>
          {matchScore}
        </span>

        <span style={styles.scoreLabel}>
          match
        </span>
      </div>


      {/* User information */}
      <div style={styles.header}>

        <div
          style={{
            ...styles.avatar,
            background: bg,
            color: fg,
          }}
        >
          {initials(userName || 'U')}
        </div>

        <div style={styles.userInfo}>

          <div style={styles.name}>
            {userName || 'Unknown User'}
          </div>

          <div style={styles.meta}>

            {department || 'Department not specified'}

            {year
              ? ` · Year ${year}`
              : ''
            }

          </div>

          {userEmail && (
            <div style={styles.email}>
              {userEmail}
            </div>
          )}

        </div>

      </div>


      {/* Bio */}
      {bio && (
        <p style={styles.bio}>
          {truncate(bio, 100)}
        </p>
      )}


      <div style={styles.divider} />


      {/* Skills */}
      <div style={styles.skillSection}>

        {/* They can teach you */}
        <div>

          <div style={styles.skillLabel}>
            THEY CAN TEACH YOU
          </div>

          {theyCanTeachYou.length > 0 ? (

            <div style={styles.pills}>

              {theyCanTeachYou.map((skill) => (

                <span
                  key={skill.id}
                  style={{
                    ...styles.pill,
                    ...styles.pillTeal,
                  }}
                >
                  {skill.name}
                </span>

              ))}

            </div>

          ) : (

            <div style={styles.emptySkill}>
              No matching skill
            </div>

          )}

        </div>


        {/* You can teach them */}
        <div>

          <div style={styles.skillLabel}>
            YOU CAN TEACH THEM
          </div>

          {youCanTeachThem.length > 0 ? (

            <div style={styles.pills}>

              {youCanTeachThem.map((skill) => (

                <span
                  key={skill.id}
                  style={{
                    ...styles.pill,
                    ...styles.pillAmber,
                  }}
                >
                  {skill.name}
                </span>

              ))}

            </div>

          ) : (

            <div style={styles.emptySkill}>
              No skill to exchange
            </div>

          )}

        </div>

      </div>


      {/* Connect button */}
      <button
        className={`btn btn-full ${
          sent ? 'btn-ghost' : 'btn-primary'
        }`}
        style={{ marginTop: 4 }}
        onClick={handleConnect}
        disabled={sending || sent}
      >

        {sent
          ? '✓ Request Sent'
          : sending
            ? 'Sending…'
            : 'Connect & Exchange'
        }

      </button>

    </div>
  )
}


const styles = {

  card: {
    background: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '14px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'relative',
    boxShadow: '0 6px 18px rgba(0,0,0,0.06)',
    transition: 'all 0.25s ease',
  },


  scoreBadge: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    background: '#fff7e6',
    border: '1px solid #f5d28c',
    borderRadius: '10px',
    padding: '6px 12px',
  },


  scoreNum: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#d97706',
    lineHeight: '1',
  },


  scoreLabel: {
    fontSize: '10px',
    color: '#d97706',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },


  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    paddingRight: '70px',
  },


  avatar: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    fontWeight: '700',
    flexShrink: 0,
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
  },


  userInfo: {
    minWidth: 0,
  },


  name: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#111827',
  },


  meta: {
    fontSize: '13px',
    color: '#6b7280',
    marginTop: '4px',
  },


  email: {
    fontSize: '12px',
    color: '#9ca3af',
    marginTop: '3px',
  },


  bio: {
    fontSize: '14px',
    color: '#4b5563',
    margin: 0,
    lineHeight: '1.6',
  },


  divider: {
    height: '1px',
    background: '#f0f0f0',
  },


  skillSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },


  skillLabel: {
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#6b7280',
    fontWeight: '700',
    marginBottom: '8px',
  },


  pills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },


  pill: {
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '600',
  },


  pillTeal: {
    background: '#e6fffa',
    color: '#0f766e',
    border: '1px solid #b2f5ea',
  },


  pillAmber: {
    background: '#fff7e6',
    color: '#b45309',
    border: '1px solid #f5d28c',
  },


  emptySkill: {
    fontSize: '12px',
    color: '#9ca3af',
    fontStyle: 'italic',
  },
}