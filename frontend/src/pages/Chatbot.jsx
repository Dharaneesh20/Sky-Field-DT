import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sprout, Loader2 } from 'lucide-react';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Vanakkam! I am SkyField AI. Ask me anything about farming, crops, or weather in English or Tamil. (வணக்கம்! விவசாயம் பற்றி என்னிடம் கேளுங்கள்.)' }
  ]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const messagesEndRef          = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const res = await API.post('/chatbot/ask', { message: userMsg, language: 'en' });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.data.reply }]);
    } catch {
      toast.error('Failed to get response');
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I am having trouble connecting to the server. Please try again.' }]);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', fontFamily: "'Inter', sans-serif" }}>
      <div>
        <h1 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.6rem', fontWeight: 700, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bot size={24} color="#6d28d9" /> AI Assistant
        </h1>
        <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: 4, marginBottom: 20 }}>24/7 farming advice in your local language</p>
      </div>

      <div style={{ flex: 1, background: '#fff', borderRadius: 20, boxShadow: '0 4px 24px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #f3f4f6' }}>
        
        {/* Messages Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20, background: '#f8fafc' }}>
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', gap: 12, maxWidth: '85%', alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
              
              <div style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: m.role === 'user' ? 'linear-gradient(135deg,#16a34a,#22c55e)' : 'linear-gradient(135deg,#6d28d9,#8b5cf6)', color: '#fff' }}>
                {m.role === 'user' ? <User size={18} /> : <Sprout size={18} />}
              </div>

              <div style={{ background: m.role === 'user' ? '#16a34a' : '#fff', color: m.role === 'user' ? '#fff' : '#1f2937', padding: '14px 18px', borderRadius: 20, borderTopRightRadius: m.role === 'user' ? 4 : 20, borderTopLeftRadius: m.role === 'assistant' ? 4 : 20, fontSize: '0.95rem', lineHeight: 1.6, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', border: m.role === 'assistant' ? '1px solid #e2e8f0' : 'none' }}>
                {m.content}
              </div>
            </motion.div>
          ))}
          
          {loading && (
            <div style={{ display: 'flex', gap: 12, maxWidth: '85%', alignSelf: 'flex-start' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#6d28d9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                <Sprout size={18} />
              </div>
              <div style={{ background: '#fff', padding: '14px 18px', borderRadius: 20, borderTopLeftRadius: 4, display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #e2e8f0' }}>
                <Loader2 size={16} className="animate-spin" color="#6d28d9" /> <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } } .animate-spin { animation: spin 1s linear infinite; }`}</style>

        {/* Input Area */}
        <div style={{ padding: 20, background: '#fff', borderTop: '1px solid #e2e8f0' }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: 12, position: 'relative' }}>
            <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about crop diseases, fertilizers, or market trends..." disabled={loading}
              style={{ flex: 1, padding: '14px 50px 14px 20px', borderRadius: 9999, border: '1px solid #cbd5e1', fontSize: '0.95rem', outline: 'none', background: '#f8fafc', fontFamily: 'inherit' }} />
            <button type="submit" disabled={!input.trim() || loading}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 38, height: 38, borderRadius: '50%', background: input.trim() && !loading ? 'linear-gradient(135deg,#6d28d9,#8b5cf6)' : '#e2e8f0', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed', transition: 'background 0.2s' }}>
              <Send size={16} style={{ marginLeft: input.trim() && !loading ? 2 : 0 }} />
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#9ca3af', marginTop: 12, margin: '12px 0 0 0' }}>AI can make mistakes. Always verify chemical & fertilizer recommendations.</p>
        </div>
      </div>
    </div>
  );
}
