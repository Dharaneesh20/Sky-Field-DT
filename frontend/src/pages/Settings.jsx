import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Shield, MapPin, Loader2, Save } from 'lucide-react';
import { useAuth, API } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Settings() {
  const DISTRICTS  = ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Trichy', 'Tirunelveli', 'Vellore', 'Erode', 'Thanjavur', 'Dindigul'];
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    village: user?.village || '',
    district: user?.district || '',
    preferredLanguage: user?.preferredLanguage || 'en',
    notifications: true
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      name: user?.name || '',
      phone: user?.phone || '',
      village: user?.village || '',
      district: user?.district || '',
      preferredLanguage: user?.preferredLanguage || 'en',
    }));
  }, [user]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      toast.success('Settings updated successfully');
    } catch {
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', background: '#fff', color: '#111827' };
  const labelStyle = { display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 };
  const CardStyle  = { background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.04)', border: '1px solid #f8fafc' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, fontFamily: "'Inter', sans-serif" }}>
      <div>
        <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.6rem', fontWeight: 700, color: '#111827', margin: 0 }}>Settings</h1>
        <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: 4 }}>Manage your profile and app preferences</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
        
        {/* Profile Settings */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={CardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={20} color="#fff" />
            </div>
            <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.1rem', fontWeight: 600, color: '#111827', margin: 0 }}>Personal Details</h2>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} style={inputStyle} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Village</label>
                <input type="text" name="village" value={formData.village} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>District</label>
                <select name="district" value={formData.district} onChange={handleChange} style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}>
                  <option value="">Select</option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Preferred Language</label>
              <select name="preferredLanguage" value={formData.preferredLanguage} onChange={handleChange} style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}>
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', color: '#fff', border: 'none', borderRadius: 10, fontSize: '0.95rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 }}>
              {loading ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
            </button>
          </form>
        </motion.div>

        {/* Preferences */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={CardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#10b981,#34d399)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bell size={20} color="#fff" />
              </div>
              <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.1rem', fontWeight: 600, color: '#111827', margin: 0 }}>Notifications</h2>
            </div>
            
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', padding: '12px 0' }}>
              <div>
                <p style={{ fontWeight: 500, color: '#374151', margin: '0 0 4px 0', fontSize: '0.95rem' }}>Push Notifications</p>
                <p style={{ color: '#6b7280', fontSize: '0.8rem', margin: 0 }}>Receive weather and market alerts</p>
              </div>
              <input type="checkbox" name="notifications" checked={formData.notifications} onChange={handleChange} style={{ width: 20, height: 20, accentColor: '#10b981', cursor: 'pointer' }} />
            </label>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={CardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={20} color="#fff" />
              </div>
              <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.1rem', fontWeight: 600, color: '#111827', margin: 0 }}>Security</h2>
            </div>
            <button style={{ width: '100%', padding: '12px', background: 'transparent', color: '#6366f1', border: '1px solid #c7d2fe', borderRadius: 10, fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#e0e7ff'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
              Change Password
            </button>
          </motion.div>
        </div>

      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } .animate-spin { animation: spin 1s linear infinite; }`}</style>
    </div>
  );
}
