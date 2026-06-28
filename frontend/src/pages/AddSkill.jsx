import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { skillsAPI } from '../services/api'
import toast from 'react-hot-toast'

const SKILL_TYPES = [
  { value: 'OFFERED', label: '📤 Skill I Offer', desc: 'Something you can teach or help others with' },
  { value: 'WANTED',  label: '📥 Skill I Want',  desc: 'Something you want to learn from others'    },
]

const PROFICIENCY = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']

export default function AddSkill() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({
    name: '', category: '', customCategory: '', description: '',
    skillType: 'OFFERED', proficiencyLevel: 'INTERMEDIATE',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})

  useEffect(() => {
    skillsAPI.getCategories().then((r) => setCategories(r.data)).catch(() => {})
  }, [])

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Skill name is required'
    if (!form.skillType)   e.skillType = 'Please choose a type'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (evt) => {
    evt.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const finalCat = form.category === '__custom__' ? form.customCategory : form.category
      await skillsAPI.add({
        name: form.name.trim(),
        category: finalCat || undefined,
        description: form.description || undefined,
        skillType: form.skillType,
        proficiencyLevel: form.proficiencyLevel || undefined,
      })
      toast.success('Skill added!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add skill')
    } finally {
      setLoading(false)
    }
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  return (
    <div className="page-container" style={{ maxWidth: 680 }}>
      <div className="page-header animate-fade-up">
        <h1>Add a Skill</h1>
        <p>Tell the community what you offer or what you're looking to learn</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="animate-fade-up" style={{ animationDelay: '0.1s' }}>

        {/* Type selector */}
        <div style={styles.typeGrid}>
          {SKILL_TYPES.map(({ value, label, desc }) => (
            <label key={value} style={{
              ...styles.typeCard,
              ...(form.skillType === value ? styles.typeCardActive : {}),
            }}>
              <input
                type="radio" name="skillType" value={value}
                checked={form.skillType === value}
                onChange={set('skillType')}
                style={{ display: 'none' }}
              />
              <div style={styles.typeLabel}>{label}</div>
              <div style={styles.typeDesc}>{desc}</div>
            </label>
          ))}
        </div>
        {errors.skillType && <span className="form-error">{errors.skillType}</span>}

        <div style={{ marginTop: 28 }}>
          <div className="form-group">
            <label className="form-label">Skill name *</label>
            <input
              className="form-input"
              type="text"
              value={form.name}
              onChange={set('name')}
              placeholder="e.g. React.js, Arduino, Python, AutoCAD…"
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={set('category')}>
                <option value="">Select a category…</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                <option value="__custom__">+ Custom category</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Proficiency level</label>
              <select className="form-select" value={form.proficiencyLevel} onChange={set('proficiencyLevel')}>
                {PROFICIENCY.map((p) => (
                  <option key={p} value={p}>{p.charAt(0) + p.slice(1).toLowerCase()}</option>
                ))}
              </select>
            </div>
          </div>

          {form.category === '__custom__' && (
            <div className="form-group">
              <label className="form-label">Custom category name</label>
              <input
                className="form-input"
                type="text"
                value={form.customCategory}
                onChange={set('customCategory')}
                placeholder="e.g. Robotics, Music, Languages…"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Description <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={set('description')}
              placeholder="Describe your experience, tools you use, or what you'd like to learn…"
              rows={3}
            />
          </div>
        </div>

        {/* Preview */}
        {form.name && (
          <div style={styles.preview}>
            <div style={styles.previewLabel}>Preview</div>
            <div style={styles.previewChip}>
              <span className={`badge ${form.skillType === 'OFFERED' ? 'badge-teal' : 'badge-amber'}`}>
                {form.skillType === 'OFFERED' ? 'Offering' : 'Wanted'}
              </span>
              <span style={styles.previewName}>{form.name}</span>
              {(form.category && form.category !== '__custom__') && (
                <span style={styles.previewCat}>{form.category}</span>
              )}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Adding…' : 'Add Skill'}
          </button>
          <button type="button" className="btn btn-ghost btn-lg" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

const styles = {
  typeGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14,
  },
  typeCard: {
    display: 'block',
    background: 'var(--bg-card)',
    border: '2px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '18px 20px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  typeCardActive: {
    borderColor: 'var(--amber)',
    background: 'var(--amber-glow)',
    boxShadow: '0 0 0 3px var(--amber-dim)',
  },
  typeLabel: {
    fontSize: '1rem', fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 4,
  },
  typeDesc: { fontSize: '0.8rem', color: 'var(--text-muted)' },
  preview: {
    background: 'var(--bg-input)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    padding: '14px 16px',
    marginTop: 4,
  },
  previewLabel: {
    fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em',
    color: 'var(--text-muted)', marginBottom: 10,
  },
  previewChip: { display: 'flex', alignItems: 'center', gap: 10 },
  previewName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1rem', fontWeight: 600,
    color: 'var(--text-primary)',
  },
  previewCat: { fontSize: '0.75rem', color: 'var(--text-muted)' },
}