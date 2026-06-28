
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { initials, avatarColor } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const [bg, fg] = avatarColor(user?.name || '')

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/login')
  }

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/matches', label: 'Find Matches' },
    { to: '/requests', label: 'Requests' },
    { to: '/session', label: 'Sessions' },
  ]

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>

        {/* Brand */}
        <Link to="/dashboard" style={styles.brand}>
          <span style={styles.logo}>💚</span>
          <span style={styles.brandText}>Campus Skill Exchange Portal</span>
        </Link>

        {/* Navigation */}
        <div style={styles.links}>
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                ...styles.link,
                ...(isActive ? styles.activeLink : {})
              })}
            >
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right Section */}
        <div style={styles.right}>

          <Link to="/add-skill" style={styles.addBtn}>
            + Add Skill
          </Link>

          <div style={styles.avatarWrap} onClick={() => setMenuOpen(!menuOpen)}>
            <div style={{ ...styles.avatar, background: bg, color: fg }}>
              {initials(user?.name || 'U')}
            </div>

            {menuOpen && (
              <div style={styles.dropdown}>

                <div style={styles.dropdownHeader}>
                  <div style={styles.dropdownName}>{user?.name}</div>
                  <div style={styles.dropdownEmail}>{user?.email}</div>
                </div>

                <div style={styles.divider}></div>

                <button style={styles.logoutBtn} onClick={handleLogout}>
                  Logout
                </button>

              </div>
            )}

          </div>

        </div>

      </div>
    </nav>
  )
}

const styles = {

nav:{
background:"linear-gradient(90deg,#7b4bb7,#8f5bd6)",
height:"64px",
display:"flex",
alignItems:"center",
boxShadow:"0 2px 10px rgba(0,0,0,0.15)",
position:"sticky",
top:0,
zIndex:100
},

inner:{
maxWidth:"1200px",
width:"100%",
margin:"0 auto",
display:"flex",
alignItems:"center",
padding:"0 20px"
},

brand:{
display:"flex",
alignItems:"center",
gap:"8px",
textDecoration:"none",
color:"white",
fontWeight:"600",
fontSize:"16px"
},

logo:{
fontSize:"18px"
},

brandText:{
fontWeight:"600"
},

links:{
display:"flex",
gap:"20px",
marginLeft:"40px"
},

link:{
color:"rgba(255,255,255,0.8)",
textDecoration:"none",
fontSize:"14px",
padding:"6px 10px",
borderRadius:"6px",
transition:"all 0.2s ease"
},

activeLink:{
background:"rgba(255,255,255,0.2)",
color:"white"
},

right:{
marginLeft:"auto",
display:"flex",
alignItems:"center",
gap:"16px"
},

addBtn:{
background:"#4CAF50",
color:"white",
padding:"7px 14px",
borderRadius:"6px",
fontSize:"13px",
textDecoration:"none",
fontWeight:"500",
transition:"0.2s"
},

avatarWrap:{
position:"relative",
cursor:"pointer"
},

avatar:{
width:"36px",
height:"36px",
borderRadius:"50%",
display:"flex",
alignItems:"center",
justifyContent:"center",
fontWeight:"700",
fontSize:"13px",
border:"2px solid white"
},

dropdown:{
position:"absolute",
top:"48px",
right:0,
background:"white",
borderRadius:"8px",
boxShadow:"0 6px 20px rgba(0,0,0,0.15)",
width:"220px",
overflow:"hidden",
animation:"fade 0.2s ease"
},

dropdownHeader:{
padding:"12px"
},

dropdownName:{
fontWeight:"600",
fontSize:"14px"
},

dropdownEmail:{
fontSize:"12px",
color:"#666",
marginTop:"2px"
},

divider:{
height:"1px",
background:"#eee"
},

logoutBtn:{
width:"100%",
padding:"10px",
background:"none",
border:"none",
textAlign:"left",
cursor:"pointer",
fontSize:"14px",
color:"#e53935"
}

}

