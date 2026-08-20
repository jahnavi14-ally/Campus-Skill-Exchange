import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  skillsAPI,
  matchesAPI,
  exchangesAPI,
} from '../services/api'
import SkillCard from '../components/SkillCard'
import {
  initials,
  avatarColor,
} from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Dashboard() {

  const { user } = useAuth()

  const [offered, setOffered] = useState([])
  const [wanted, setWanted] = useState([])
  const [matches, setMatches] = useState([])
  const [pending, setPending] = useState(0)
  const [loading, setLoading] = useState(true)

  const [bg, fg] = avatarColor(
    user?.name || ''
  )


  useEffect(() => {

    const load = async () => {

      setLoading(true)

      try {

        const [
          offeredResponse,
          wantedResponse,
          matchesResponse,
          exchangesResponse,
        ] = await Promise.all([

          skillsAPI.getMy({
            type: 'OFFERED',
          }),

          skillsAPI.getMy({
            type: 'WANTED',
          }),

          matchesAPI.getMyMatches(),

          exchangesAPI.getAll({
            status: 'PENDING',
          }),

        ])


        /*
         * These arrays contain DIFFERENT types of data.
         *
         * offered = actual skill objects
         * wanted  = actual skill objects
         * matches = user match objects
         */

        const offeredData =
          offeredResponse.data || []

        const wantedData =
          wantedResponse.data || []

        const matchData =
          matchesResponse.data || []

        const exchangeData =
          exchangesResponse.data || []


        console.log(
          'Dashboard offered skills:',
          offeredData
        )

        console.log(
          'Dashboard wanted skills:',
          wantedData
        )

        console.log(
          'Dashboard matches:',
          matchData
        )


        setOffered(offeredData)

        setWanted(wantedData)

        setMatches(
          matchData.slice(0, 3)
        )

        setPending(
          exchangeData.length
        )

      } catch (err) {

        console.error(
          'Dashboard loading error:',
          err
        )

        toast.error(
          'Failed to load dashboard'
        )

      } finally {

        setLoading(false)

      }
    }

    load()

  }, [])


  const handleDeleteSkill = async (
    skillId
  ) => {

    try {

      await skillsAPI.delete(skillId)

      setOffered((previous) =>
        previous.filter(
          (skill) => skill.id !== skillId
        )
      )

      setWanted((previous) =>
        previous.filter(
          (skill) => skill.id !== skillId
        )
      )

      toast.success(
        'Skill removed'
      )

    } catch (err) {

      toast.error(
        err.response?.data?.error ||
        'Failed to delete'
      )

    }

  }


  if (loading) {

    return (
      <div className="spinner" />
    )

  }


  const stats = [

    {
      label: 'Skills Offered',
      value: offered.length,
      icon: '📤',
    },

    {
      label: 'Skills Wanted',
      value: wanted.length,
      icon: '📥',
    },

    {
      label: 'Matches Found',
      value: matches.length,
      icon: '🤝',
    },

    {
      label: 'Pending Requests',
      value: pending,
      icon: '⏳',
    },

  ]


  return (

    <div className="page-container">


      {/* =========================
          PROFILE
      ========================= */}

      <div
        style={styles.hero}
        className="animate-fade-up"
      >

        <div
          style={{
            ...styles.heroAvatar,
            background: bg,
            color: fg,
          }}
        >
          {initials(
            user?.name || 'U'
          )}
        </div>


        <div>

          <h1 style={styles.heroName}>
            {user?.name}
          </h1>

          <p style={styles.heroMeta}>

            {user?.department ||
              'No department'}

            {user?.year
              ? ` · Year ${user.year}`
              : ''
            }

          </p>


          {user?.bio && (

            <p style={styles.heroBio}>
              {user.bio}
            </p>

          )}

        </div>


        <Link
          to="/add-skill"
          className="btn btn-primary"
          style={{
            marginLeft: 'auto',
            alignSelf: 'flex-start',
          }}
        >
          + Add Skill
        </Link>

      </div>


      {/* =========================
          STATS
      ========================= */}

      <div
        className="grid-4 stagger"
        style={styles.statsGrid}
      >

        {stats.map((stat) => (

          <div
            key={stat.label}
            style={styles.statCard}
          >

            <span style={styles.statIcon}>
              {stat.icon}
            </span>

            <div style={styles.statValue}>
              {stat.value}
            </div>

            <div style={styles.statLabel}>
              {stat.label}
            </div>

          </div>

        ))}

      </div>


      {/* =========================
          SKILLS
      ========================= */}

      <div style={styles.skillsGrid}>


        {/* =====================
            OFFERED
        ===================== */}

        <section>

          <div style={styles.sectionHead}>

            <h2 style={styles.sectionTitle}>
              Skills I Offer
            </h2>

            <Link
              to="/add-skill"
              style={styles.sectionLink}
            >
              + Add
            </Link>

          </div>


          {offered.length === 0 ? (

            <div className="empty-state">

              <div className="empty-icon">
                📤
              </div>

              <h3>
                Nothing added yet
              </h3>

              <p>
                Share skills you can teach others
              </p>

              <Link
                to="/add-skill"
                className="btn btn-primary btn-sm"
                style={{
                  marginTop: 16,
                }}
              >
                Add a skill
              </Link>

            </div>

          ) : (

            <div
              style={styles.skillList}
              className="stagger"
            >

              {offered.map((skill) => (

                <SkillCard
                  key={skill.id}
                  skill={{
                    ...skill,

                    /*
                     * Make sure SkillCard knows
                     * this is an offered skill.
                     */
                    skillType:
                      skill.skillType ||
                      'OFFERED',
                  }}

                  actions={

                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        handleDeleteSkill(
                          skill.id
                        )
                      }
                    >
                      ✕
                    </button>

                  }

                />

              ))}

            </div>

          )}

        </section>


        {/* =====================
            WANTED
        ===================== */}

        <section>

          <div style={styles.sectionHead}>

            <h2 style={styles.sectionTitle}>
              Skills I Want
            </h2>

            <Link
              to="/add-skill"
              style={styles.sectionLink}
            >
              + Add
            </Link>

          </div>


          {wanted.length === 0 ? (

            <div className="empty-state">

              <div className="empty-icon">
                📥
              </div>

              <h3>
                No wishlist yet
              </h3>

              <p>
                Add skills you'd love to learn
              </p>

              <Link
                to="/add-skill"
                className="btn btn-secondary btn-sm"
                style={{
                  marginTop: 16,
                }}
              >
                Add wanted skill
              </Link>

            </div>

          ) : (

            <div
              style={styles.skillList}
              className="stagger"
            >

              {wanted.map((skill) => (

                <SkillCard
                  key={skill.id}
                  skill={{
                    ...skill,

                    /*
                     * Make sure SkillCard knows
                     * this is a wanted skill.
                     */
                    skillType:
                      skill.skillType ||
                      'WANTED',
                  }}

                  actions={

                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() =>
                        handleDeleteSkill(
                          skill.id
                        )
                      }
                    >
                      ✕
                    </button>

                  }

                />

              ))}

            </div>

          )}

        </section>

      </div>


      {/* =========================
          TOP MATCHES
      ========================= */}

      {matches.length > 0 && (

        <section
          style={{
            marginTop: 48,
          }}
        >

          <div style={styles.sectionHead}>

            <h2 style={styles.sectionTitle}>
              Top Matches
            </h2>

            <Link
              to="/matches"
              style={styles.sectionLink}
            >
              View all →
            </Link>

          </div>


          <div
            style={styles.matchGrid}
            className="stagger"
          >

            {matches.map((match) => {

              const [
                matchBg,
                matchFg,
              ] = avatarColor(
                match.userName || ''
              )

              return (

                <div
                  key={match.userId}
                  style={styles.miniMatch}
                >

                  <div
                    style={{
                      ...styles.miniAvatar,
                      background: matchBg,
                      color: matchFg,
                    }}
                  >
                    {initials(
                      match.userName ||
                      'U'
                    )}
                  </div>


                  <div>

                    <div
                      style={styles.miniName}
                    >
                      {match.userName}
                    </div>

                    <div
                      style={styles.miniMeta}
                    >

                      {match.department ||
                        'Department not specified'}

                      {' · '}

                      match score:{' '}
                      {match.matchScore}

                    </div>

                  </div>

                </div>

              )

            })}

          </div>

        </section>

      )}

    </div>

  )
}


