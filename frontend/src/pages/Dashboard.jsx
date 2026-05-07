import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CloudRain, Thermometer, Wind, Droplets, Leaf, TrendingUp, Bell, ChevronRight, RefreshCw } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useAuth, API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }) };

const Skeleton = ({ style }) => (
  <div style={{ ...style, background: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 37%, #f0f0f0 63%)', backgroundSize: '400% 100%', animation: 'skeleton 1.4s ease infinite', borderRadius: 12 }} />
);

export default function Dashboard() {
  const { user } = useAuth();
  const [weather, setWeather]   = useState(null);
  const [forecast, setForecast] = useState([]);
  const [alerts, setAlerts]     = useState([]);
  const [cropHist, setCropHist] = useState([]);
  const [prices, setPrices]     = useState([]);
  const [loading, setLoading]   = useState(true);

  const location = user?.district || 'Chennai';

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [wRes, fRes, aRes, cRes, mRes] = await Promise.allSettled([
        API.get(`/weather/${location}`),
        API.get(`/weather/forecast/${location}`),
        API.get('/alerts'),
        API.get('/crop/history'),
        API.get('/market/prices'),
      ]);

      if (wRes.status === 'fulfilled') setWeather(wRes.value.data.data);
      if (fRes.status === 'fulfilled') {
        const list = fRes.value.data.data?.list || [];
        setForecast(list.slice(0, 7).map((d) => ({
          day:  new Date(d.dt * 1000).toLocaleDateString('en-IN', { weekday: 'short' }),
          temp: Math.round(d.main.temp),
          rain: Math.round((d.pop || 0) * 100),
        })));
      }
      if (aRes.status === 'fulfilled') setAlerts(aRes.value.data.data?.slice(0, 4) || []);
      if (cRes.status === 'fulfilled') setCropHist(cRes.value.data.data?.slice(0, 3) || []);
      if (mRes.status === 'fulfilled') setPrices(mRes.value.data.data?.slice(0, 6) || []);
    } catch { toast.error('Some data failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [location]);

  const currentWeather = weather?.current || weather;
  const temp     = currentWeather?.main?.temp;
  const humidity = currentWeather?.main?.humidity;
  const windSpd  = currentWeather?.wind?.speed;
  const condition = currentWeather?.weather?.[0]?.main || 'Clear';

  const weatherCards = [
    { label: 'Temperature', value: temp ? `${Math.round(temp)}°C` : '--', icon: Thermometer, bg: 'linear-gradient(135deg,#b45309,#f59e0b)', sub: 'Feels like ' + (temp ? Math.round(temp - 2) + '°C' : '--') },
    { label: 'Humidity',    value: humidity ? `${humidity}%` : '--',      icon: Droplets,    bg: 'linear-gradient(135deg,#0369a1,#0ea5e9)', sub: humidity > 70 ? 'High — fungal risk' : 'Normal range' },
    { label: 'Wind Speed',  value: windSpd  ? `${Math.round(windSpd)} m/s` : '--', icon: Wind, bg: 'linear-gradient(135deg,#6d28d9,#a78bfa)', sub: windSpd > 10 ? 'Avoid spraying' : 'Safe for spraying' },
    { label: 'Condition',   value: condition, icon: CloudRain,            bg: 'linear-gradient(135deg,#16a34a,#22c55e)', sub: weather?.advice?.[0] || 'Favorable conditions' },
  ];

  const CardStyle = { background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.06)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, fontFamily: "'Inter', sans-serif" }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.6rem', fontWeight: 700, color: '#111827', margin: 0 }}>
            Welcome back, {user?.name?.split(' ')[0] || 'Farmer'} 👋
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: 4 }}>{location} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <button onClick={fetchAll} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 8 }}>
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <style>{`@keyframes skeleton { 0% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } } .animate-spin { animation: spin 1s linear infinite; }`}</style>

      {/* Weather cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {weatherCards.map((c, i) => (
          <motion.div key={c.label} custom={i} initial="hidden" animate="visible" variants={fadeUp}>
            {loading ? <Skeleton style={{ height: 112 }} /> : (
              <div style={{ background: c.bg, borderRadius: 20, padding: 18, color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ opacity: 0.8, fontSize: '0.8rem', fontWeight: 500 }}>{c.label}</span>
                  <c.icon size={16} style={{ opacity: 0.8 }} />
                </div>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '1.8rem', margin: '0 0 4px 0', lineHeight: 1 }}>{c.value}</p>
                <p style={{ opacity: 0.8, fontSize: '0.75rem', margin: 0 }}>{c.sub}</p>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Forecast & Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, gridAutoFlow: 'dense' }}>
        
        {/* Forecast chart */}
        <motion.div custom={4} initial="hidden" animate="visible" variants={fadeUp} style={{ ...CardStyle, gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: 0 }}>7-Day Weather Forecast</h3>
            <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: 9999, fontSize: '0.75rem', fontWeight: 600 }}>{location}</span>
          </div>
          {loading ? <Skeleton style={{ height: 180 }} /> : forecast.length > 0 ? (
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecast} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} /></linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} unit="°" />
                  <Tooltip formatter={(v, n) => [n === 'temp' ? `${v}°C` : `${v}%`, n === 'temp' ? 'Temp' : 'Rain']} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="temp" stroke="#22c55e" fill="url(#tempGrad)" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="rain" stroke="#0ea5e9" fill="none" strokeWidth={1.5} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : <p style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0' }}>No forecast data</p>}
        </motion.div>

        {/* Alerts */}
        <motion.div custom={5} initial="hidden" animate="visible" variants={fadeUp} style={CardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} color="#f59e0b" /> Alerts
            </h3>
          </div>
          {loading ? <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{[1,2,3].map(i => <Skeleton key={i} style={{ height: 64 }} />)}</div> : alerts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {alerts.map((a) => (
                <div key={a._id} style={{ background: a.severity === 'high' ? '#fee2e2' : '#fef9c3', padding: 12, borderRadius: 12 }}>
                  <p style={{ fontWeight: 600, color: a.severity === 'high' ? '#991b1b' : '#854d0e', fontSize: '0.85rem', margin: '0 0 4px 0' }}>{a.title}</p>
                  <p style={{ color: a.severity === 'high' ? '#b91c1c' : '#a16207', fontSize: '0.75rem', margin: 0, lineHeight: 1.4 }}>{a.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '30px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
              <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: '0 0 4px 0' }}>No active alerts</p>
              <p style={{ color: '#9ca3af', fontSize: '0.75rem', margin: 0 }}>Weather conditions are favorable</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Quick Actions & Market */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
        
        {/* Quick Actions */}
        <motion.div custom={6} initial="hidden" animate="visible" variants={fadeUp} style={CardStyle}>
          <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: '0 0 16px 0' }}>Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { to: '/crop-recommendation', label: 'Crop Advice', icon: Leaf,       bg: '#dcfce7', color: '#15803d' },
              { to: '/yield-prediction',    label: 'Predict Yield', icon: TrendingUp, bg: '#e0f2fe', color: '#0369a1' },
              { to: '/market-analysis',     label: 'Market Prices', icon: TrendingUp, bg: '#fef3c7', color: '#b45309' },
              { to: '/chatbot',             label: 'Ask AI Bot',    icon: Bell,       bg: '#f3e8ff', color: '#6d28d9' },
            ].map(q => (
              <Link key={q.to} to={q.to} style={{ display: 'flex', alignItems: 'center', gap: 10, background: q.bg, color: q.color, padding: 12, borderRadius: 12, textDecoration: 'none', fontWeight: 500, fontSize: '0.85rem', transition: 'opacity 0.2s' }} onMouseOver={e => e.currentTarget.style.opacity = 0.8} onMouseOut={e => e.currentTarget.style.opacity = 1}>
                <q.icon size={16} />
                <span>{q.label}</span>
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Market Prices */}
        <motion.div custom={7} initial="hidden" animate="visible" variants={fadeUp} style={CardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: 0 }}>Market Prices</h3>
            <Link to="/market-analysis" style={{ fontSize: '0.75rem', color: '#16a34a', textDecoration: 'none', fontWeight: 500 }}>See all →</Link>
          </div>
          {loading ? <Skeleton style={{ height: 140 }} /> : prices.length > 0 ? (
            <div style={{ height: 140 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={prices.slice(0, 6)} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="crop" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => [`₹${v}`, 'Price/qtl']} cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="price" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <p style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0' }}>No market data</p>}
        </motion.div>
      </div>

      {/* History */}
      {cropHist.length > 0 && (
        <motion.div custom={8} initial="hidden" animate="visible" variants={fadeUp} style={CardStyle}>
          <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: '0 0 16px 0' }}>Recent Recommendations</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            {cropHist.map((h) => (
              <div key={h._id} style={{ padding: 14, background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 20 }}>🌾</span>
                  <span style={{ fontWeight: 600, color: '#14532d', fontSize: '0.9rem' }}>{h.topCrop}</span>
                  <span style={{ marginLeft: 'auto', background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: 10, fontSize: '0.7rem', fontWeight: 600 }}>{Math.round((h.results?.[0]?.confidence || 0) * 100)}%</span>
                </div>
                <p style={{ color: '#6b7280', fontSize: '0.75rem', margin: '0 0 4px 0' }}>{h.inputs?.soilType} · {h.inputs?.temperature}°C · {h.inputs?.rainfall}mm</p>
                <p style={{ color: '#9ca3af', fontSize: '0.65rem', margin: 0 }}>{new Date(h.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
