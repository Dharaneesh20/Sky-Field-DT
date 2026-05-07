import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Leaf, TrendingUp, BarChart3, MessageSquare,
  FileText, Settings, LogOut, Menu, X, Bell, Sun, Moon, Sprout
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { to: '/dashboard',           icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/crop-recommendation', icon: Leaf,            label: 'Crop Advisor' },
  { to: '/yield-prediction',    icon: TrendingUp,      label: 'Yield Forecast' },
  { to: '/market-analysis',     icon: BarChart3,       label: 'Market Prices' },
  { to: '/chatbot',             icon: MessageSquare,   label: 'AI Assistant' },
  { to: '/reports',             icon: FileText,        label: 'Reports' },
  { to: '/settings',            icon: Settings,        label: 'Settings' },
];

function SidebarContent({ user, handleLogout, closeMenu }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 16px', borderBottom: '1px solid #dcfce7' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Sprout size={17} color="white" />
        </div>
        <div>
          <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, color: '#14532d', fontSize: '0.95rem', lineHeight: 1 }}>SkyField AI</p>
          <p style={{ color: '#16a34a', fontSize: '0.68rem', marginTop: 2 }}>Smart Farming Platform</p>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} onClick={closeMenu}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 10,
              textDecoration: 'none', fontWeight: 500, fontSize: '0.88rem',
              transition: 'all 0.15s',
              background: isActive ? 'linear-gradient(135deg,#dcfce7,#bbf7d0)' : 'transparent',
              color: isActive ? '#15803d' : '#4b5563',
              fontWeight: isActive ? 600 : 500,
            })}>
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div style={{ padding: '12px', borderTop: '1px solid #dcfce7' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: '#f0fdf4', borderRadius: 10, marginBottom: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
            {user?.name?.[0]?.toUpperCase() || 'F'}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1f2937', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'Farmer'}</p>
            <p style={{ fontSize: '0.7rem', color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.district || 'Tamil Nadu'}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', background: 'transparent', border: 'none', borderRadius: 8, color: '#dc2626', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer', justifyContent: 'center' }}>
          <LogOut size={15} /> Logout
        </button>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f0fdf4', overflow: 'hidden' }}>

      {/* ── Desktop Sidebar ─────────────────────────────────────────── */}
      <aside style={{
        width: 220, flexShrink: 0, background: '#fff',
        borderRight: '1px solid #dcfce7', display: 'none', flexDirection: 'column',
      }} className="lg-sidebar">
        <SidebarContent user={user} handleLogout={handleLogout} closeMenu={() => {}} />
      </aside>

      {/* ── Mobile Sidebar Overlay ──────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 40 }} />
            <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 28, stiffness: 200 }}
              style={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: 240, background: '#fff', zIndex: 50, display: 'flex', flexDirection: 'column' }}>
              <SidebarContent user={user} handleLogout={handleLogout} closeMenu={() => setSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main Content Area ───────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

        {/* Top bar */}
        <header style={{
          height: 56, padding: '0 16px', background: '#fff', borderBottom: '1px solid #dcfce7',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
        }}>
          <button onClick={() => setSidebarOpen(true)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 8 }}
            className="mobile-menu-btn">
            <Menu size={20} color="#4b5563" />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={toggle} style={{ width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {dark ? <Sun size={18} color="#fbbf24" /> : <Moon size={18} color="#6b7280" />}
            </button>
            <NavLink to="/chatbot" style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
              <Bell size={18} color="#6b7280" />
            </NavLink>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.85rem', marginLeft: 4 }}>
              {user?.name?.[0]?.toUpperCase() || 'F'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar       { display: flex !important; }
          .mobile-menu-btn  { display: none !important; }
        }
      `}</style>
    </div>
  );
}
