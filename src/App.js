import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import DonorDirectory from './pages/DonorDirectory';
import BloodRequests from './pages/BloodRequests';
import Campaigns from './pages/Campaigns';
import AIInsights from './pages/AIInsights';
import './index.css';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main>
          <Routes>
            <Route path="/"           element={<Home />} />
            <Route path="/directory"  element={<DonorDirectory />} />
            <Route path="/requests"   element={<BloodRequests />} />
            <Route path="/campaigns"  element={<Campaigns />} />
            <Route path="/insights"   element={<AIInsights />} />
            {/* 404 fallback */}
            <Route path="*" element={
              <div style={{minHeight:'80vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16}}>
                <div style={{fontSize:'5rem'}}>🔍</div>
                <h1 style={{fontSize:'2rem',fontWeight:800}}>404 — Page Not Found</h1>
                <a href="/" style={{color:'#e63946',fontWeight:600}}>← Go Back Home</a>
              </div>
            } />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