const styles = {

  hero: {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    marginBottom: 36,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '28px 32px',
  },


  heroAvatar: {
    width: 72,
    height: 72,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.4rem',
    fontWeight: 700,
    flexShrink: 0,
  },


  heroName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.6rem',
    fontWeight: 700,
  },


  heroMeta: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    margin: '4px 0 0',
  },


  heroBio: {
    fontSize: '0.88rem',
    color: 'var(--text-secondary)',
    marginTop: 6,
    maxWidth: 500,
  },


  statsGrid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(4, 1fr)',
    gap: 16,
    marginBottom: 40,
  },


  statCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
    textAlign: 'center',
  },


  statIcon: {
    fontSize: '1.4rem',
  },


  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '2rem',
    fontWeight: 700,
    color: 'var(--amber)',
    lineHeight: 1.2,
    marginTop: 6,
  },


  statLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginTop: 4,
  },


  skillsGrid: {
    display: 'grid',
    gridTemplateColumns:
      '1fr 1fr',
    gap: 32,
  },


  skillList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },


  sectionHead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },


  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    fontWeight: 600,
  },


  sectionLink: {
    fontSize: '0.85rem',
    color: 'var(--amber)',
  },


  matchGrid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(3, 1fr)',
    gap: 16,
  },


  miniMatch: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 16px',
  },


  miniAvatar: {
    width: 38,
    height: 38,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.8rem',
    fontWeight: 700,
    flexShrink: 0,
  },


  miniName: {
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
  },


  miniMeta: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: 2,
  },

}