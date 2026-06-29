import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import QRCode from 'qrcode.react';
import api from '../services/api';

function QRGenerator() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qrData, setQrData] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [duration, setDuration] = useState(60);

  useEffect(() => {
    api.get(`/courses/${courseId}`).then(res => setCourse(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [courseId]);

  useEffect(() => {
    let interval;
    if (expiresAt) {
      interval = setInterval(() => {
        const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
        setRemaining(diff > 0 ? diff : 0);
        if (diff <= 0) clearInterval(interval);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [expiresAt]);

  const generateQR = async () => {
    try {
      const response = await api.post('/sessions/generate', { courseId, duration });
      setQrData(response.data.qrCodeUrl);
      setExpiresAt(response.data.expiresAt);
      setRemaining(duration);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to generate QR');
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (!course) return <div className="container"><p>Course not found</p><Link to="/dashboard">← Back</Link></div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>📱 Generate QR</h1>
        <Link to="/dashboard"><button>← Back</button></Link>
      </div>
      <div className="card">
        <h3>{course.code} - {course.title}</h3>
        <div style={{ margin: '20px 0', display: 'flex', gap: '15px', alignItems: 'center' }}>
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            <option value={30}>30s</option><option value={60}>60s</option><option value={90}>90s</option><option value={120}>120s</option>
          </select>
          <button onClick={generateQR} style={{ background: '#28a745' }}>Generate</button>
        </div>
      </div>
      {qrData && (
        <div className="card" style={{ textAlign: 'center' }}>
          <QRCode value={qrData} size={300} level="H" />
          <p>⏱ Expires in: <strong>{remaining}</strong> seconds</p>
        </div>
      )}
    </div>
  );
}

export default QRGenerator;
