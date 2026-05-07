import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Leaf, Info } from 'lucide-react';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SOIL_TYPES = ['Clay', 'Sandy', 'Loamy', 'Black Soil', 'Red Soil'];
const CROP_EMOJIS = { Rice: '🌾', Wheat: '🌿', Cotton: '🤍', Sugarcane: '🎋', Maize: '🌽', Groundnut: '🥜', Tomato: '🍅', Onion: '🧅' };

export default function CropRecommendation() {
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { soilType: 'Loamy', temperature: 28, humidity: 70, rainfall: 120, landSize: 2, pH: 6.5 },
  });

  const onSubmit = async (data) => {
    setLoading(true); setResult(null);
    try {
      const res = await API.post('/crop/recommend', { ...data, temperature: parseFloat(data.temperature), humidity: parseFloat(data.humidity), rainfall: parseFloat(data.rainfall), landSize: parseFloat(data.landSize), pH: parseFloat(data.pH) });
      setResult(res.data.data);
      toast.success('Crop recommendation ready! 🌾');
    } catch (err) { toast.error(err.response?.data?.message || 'Prediction failed'); }
    finally { setLoading(false); }
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1.5px solid #d1fae5', borderRadius: 10, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', background: '#fff', color: '#111827' };
  const CardStyle = { background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.06)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, fontFamily: "'Inter', sans-serif" }}>
      <div>
        <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.6rem', fontWeight: 700, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Leaf size={24} color="#22c55e" /> Crop Recommendation
        </h1>
        <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: 4 }}>Enter farm details to get AI-powered crop suggestions</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
        {/* Form */}
        <div style={CardStyle}>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', margin: '0 0 20px 0' }}>Farm Parameters</h2>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Soil Type</label>
              <select style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }} {...register('soilType', { required: true })}>
                {SOIL_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Temperature (°C)</label>
                <input type="number" step="0.1" style={inputStyle} {...register('temperature', { required: true, min: 5, max: 50 })} />
                {errors.temperature && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: 4 }}>5–50°C</p>}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Humidity (%)</label>
                <input type="number" step="1" style={inputStyle} {...register('humidity', { required: true, min: 10, max: 100 })} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Rainfall (mm/mo)</label>
                <input type="number" step="1" style={inputStyle} {...register('rainfall', { required: true, min: 0 })} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Land Size (acres)</label>
                <input type="number" step="0.1" style={inputStyle} {...register('landSize', { required: true, min: 0.1 })} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>Soil pH (4.5–8.5)</label>
              <input type="number" step="0.1" style={inputStyle} {...register('pH', { required: true, min: 4.5, max: 8.5 })} />
            </div>
            <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', border: 'none', borderRadius: 10, fontSize: '0.95rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 }}>
              {loading ? <span style={{ width: 16, height: 16, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} /> : <><Leaf size={16} /> Get Recommendation</>}
            </button>
          </form>
        </div>

        {/* Results */}
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div key="res" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ ...CardStyle, border: '2px solid #bbf7d0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <span style={{ fontSize: '2.5rem' }}>{CROP_EMOJIS[result.results?.[0]?.crop] || '🌾'}</span>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>Top Recommendation</p>
                    <h3 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#111827', margin: 0 }}>{result.results?.[0]?.crop}</h3>
                  </div>
                  <span style={{ marginLeft: 'auto', background: '#dcfce7', color: '#15803d', padding: '4px 12px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600 }}>
                    {Math.round((result.results?.[0]?.confidence || 0) * 100)}% match
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div style={{ background: '#f0fdf4', padding: 12, borderRadius: 12 }}>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: '0 0 4px 0' }}>Season</p>
                    <p style={{ fontWeight: 600, color: '#111827', fontSize: '0.9rem', margin: 0 }}>{result.results?.[0]?.season}</p>
                  </div>
                  <div style={{ background: '#eff6ff', padding: 12, borderRadius: 12 }}>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: '0 0 4px 0' }}>Irrigation</p>
                    <p style={{ fontWeight: 600, color: '#111827', fontSize: '0.85rem', margin: 0 }}>{result.results?.[0]?.irrigation?.split(';')[0]}</p>
                  </div>
                </div>
                <div style={{ background: '#fef3c7', padding: 12, borderRadius: 12 }}>
                  <p style={{ fontSize: '0.75rem', color: '#92400e', margin: '0 0 4px 0' }}>Fertilizer Advice</p>
                  <p style={{ color: '#b45309', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>{result.results?.[0]?.fertilizer}</p>
                </div>
              </div>

              <div style={CardStyle}>
                <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#111827', fontSize: '0.95rem', margin: '0 0 16px 0' }}>Other Suitable Crops</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {result.results?.slice(1).map((r) => (
                    <div key={r.crop} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#f9fafb', padding: 10, borderRadius: 10 }}>
                      <span style={{ fontSize: '1.2rem' }}>{CROP_EMOJIS[r.crop] || '🌱'}</span>
                      <span style={{ flex: 1, fontWeight: 500, color: '#374151', fontSize: '0.9rem' }}>{r.crop}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 80, height: 6, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${Math.round(r.confidence * 100)}%`, height: '100%', background: '#22c55e' }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#6b7280', width: 30, textAlign: 'right' }}>{Math.round(r.confidence * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ ...CardStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', minHeight: 300 }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🌱</div>
              <h3 style={{ fontFamily: "'Outfit',sans-serif", fontWeight: 600, color: '#374151', margin: '0 0 8px 0' }}>Enter Farm Details</h3>
              <p style={{ color: '#9ca3af', fontSize: '0.85rem', maxWidth: 240, margin: 0, lineHeight: 1.5 }}>Fill in the parameters and click "Get Recommendation" to see AI suggestions.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
