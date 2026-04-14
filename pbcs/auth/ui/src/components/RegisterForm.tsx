import React, { useState } from 'react';

interface RegisterFormProps {
  onSuccess: (data: { token: string; user: { id: string; email: string; name: string; role: string } }) => void;
}

const sdk = () => (window as any).__PBC_SDK__;

const RegisterForm: React.FC<RegisterFormProps> = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await sdk().callAPI('auth', 'POST', '/auth/register', { name, email, password });
      onSuccess(data as any);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#e4e4e7', textAlign: 'center' as const, marginBottom: '24px' }}>Create Account</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' as const, gap: '16px' }}>
        <div>
          <label style={labelStyle}>Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} required style={inputStyle} placeholder="Your name" />
        </div>
        <div>
          <label style={labelStyle}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={inputStyle} placeholder="you@example.com" />
        </div>
        <div>
          <label style={labelStyle}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} style={inputStyle} placeholder="Min 6 characters" />
        </div>
        {error && <div style={{ color: '#f87171', fontSize: '0.8rem' }}>{error}</div>}
        <button type="submit" disabled={loading} style={{ ...btnStyle, opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Creating...' : 'Create Account'}
        </button>
      </form>
    </div>
  );
};

const containerStyle: React.CSSProperties = { maxWidth: 400, margin: '0 auto', padding: '32px', background: '#18181b', borderRadius: '12px', border: '1px solid #27272a' };
const labelStyle: React.CSSProperties = { display: 'block', fontSize: '0.75rem', color: '#a1a1aa', marginBottom: '4px' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', background: '#09090b', border: '1px solid #27272a', borderRadius: '6px', color: '#e4e4e7', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' };
const btnStyle: React.CSSProperties = { padding: '12px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' };

export default RegisterForm;
