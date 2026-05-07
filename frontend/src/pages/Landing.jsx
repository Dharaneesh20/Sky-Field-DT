import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, Leaf, TrendingUp, CloudRain, ShoppingCart, MessageSquare, FileText, ArrowRight, Star, CheckCircle, Zap } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }) };

const features = [
  { icon: Leaf,          title: 'Crop Advisor',    desc: 'AI recommends best crops for your soil, weather & land size', color: 'gradient-card-green' },
  { icon: TrendingUp,    title: 'Yield Forecast',  desc: 'Predict harvest yield with 95%+ ML accuracy',               color: 'gradient-card-sky' },
  { icon: CloudRain,     title: 'Weather Alerts',  desc: 'Rain, drought & heatwave alerts before they hit',           color: 'gradient-card-sky' },
  { icon: ShoppingCart,  title: 'Market Prices',   desc: 'Live mandi prices + 30-day price predictions',              color: 'gradient-card-amber' },
  { icon: MessageSquare, title: 'AI Assistant',    desc: 'Chat in Tamil or English for farming advice',               color: 'gradient-card-purple' },
  { icon: FileText,      title: 'PDF Reports',     desc: 'Download complete farm reports instantly',                  color: 'gradient-card-green' },
];

const stats = [
  { value: '10K+', label: 'Farmers' },
  { value: '95%',  label: 'ML Accuracy' },
  { value: '8',    label: 'Crops' },
  { value: '5',    label: 'Soil Types' },
];

const testimonials = [
  { name: 'Muthu Krishnan', role: 'Rice Farmer, Thanjavur',    text: 'Yield increased 30% after following SkyField AI crop advice!', rating: 5 },
  { name: 'Selvam R.',      role: 'Cotton Farmer, Coimbatore', text: 'Market prediction helped me earn ₹40,000 extra this season.',  rating: 5 },
  { name: 'Meenakshi A.',   role: 'Vegetable Farmer, Madurai', text: 'Tamil support makes it easy for the whole family to use.',     rating: 5 },
];

const sdgGoals = [
  { num: 2,  title: 'Zero Hunger',    desc: 'Better yields → food security' },
  { num: 8,  title: 'Decent Work',    desc: 'Farmer income through data' },
  { num: 13, title: 'Climate Action', desc: 'Weather-smart farming' },
  { num: 15, title: 'Life on Land',   desc: 'Sustainable soil management' },
];

const heroCards = [
  { icon: '🌾', title: 'Crop Recommendation', sub: 'Rice — 92% confidence',    grad: 'linear-gradient(135deg,#16a34a,#4ade80)' },
  { icon: '📊', title: 'Yield Forecast',      sub: '2.8 tonnes/acre expected', grad: 'linear-gradient(135deg,#0369a1,#38bdf8)' },
  { icon: '🌡️', title: 'Weather Alert',       sub: 'Rain expected in 2 days',  grad: 'linear-gradient(135deg,#b45309,#fbbf24)' },
  { icon: '📈', title: 'Market Price',        sub: 'Rice ₹2,350/quintal ↑',   grad: 'linear-gradient(135deg,#6d28d9,#a78bfa)' },
];

