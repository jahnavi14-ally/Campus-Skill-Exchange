import { useEffect, useState } from 'react'
import { matchesAPI } from '../services/api'
import MatchCard from '../components/MatchCard'
import toast from 'react-hot-toast'

export default function Matches() {

  const [matches, setMatches] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')


  useEffect(() => {

    const load = async () => {

      setLoading(true)

      try {

        const [mRes, sRes] = await Promise.all([
          matchesAPI.getMyMatches(),
          matchesAPI.suggestions(),
        ])

        const matchData = mRes.data || []

        setMatches(matchData)

        setSuggestions(
          sRes.data?.suggestions || []
        )

        // Don't do:
        // console.log("Matches:", matches)
        //
        // because React state updates are asynchronous.

        console.log('Matches API response:', matchData)

      } catch (err) {

        console.error('Failed to load matches:', err)

        toast.error('Failed to load matches')

      } finally {

        setLoading(false)

      }
    }

    load()

  }, [])


  /*
   * Search by:
   * - user name
   * - department
   * - skill they can teach
   * - skill we can teach them
   */
  const filtered = matches.filter((match) => {

    if (!search.trim()) {
      return true
    }

    const q = search.toLowerCase().trim()

    return (

      match.userName
        ?.toLowerCase()
        .includes(q)

      ||

      match.department
        ?.toLowerCase()
        .includes(q)

      ||

      match.theyCanTeachYou?.some(
        (skill) =>
          skill.name
            ?.toLowerCase()
            .includes(q)
      )

      ||

      match.youCanTeachThem?.some(
        (skill) =>
          skill.name
            ?.toLowerCase()
            .includes(q)
      )

    )
  })


  return (

    <div className="page-container">

      {/* Page heading */}
      <div
        className="page-header animate-fade-up"
      >

        <h1>Skill Matches</h1>

        <p>
          Students who offer what you want —
          and want what you offer
        </p>

      </div>


      {/* Suggestions */}
      {suggestions.length > 0 && (

        <div
          style={styles.suggestionBar}
          className="animate-fade-up"
        >

          <span style={styles.suggestionLabel}>
            💡 Skills popular in your department:
          </span>

          <div style={styles.pills}>

            {suggestions.map((skill) => (

              <span
                key={skill}
                style={styles.pill}
              >
                {skill}
              </span>

            ))}

          </div>

        </div>

      )}


      {/* Search */}
      <div
        style={styles.searchRow}
        className="animate-fade-up"
      >

        <input
          className="form-input"
          type="text"
          placeholder="Search by name, department, or skill…"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            maxWidth: 420,
          }}
        />

        {!loading && (

          <div style={styles.count}>

            {filtered.length}{' '}
            match{filtered.length !== 1 ? 'es' : ''}{' '}
            found

          </div>

        )}

      </div>


      {/* Loading */}
      {loading ? (

        <div className="spinner" />

      ) : filtered.length === 0 ? (

        /* Empty state */
        <div className="empty-state">

          <div className="empty-icon">
            🔍
          </div>

          <h3>
            {search
              ? 'No results'
              : 'No matches yet'
            }
          </h3>

          <p>

            {search
              ? 'Try a different search term'
              : 'Add more skills to your profile to find matches with other students'
            }

          </p>

        </div>

      ) : (

        /* MATCH CARDS */
        <div
          style={styles.matchGrid}
          className="stagger"
        >

          {filtered.map((match) => (

            <MatchCard
              key={match.userId}
              match={match}
            />

          ))}

        </div>

      )}

    </div>

  )
}


const styles = {

  suggestionBar: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 18px',
    marginBottom: 24,
  },


  suggestionLabel: {
    fontSize: '0.82rem',
    color: 'var(--text-secondary)',
    flexShrink: 0,
  },


  pills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
  },


  pill: {
    padding: '3px 12px',
    borderRadius: 100,
    fontSize: '0.75rem',
    background: 'var(--amber-dim)',
    color: 'var(--amber)',
    fontWeight: 500,
  },


  searchRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    marginBottom: 28,
  },


  count: {
    color: 'var(--text-muted)',
    fontSize: '0.875rem',
  },


  matchGrid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 20,
  },

}