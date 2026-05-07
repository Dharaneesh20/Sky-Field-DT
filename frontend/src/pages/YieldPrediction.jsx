import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { TrendingUp, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CROPS      = ['Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 'Groundnut', 'Tomato', 'Onion'];
const SOIL_TYPES = ['Clay', 'Sandy', 'Loamy', 'Black Soil', 'Red Soil'];
const SEASONS    = ['Kharif', 'Rabi', 'Zaid', 'Year-round'];

export default function YieldPrediction() {
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm({
    defaultValues: { crop: 'Rice', soilType: 'Loamy', season: 'Kharif', temperature: 28, humidity: 70, rainfall: 150, landSize: 2, ph: 6.5 },
  });

  const onSubmit = async (data) => {
    setLoading(true); setResult(null);
    try {
      const res = await API.post('/yield/predict', { ...data, temperature: parseFloat(data.temperature), humidity: parseFloat(data.humidity), rainfall: parseFloat(data.rainfall), landSize: parseFloat(data.landSize), ph: parseFloat(data.ph) });
      setResult(res.data.data);
      toast.success('Yield prediction ready! 📊');
    } catch (err) { toast.error(err.response?.data?.message || 'Prediction failed'); }
    finally { setLoading(false); }
  };

  const benchmarkData = result ? [
    { name: 'Min', value: result.benchmark?.min },
    { name: 'Your Est.', value: result.estimatedYield },
    { name: 'Avg', value: result.benchmark?.avg },
    { name: 'Max', value: result.benchmark?.max },
  ] : [];

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1.5px solid #d1fae5', borderRadius: 10, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', background: '#fff', color: '#111827' };
  const CardStyle = { background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.06)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, fontFamily: "'Inter', sans-serif" }}>
      <div>
        <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.6rem', fontWeight: 700, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingUp size={24} color="#0284c7" /> Yield Prediction
        </h1>
        <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: 4 }}>Estimate your expected harvest using our Random Forest model</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
        {/* Form */}
        <div style={CardStyle}>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: '0 0 20px 0' }}>Prediction Parameters</h2>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Crop</label>
                <select style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }} {...register('crop', { required: true })}>
                  {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Season</label>
                <select style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }} {...register('season')}>
                  {SEASONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Soil Type</label>
              <select style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }} {...register('soilType')}>
                {SOIL_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Temperature (°C)</label>
                <input type="number" step="0.1" style={inputStyle} {...register('temperature', { required: true })} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Humidity (%)</label>
                <input type="number" step="1" style={inputStyle} {...register('humidity', { required: true })} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Rainfall (mm)</label>
                <input type="number" step="1" style={inputStyle} {...register('rainfall', { required: true })} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Land Size (acres)</label>
                <input type="number" step="0.1" style={inputStyle} {...register('landSize', { required: true })} />
              </div>
            </div>
            <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg,#0284c7,#0ea5e9)', color: '#fff', border: 'none', borderRadius: 10, fontSize: '0.95rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 }}>
              {loading ? <span style={{ width: 16, height: 16, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} /> : <><TrendingUp size={16} /> Predict Yield</>}
            </button>
          </form>
        </div>

        {/* Results */}
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div key="res" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Main metric */}
              <div style={{ background: 'linear-gradient(135deg,#0369a1,#0ea5e9)', borderRadius: 20, padding: 24, color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <p style={{ opacity: 0.8, fontSize: '0.85rem', margin: '0 0 4px 0' }}>Estimated Yield for {result.crop}</p>
                <p style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 700, fontSize: '2.5rem', margin: '0 0 4px 0', lineHeight: 1 }}>{result.estimatedYield} <span style={{ fontSize: '1.2rem', fontWeight: 500, opacity: 0.9 }}>tonnes/acre</span></p>
                <p style={{ opacity: 0.85, fontSize: '0.85rem', margin: 0 }}>Total production: <strong>{result.totalProduction} tonnes</strong> on {result.landSize} acres</p>
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ flex: 1, background: 'rgba(255,255,255,0.2)', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.round(result.confidence * 100)}%`, height: '100%', background: '#fff', borderRadius: 4 }} />
                  </div>
                  <span style={{ fontSize: '0.85rem', opacity: 0.9, whiteSpace: 'nowrap', fontWeight: 500 }}>{Math.round(result.confidence * 100)}% confidence</span>
                </div>
              </div>

              {/* Benchmark comparison */}
              <div style={CardStyle}>
                <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', fontSize: '0.95rem', margin: '0 0 16px 0' }}>Benchmark Comparison (t/acre)</h3>
                <div style={{ height: 160 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={benchmarkData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                      <Tooltip formatter={(v) => [`${v} t/acre`]} cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                      <Bar dataKey="value" fill="#0ea5e9" radius={[4, 4, 0, 0]} label={{ position: 'top', fontSize: 10, fill: '#4b5563', fontWeight: 600 }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly forecast */}
              {result.monthlyForecast && (
                <div style={CardStyle}>
                  <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', fontSize: '0.95rem', margin: '0 0 16px 0' }}>Growth Stage Forecast</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {result.monthlyForecast.map((m, i) => (
                      <div key={m.month} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: '0.75rem', color: '#9ca3af', width: 40 }}>{m.month}</span>
                        <span style={{ fontSize: '0.75rem', color: '#6b7280', width: 80 }}>{m.growthStage}</span>
                        <div style={{ flex: 1, background: '#f3f4f6', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${(m.cumulativeYield / result.estimatedYield) * 100}%` }} transition={{ delay: i * 0.1, duration: 0.6 }} style={{ height: '100%', background: '#0ea5e9', borderRadius: 4 }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#6b7280', width: 45, textAlign: 'right', fontWeight: 500 }}>{m.cumulativeYield} t</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ ...CardStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', minHeight: 300 }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>📊</div>
              <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#374151', margin: '0 0 8px 0' }}>Ready to Forecast</h3>
              <p style={{ color: '#9ca3af', fontSize: '0.85rem', maxWidth: 240, margin: 0, lineHeight: 1.5 }}>Select crop and input farm conditions to see expected harvest.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
