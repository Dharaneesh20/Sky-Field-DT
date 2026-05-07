import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const SOIL_TYPES = ['Clay', 'Sandy', 'Loamy', 'Black Soil', 'Red Soil'];
const DISTRICTS  = ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Trichy', 'Tirunelveli', 'Vellore', 'Erode', 'Thanjavur', 'Dindigul'];

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate  = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep]       = useState(1);

  const { register, handleSubmit, formState: { errors }, trigger } = useForm();

  const nextStep = async () => {
    const valid = await trigger(['name', 'email', 'password']);
    if (valid) setStep(2);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser({ ...data, landSize: parseFloat(data.landSize) || 0 });
      toast.success('Account created! Welcome to SkyField AI 🌾');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const InputWrapper = ({ label, icon: Icon, error, children }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#374151', marginBottom: 6 }}>{label}</label>
      <div style={{ position: 'relative' }}>
        {Icon && <Icon size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />}
        {children}
      </div>
      {error && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: 4 }}>{error.message}</p>}
    </div>
  );

  const inputStyle = (hasIcon) => ({
    width: '100%', padding: `10px 12px 10px ${hasIcon ? '36px' : '12px'}`,
    border: '1.5px solid #d1fae5', borderRadius: 10, fontSize: '0.9rem',
    outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
    background: '#fff', color: '#1a1a1a',
  });

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.9rem', fontWeight: 700, color: '#111827', marginBottom: 4 }}>Create Account</h2>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: 24 }}>Join thousands of farmers using AI</p>

      {/* Progress */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[1, 2].map((s) => (
          <div key={s} style={{ height: 6, flex: 1, borderRadius: 10, transition: 'background 0.3s', background: s <= step ? '#22c55e' : '#e5e7eb' }} />
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <InputWrapper label="Full Name" icon={User} error={errors.name}>
              <input type="text" placeholder="Your name" style={inputStyle(true)}
                {...register('name', { required: 'Required', minLength: { value: 2, message: 'Too short' } })} />
            </InputWrapper>
            <InputWrapper label="Email Address" icon={Mail} error={errors.email}>
              <input type="email" placeholder="farmer@example.com" style={inputStyle(true)}
                {...register('email', { required: 'Required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} />
            </InputWrapper>
            <InputWrapper label="Password" icon={Lock} error={errors.password}>
              <input type={showPwd ? 'text' : 'password'} placeholder="Min 6 chars" style={{ ...inputStyle(true), paddingRight: 40 }}
                {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 chars' } })} />
              <button type="button" onClick={() => setShowPwd(s => !s)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </InputWrapper>
            <button type="button" onClick={nextStep} style={{ width: '100%', padding: '11px', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', border: 'none', borderRadius: 10, fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer', marginTop: 8 }}>
              Next → Farmer Details
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <InputWrapper label="Phone" icon={Phone}>
                <input type="tel" placeholder="9876543210" style={inputStyle(true)} {...register('phone')} />
              </InputWrapper>
              <InputWrapper label="Land (acres)">
                <input type="number" step="0.1" placeholder="2.5" style={inputStyle(false)} {...register('landSize')} />
              </InputWrapper>
            </div>
            <InputWrapper label="Village / Town">
              <input type="text" placeholder="Your village" style={inputStyle(false)} {...register('village')} />
            </InputWrapper>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <InputWrapper label="District">
                <select style={{ ...inputStyle(false), cursor: 'pointer', appearance: 'none' }} {...register('district')}>
                  <option value="">Select</option>
                  {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </InputWrapper>
              <InputWrapper label="Soil Type">
                <select style={{ ...inputStyle(false), cursor: 'pointer', appearance: 'none' }} {...register('soilType')}>
                  <option value="">Select</option>
                  {SOIL_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </InputWrapper>
            </div>
            <InputWrapper label="Language">
              <select style={{ ...inputStyle(false), cursor: 'pointer', appearance: 'none' }} {...register('preferredLanguage')}>
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </InputWrapper>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button type="button" onClick={() => setStep(1)} style={{ flex: 1, padding: '11px', background: 'transparent', color: '#16a34a', border: '1.5px solid #16a34a', borderRadius: 10, fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer' }}>
                ← Back
              </button>
              <button type="submit" disabled={loading} style={{ flex: 1, padding: '11px', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', border: 'none', borderRadius: 10, fontSize: '0.95rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {loading ? <span style={{ width: 16, height: 16, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} /> : 'Create Account'}
              </button>
            </div>
          </motion.div>
        )}
      </form>

      <p style={{ marginTop: 24, textAlign: 'center', color: '#6b7280', fontSize: '0.85rem' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: '#16a34a', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
      </p>
    </motion.div>
  );
}
