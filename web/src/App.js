import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Courses from './components/Courses';
import QRGenerator from './components/QRGenerator';
import Reports from './components/Reports';

function App() {
  const token = localStorage.getItem('token');

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/courses" element={token ? <Courses /> : <Navigate to="/login" />} />
        <Route path="/generate/:courseId" element={token ? <QRGenerator /> : <Navigate to="/login" />} />
        <Route path="/reports/:courseId" element={token ? <Reports /> : <Navigate to="/login" />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
