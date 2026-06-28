// src/pages/Matches.jsx
import { useEffect, useState } from 'react'
import { matchesAPI, exchangesAPI } from '../services/api'
import MatchCard from '../components/MatchCard'
import toast from 'react-hot-toast'
import SkillCard from '../components/SkillCard'

export default function Matches() {
  const [matches, setMatches] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  // Load matches & suggestions
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [mRes, sRes] = await Promise.all([
          matchesAPI.getMyMatches(),
          matchesAPI.suggestions(),
        ])
        setMatches(mRes.data)
        console.log("Matches:", matches);
        setSuggestions(sRes.data.suggestions || [])
      } catch {
        toast.error('Failed to load matches')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Filter only ACTIVE skills and search
  const filtered = matches.filter((m) => {
      if (!search) return true
      const q = search.toLowerCase()
      return (
        m.userName?.toLowerCase().includes(q) ||
        m.department?.toLowerCase().includes(q) ||
        m.theyCanTeachYou?.some((s) =>
          s.name.toLowerCase().includes(q)
        ) ||
        m.youCanTeachThem?.some((s) =>
          s.name.toLowerCase().includes(q)
        )
      )
    })

  // Request session with scheduled time
  const requestSession = async (match, wantedSkill, offeredSkill) => {

    if (!wantedSkill) {
      toast.error("No skill available to request")
      return
    }
  
    const time = prompt("Enter preferred session time (YYYY-MM-DD HH:MM)")
    if (!time) return
  
    try {
  
      await exchangesAPI.create({
        receiverId: match.userId,
        wantedSkillId: wantedSkill.id,
        offeredSkillId: offeredSkill?.id ?? null,
        scheduledTime: time,
        message: `I'd like to learn ${wantedSkill.name}${
          offeredSkill
            ? ` and can teach ${offeredSkill.name}`
            : ""
        }.`
      })
  
      toast.success("Session requested successfully!")
  
    } catch (err) {
      toast.error(
        err.response?.data?.error || "Failed to request session"
      )
    }
  }

  return (
    <div className="page-container">
      <div className="page-header animate-fade-up">
        <h1>Skill Matches</h1>
        <p>Students who offer what you want — and want what you offer</p>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div style={styles.suggestionBar} className="animate-fade-up">
          <span style={styles.suggestionLabel}>💡 Skills popular in your department:</span>
          <div style={styles.pills}>
            {suggestions.map((s) => (
              <span key={s} style={styles.pill}>{s}</span>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div style={styles.searchRow} className="animate-fade-up">
        <input
          className="form-input"
          type="text"
          placeholder="Search by name, department, or skill…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
        <div style={styles.count}>
          {!loading && (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              {filtered.length} match{filtered.length !== 1 ? 'es' : ''} found
            </span>
          )}
        </div>
      </div>

      {/* Matches */}
      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>{search ? 'No results' : 'No matches yet'}</h3>
          <p>
            {search
              ? 'Try a different search term'
              : 'Add more skills to your profile to find matches with other students'}
          </p>
        </div>
      ) : (
        <div className="grid-auto stagger">
          {filtered.map((m) => (
            <SkillCard
              key={m.userId}
              skill={m}
              actions={
                <button
  className="btn btn-sm btn-primary"
  onClick={() =>
    requestSession(
      m,
      m.theyCanTeachYou[0],
      m.youCanTeachThem[0]
    )
  }
>
  Learn {m.theyCanTeachYou[0]?.name}
  {m.youCanTeachThem.length > 0 &&
    ` • Teach ${m.youCanTeachThem[0]?.name}`}
</button>
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  suggestionBar: {
    display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 18px',
    marginBottom: 24,
  },
  suggestionLabel: { fontSize: '0.82rem', color: 'var(--text-secondary)', flexShrink: 0 },
  pills: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  pill: {
    padding: '3px 12px',
    borderRadius: 100,
    fontSize: '0.75rem',
    background: 'var(--amber-dim)',
    color: 'var(--amber)',
    fontWeight: 500,
  },
  searchRow: {
    display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28,
  },
  count: { flex: 1 },
}