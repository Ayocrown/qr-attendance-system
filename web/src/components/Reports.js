import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

function Reports() {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get(`/attendance/course/${courseId}`).then(res => setReport(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [courseId]);

  const exportCSV = async () => {
    try {
      const response = await api.get(`/attendance/export/${courseId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `attendance.csv`;
      link.click();
    } catch (err) {
      alert('Failed to export CSV');
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (!report) return <div className="container"><p>No data</p></div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>📊 Reports</h1>
        <Link to="/dashboard"><button>← Back</button></Link>
      </div>
      <div className="card">
        <h3>{report.course?.code} - {report.course?.title}</h3>
        <button onClick={exportCSV} style={{ background: '#28a745' }}>Export CSV</button>
      </div>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr><th>Student</th><th>Attended</th><th>Total</th><th>%</th></tr></thead>
          <tbody>
            {report.data?.map(s => (
              <tr key={s.studentId}><td>{s.studentName}</td><td>{s.attended}</td><td>{s.totalSessions}</td><td>{s.percentage}%</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Reports;
