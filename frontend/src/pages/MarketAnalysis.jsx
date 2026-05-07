import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Search, TrendingUp, TrendingDown, RefreshCw, IndianRupee } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const fadeUp = { hidden: { opacity: 0, y: 15 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.3 } }) };

export default function MarketAnalysis() {
  const [prices, setPrices]     = useState([]);
  const [history, setHistory]   = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [query, setQuery]       = useState('');

  const fetchMarket = async () => {
    setLoading(true);
    try {
      const res = await API.get('/market/prices');
      const data = res.data.data || [];
      setPrices(data);
      if (data.length > 0) handleSelectCrop(data[0].crop);
    } catch { toast.error('Failed to load market data'); }
    finally { setLoading(false); }
  };

  const handleSelectCrop = async (crop) => {
    setSelected(crop);
    try {
      const res = await API.get(`/market/trends/${encodeURIComponent(crop)}`);
      setHistory(res.data.data?.trend || []);
    } catch { toast.error('Failed to load historical data'); }
  };

  useEffect(() => { fetchMarket(); }, []);

  const CardStyle = { background: '#fff', borderRadius: 16, padding: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #f3f4f6' };
  const currentCropData = prices.find(p => p.crop === selected);

  const veggieIcons = {
    Tomato: '🍅', Onion: '🧅', Potato: '🥔', Carrot: '🥕', Cabbage: '🥬',
    Cauliflower: '🥦', Brinjal: '🍆', Okra: '🌶️', Beans: '🫘', Peas: '🟢',
    Garlic: '🧄', Ginger: '🫚', Banana: '🍌', Apple: '🍎', Lemon: '🍋',
    Mango: '🥭', Beetroot: '🧄', Radish: '🥕', Capsicum: '🫑',
  };

  const filteredPrices = prices.filter((p) =>
    p.crop?.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, fontFamily: "'Inter', sans-serif" }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.6rem', fontWeight: 700, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={24} color="#d97706" /> Market Prices
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: 4 }}>Live mandi prices and 30-day forecast</p>
        </div>
        <button onClick={fetchMarket} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 8 }}>
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {loading && prices.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0', color: '#9ca3af' }}>Loading market data...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
          
          {/* Price List */}
          <div style={CardStyle}>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: '0 0 16px 0', fontSize: '1rem' }}>Today's Prices (₹/qtl)</h2>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search vegetable"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ width: '100%', padding: '9px 12px 9px 32px', borderRadius: 10, border: '1px solid #e5e7eb', fontSize: '0.85rem', outline: 'none', background: '#fff', color: '#111827' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
              {filteredPrices.map((p, i) => (
                <motion.button key={p.crop} custom={i} initial="hidden" animate="visible" variants={fadeUp}
                  onClick={() => handleSelectCrop(p.crop)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 12, border: 'none', cursor: 'pointer', transition: 'all 0.2s', background: selected === p.crop ? '#fef3c7' : '#f9fafb', color: selected === p.crop ? '#b45309' : '#374151', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '1.2rem' }}>{veggieIcons[p.crop] || '🥬'}</span>
                    <div>
                      <span style={{ fontWeight: 600, display: 'block', fontSize: '0.9rem' }}>{p.crop}</span>
                      <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{p.mandi || p.market || 'Tamil Nadu'}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: 700, display: 'block', fontSize: '1rem' }}>₹{p.price}</span>
                    <span style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'flex-end', color: p.trend === 'up' ? '#16a34a' : p.trend === 'down' ? '#dc2626' : '#6b7280' }}>
                      {p.trend === 'up' ? <TrendingUp size={12} /> : p.trend === 'down' ? <TrendingDown size={12} /> : null}
                      {p.change ? `${Math.abs(p.change)}%` : '—'}
                    </span>
                  </div>
                </motion.button>
              ))}
              {filteredPrices.length === 0 && (
                <div style={{ textAlign: 'center', color: '#9ca3af', padding: '18px 0', fontSize: '0.85rem' }}>No vegetables found</div>
              )}
            </div>
          </div>

          {/* Details & Chart */}
          {selected && (
            <motion.div key={selected} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              
              <div style={{ ...CardStyle, background: 'linear-gradient(135deg,#d97706,#f59e0b)', color: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <p style={{ opacity: 0.9, fontSize: '0.85rem', margin: '0 0 4px 0' }}>{currentCropData?.mandi || currentCropData?.market || 'Tamil Nadu'} Market</p>
                    <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '2rem', fontWeight: 700, margin: 0 }}>{selected}</h2>
                  </div>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '1.4rem' }}>{veggieIcons[selected] || '🥬'}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1 }}>₹{currentCropData?.price}</span>
                  <span style={{ fontSize: '1rem', opacity: 0.9, paddingBottom: 6 }}>/ quintal</span>
                </div>
              </div>

              <div style={CardStyle}>
                <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', fontSize: '0.95rem', margin: '0 0 16px 0' }}>Price Trend & Forecast (30 Days)</h3>
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} /><stop offset="95%" stopColor="#f59e0b" stopOpacity={0} /></linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} tickFormatter={v => new Date(v).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} />
                      <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                      <Tooltip formatter={(v) => [`₹${v}`, 'Price']} labelFormatter={v => new Date(v).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                      <Area type="monotone" dataKey="price" stroke="#f59e0b" fill="url(#priceGrad)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#9ca3af', marginTop: 12, margin: '12px 0 0 0' }}>Data projected by SkyField ML based on Agmarknet historicals.</p>
              </div>

            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
