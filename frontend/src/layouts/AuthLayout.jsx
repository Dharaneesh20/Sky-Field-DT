import { Outlet, Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>

      {/* ── Left green branding panel ──────────────────────────────── */}
      <div style={{
        width: '45%', display: 'none',
        flexDirection: 'column', justifyContent: 'center', gap: '40px',
        padding: '56px', background: 'linear-gradient(150deg,#052e16 0%,#14532d 50%,#15803d 100%)',
      }} className="lg-auth-panel">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sprout size={22} color="white" />
          </div>
          <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '1.3rem', color: '#fff' }}>SkyField AI</span>
        </Link>

        <div>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '2.4rem', fontWeight: 800, color: '#fff', lineHeight: 1.2, marginBottom: 16 }}>
            Smart Farming<br />for Every Farmer
          </h2>
          <p style={{ color: '#bbf7d0', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: 36 }}>
            Get AI-powered crop recommendations, yield forecasts, and real-time weather alerts — in your language.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { label: '10,000+', desc: 'Farmers Helped' },
              { label: '95%',     desc: 'Prediction Accuracy' },
              { label: '8 Crops', desc: 'Supported' },
              { label: 'Tamil',   desc: 'Language Support' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.10)', borderRadius: 14, padding: '16px 18px' }}>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '1.6rem', color: '#fff', lineHeight: 1 }}>{s.label}</p>
                <p style={{ color: '#86efac', fontSize: '0.8rem', marginTop: 4 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p style={{ color: '#6ee7b7', fontSize: '0.8rem' }}>© 2024 SkyField AI · Tamil Nadu, India</p>
      </div>

      {/* ── Right white form panel ─────────────────────────────────── */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', background: '#fff', minHeight: '100vh',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          {/* Mobile logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }} className="lg-hide-logo">
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sprout size={18} color="white" />
            </div>
            <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '1.1rem', color: '#15803d' }}>SkyField AI</span>
          </div>
          <Outlet />
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-auth-panel { display: flex !important; }
          .lg-hide-logo  { display: none !important; }
        }
      `}</style>
    </div>
  );
}
