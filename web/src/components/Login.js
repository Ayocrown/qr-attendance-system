import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { identifier, password });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '100px' }}>
      <div className="card">
        <h2 style={{ textAlign: 'center' }}>QR Attendance System</h2>
        <h3 style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>Login</h3>
        {error && <div style={{ background: '#fee', color: '#c00', padding: '10px', borderRadius: '5px', marginBottom: '15px' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Email or ID" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" style={{ width: '100%' }} disabled={loading}>{loading ? 'Loading...' : 'Login'}</button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '15px', color: '#888' }}>Demo: smith@university.edu / test123</p>
      </div>
    </div>
  );
}

export default Login;
