import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ code: '', title: '', description: '', schedule: { day: '', startTime: '', endTime: '' }, location: { name: '', lat: '', lon: '', radius: 50 }, semester: '', academicYear: '' });
  const [enrollData, setEnrollData] = useState({ courseId: '', studentIds: '' });

  useEffect(() => {
    api.get('/courses/my').then(res => setCourses(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const location = { name: formData.location.name || 'Classroom', lat: parseFloat(formData.location.lat), lon: parseFloat(formData.location.lon), radius: parseInt(formData.location.radius) || 50 };
      const response = await api.post('/courses', { ...formData, location });
      setCourses([...courses, response.data]);
      setShowForm(false);
      alert('Course created!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create course');
    }
  };

  const handleEnroll = async (e, courseId) => {
    e.preventDefault();
    try {
      const studentIds = enrollData.studentIds.split(',').map(id => id.trim());
      await api.post(`/courses/${courseId}/enroll`, { studentIds });
      alert('Students enrolled!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to enroll');
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>📚 Course Management</h1>
        <Link to="/dashboard"><button>← Back</button></Link>
      </div>
      <button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : '+ Create Course'}</button>
      {showForm && (
        <div className="card">
          <h3>Create Course</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <input name="code" placeholder="Code *" value={formData.code} onChange={handleChange} required />
              <input name="title" placeholder="Title *" value={formData.title} onChange={handleChange} required />
              <input name="location.lat" placeholder="Latitude *" value={formData.location.lat} onChange={handleChange} required />
              <input name="location.lon" placeholder="Longitude *" value={formData.location.lon} onChange={handleChange} required />
              <input name="location.radius" placeholder="Radius (m)" type="number" value={formData.location.radius} onChange={handleChange} />
              <input name="semester" placeholder="Semester" value={formData.semester} onChange={handleChange} />
            </div>
            <button type="submit">Create</button>
          </form>
        </div>
      )}
      {loading ? <p>Loading...</p> : courses.map(c => (
        <div className="card" key={c._id}>
          <h3>{c.code} - {c.title}</h3>
          <form onSubmit={(e) => handleEnroll(e, c._id)} style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <input type="text" placeholder="Student IDs (comma)" value={enrollData.studentIds} onChange={(e) => setEnrollData({ courseId: c._id, studentIds: e.target.value })} />
            <button type="submit" style={{ background: '#6c757d' }}>Enroll</button>
          </form>
        </div>
      ))}
    </div>
  );
}

export default Courses;
