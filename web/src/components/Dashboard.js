import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Dashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    api.get('/courses/my').then(res => setCourses(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>📚 Dashboard</h1>
        <div><span style={{ marginRight: '15px' }}>Welcome, {user.name || 'Lecturer'}</span><button onClick={handleLogout} style={{ background: '#dc3545' }}>Logout</button></div>
      </div>
      <div style={{ display: 'flex', gap: '10px', margin: '20px 0' }}>
        <Link to="/courses"><button>Manage Courses</button></Link>
      </div>
      <h3>My Courses</h3>
      {loading ? <p>Loading...</p> : courses.length === 0 ? <div className="card"><p>No courses yet.</p></div> : courses.map(c => (
        <div className="card" key={c._id}>
          <h3>{c.code} - {c.title}</h3>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <Link to={`/generate/${c._id}`}><button style={{ background: '#28a745' }}>Generate QR</button></Link>
            <Link to={`/reports/${c._id}`}><button style={{ background: '#17a2b8' }}>Reports</button></Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;
