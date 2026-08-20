import {
  categoryIcon,
  proficiencyMeta,
  timeAgo,
  truncate,
} from '../utils/helpers'

export default function SkillCard({
  skill,
  actions,
  compact = false,
}) {
  const {
    name,
    category,
    description,
    skillType,
    proficiencyLevel,
    createdAt,
    status,
  } = skill || {}

  const profMeta = proficiencyMeta[proficiencyLevel] || {}

  const isOffered = skillType === 'OFFERED'
  const isActive = status === 'ACTIVE'

  return (
    <div style={styles.card}>

      {/* Top row */}
      <div style={styles.topRow}>

        <span style={styles.categoryIcon}>
          {categoryIcon(category || '')}
        </span>

        <div style={styles.badges}>

          {/* OFFERED / WANTED */}
          <span
            className={`badge ${
              isOffered ? 'badge-teal' : 'badge-amber'
            }`}
          >
            {isOffered ? 'OFFERING' : 'WANTED'}
          </span>

          {/* Proficiency */}
          {proficiencyLevel && (
            <span className={`badge ${profMeta.color}`}>
              {profMeta.label}
            </span>
          )}

          {/* Status */}
          {status && (
            <span
              className={`badge ${
                isActive ? 'badge-sage' : 'badge-muted'
              }`}
            >
              {isActive ? 'Active' : 'Completed'}
            </span>
          )}

        </div>
      </div>

      {/* Skill name */}
      <h3 style={styles.name}>
        {name || 'Unnamed skill'}
      </h3>

      {/* Category */}
      {category && (
        <div style={styles.category}>
          {category}
        </div>
      )}

      {/* Description */}
      {!compact && description && (
        <p style={styles.description}>
          {truncate(description, 100)}
        </p>
      )}

      {/* Footer */}
      <div style={styles.footer}>

        <span style={styles.time}>
          {timeAgo(createdAt)}
        </span>

        {actions && (
          <div style={styles.actions}>
            {actions}
          </div>
        )}

      </div>

    </div>
  )
}

const styles = {
  card: {
    background: '#ffffff',
    border: '1px solid #e6e6e6',
    borderRadius: '12px',
    padding: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
    transition: 'all 0.25s ease',
    cursor: 'default',
  },

  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  categoryIcon: {
    fontSize: '22px',
  },

  badges: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },

  name: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#222',
    lineHeight: '1.35',
    margin: '2px 0',
  },

  category: {
    fontSize: '11px',
    color: '#7a7a7a',
    textTransform: 'uppercase',
    letterSpacing: '0.09em',
    fontWeight: '600',
  },

  description: {
    fontSize: '14px',
    color: '#555',
    lineHeight: '1.6',
    marginTop: '4px',
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: '10px',
    borderTop: '1px solid #f1f1f1',
  },

  time: {
    fontSize: '12px',
    color: '#999',
  },

  actions: {
    display: 'flex',
    gap: '10px',
  },
}