export default function Landing() {
  return (
    <div className="bg-white overflow-x-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Navbar ─────────────────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #d1fae5', height: '64px',
        display: 'flex', alignItems: 'center',
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sprout size={18} color="white" />
            </div>
            <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '1.1rem', color: '#15803d' }}>SkyField AI</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link to="/login" style={{ color: '#4b5563', fontWeight: 500, textDecoration: 'none', fontSize: '0.9rem' }}>Sign In</Link>
            <Link to="/register" className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.875rem' }}>Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section style={{
        background: 'linear-gradient(135deg, #052e16 0%, #14532d 40%, #166534 70%, #15803d 100%)',
        paddingTop: '64px',      /* offset fixed navbar */
        paddingBottom: 0,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'stretch',
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px 80px', width: '100%', display: 'grid', gridTemplateColumns: '1fr', gap: '48px', alignItems: 'center' }}
          className="lg:grid-cols-2">

          {/* Left — copy */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.12)', borderRadius: 9999, padding: '6px 16px', marginBottom: 24 }}>
              <Zap size={14} color="#fde047" />
              <span style={{ color: '#bbf7d0', fontSize: '0.85rem', fontWeight: 500 }}>AI-Powered Smart Farming</span>
            </div>

            <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: 'clamp(2.4rem, 5vw, 3.75rem)', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: 20 }}>
              Farm Smarter<br />with{' '}
              <span style={{ background: 'linear-gradient(90deg,#86efac,#bef264)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                SkyField AI
              </span>
            </h1>

            <p style={{ color: '#bbf7d0', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: 32, maxWidth: 480 }}>
              Crop recommendations, yield predictions, market prices and weather alerts — powered by Machine Learning. In Tamil &amp; English.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 40 }}>
              <Link to="/register" className="btn-primary" style={{ fontSize: '1rem', padding: '12px 32px' }}>
                Start Free <ArrowRight size={18} />
              </Link>
              <Link to="/login" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                color: '#fff', fontWeight: 600, border: '2px solid rgba(255,255,255,0.35)',
                borderRadius: 12, padding: '12px 24px', textDecoration: 'none', transition: 'border-color 0.2s',
              }}>
                Sign In
              </Link>
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px' }}>
              {stats.map((s) => (
                <div key={s.label}>
                  <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '1.6rem', color: '#fff' }}>{s.value}</p>
                  <p style={{ color: '#86efac', fontSize: '0.75rem', marginTop: 2 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — feature preview cards */}
          <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            className="hidden lg:flex">
            {heroCards.map((c, i) => (
              <motion.div key={c.title}
                initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.12 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  background: 'rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: 16,
                  padding: '16px 20px',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: c.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                  {c.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{c.title}</p>
                  <p style={{ color: '#86efac', fontSize: '0.78rem', marginTop: 2 }}>{c.sub}</p>
                </div>
                <CheckCircle size={18} color="#4ade80" />
              </motion.div>
            ))}
          </motion.div>

        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────────── */}
      <section style={{ padding: '96px 0', background: '#f0fdf4' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '2.2rem', fontWeight: 700, color: '#14532d', marginBottom: 12 }}>
              Everything a Farmer Needs
            </h2>
            <p style={{ color: '#6b7280', fontSize: '1.05rem', maxWidth: 480, margin: '0 auto' }}>
              From seed to market — guided by AI at every step.
            </p>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {features.map((f, i) => (
              <motion.div key={f.title} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                className="card" style={{ cursor: 'default' }}>
                <div className={`${f.color}`} style={{ width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <f.icon size={22} color="white" />
                </div>
                <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, fontSize: '1.05rem', color: '#111827', marginBottom: 8 }}>{f.title}</h3>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────────── */}
      <section style={{ padding: '96px 0', background: '#fff' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '2.2rem', fontWeight: 700, color: '#111827' }}>How It Works</h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 32 }}>
            {[
              { step: '01', title: 'Enter Farm Details', desc: 'Soil type, location, land size, and preferred crops.' },
              { step: '02', title: 'AI Analyzes Data',   desc: 'Random Forest model processes thousands of data points instantly.' },
              { step: '03', title: 'Get Insights',       desc: 'Crop advice, yield forecasts, market tips — all in one place.' },
            ].map((s, i) => (
              <motion.div key={s.step} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} style={{ textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <span style={{ color: '#fff', fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '1.2rem' }}>{s.step}</span>
                </div>
                <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, fontSize: '1.05rem', color: '#111827', marginBottom: 8 }}>{s.title}</h3>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: 1.6 }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SDG Goals ──────────────────────────────────────────────────── */}
      <section style={{ padding: '80px 0', background: '#f0fdf4' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} style={{ textAlign: 'center', marginBottom: 48 }}>
            <span className="badge badge-green" style={{ marginBottom: 12 }}>🌍 UN SDG Alignment</span>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '2.2rem', fontWeight: 700, color: '#14532d' }}>Farming for a Better World</h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
            {sdgGoals.map((g, i) => (
              <motion.div key={g.num} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                className="card" style={{ textAlign: 'center' }}>
                <div style={{ width: 56, height: 56, borderRadius: 12, background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.8rem' }}>SDG {g.num}</span>
                </div>
                <h3 style={{ fontWeight: 600, color: '#1f2937', marginBottom: 6 }}>{g.title}</h3>
                <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>{g.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────────────────── */}
      <section style={{ padding: '96px 0', background: '#fff' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} style={{ textAlign: 'center', marginBottom: 52 }}>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '2.2rem', fontWeight: 700, color: '#111827' }}>Farmers Love SkyField AI</h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {testimonials.map((t, i) => (
              <motion.div key={t.name} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="card">
                <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
                  {Array(t.rating).fill(0).map((_, j) => <Star key={j} size={16} color="#fbbf24" fill="#fbbf24" />)}
                </div>
                <p style={{ color: '#4b5563', fontStyle: 'italic', lineHeight: 1.7, marginBottom: 16 }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, color: '#1f2937', fontSize: '0.875rem' }}>{t.name}</p>
                    <p style={{ color: '#9ca3af', fontSize: '0.75rem' }}>{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────── */}
      <section style={{ padding: '80px 0', background: 'linear-gradient(135deg, #052e16 0%, #14532d 50%, #15803d 100%)' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '2.4rem', fontWeight: 700, color: '#fff', marginBottom: 16 }}>
              Start Farming Smarter Today
            </h2>
            <p style={{ color: '#bbf7d0', fontSize: '1.05rem', marginBottom: 32 }}>Free forever for small farmers. No credit card required.</p>
            <Link to="/register" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 40px' }}>
              Create Free Account <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer style={{ background: '#030712', padding: '40px 0' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sprout size={15} color="white" />
            </div>
            <span style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, color: '#fff' }}>SkyField AI</span>
          </div>
          <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>© 2024 SkyField AI · Built for Indian Farmers · Tamil Nadu</p>
          <div style={{ display: 'flex', gap: 24 }}>
            <Link to="/login"    style={{ color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem' }}>Sign In</Link>
            <Link to="/register" style={{ color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem' }}>Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
