import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIChatWidget from './components/AIChatWidget';
import Home from './pages/Home';
import DonorDirectory from './pages/DonorDirectory';
import RegisterDonor from './pages/RegisterDonor';
import BloodRequests from './pages/BloodRequests';
import Campaigns from './pages/Campaigns';
import AIInsights from './pages/AIInsights';
import Contact from './pages/Contact';
import './index.css';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/directory" element={<DonorDirectory />} />
            <Route path="/register" element={<RegisterDonor />} />
            <Route path="/requests" element={<BloodRequests />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/insights" element={<AIInsights />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="*"
              element={
                <div
                  style={{
                    minHeight: '80vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 16,
                    textAlign: 'center',
                    padding: 24,
                  }}
                >
                  <h1 className="heading-lg">404 — Page Not Found</h1>
                  <p className="text-muted">The requested clinical portal route does not exist.</p>
                  <Link to="/" className="btn btn-primary">Return Home</Link>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
        <AIChatWidget />
      </div>
    </Router>
  );
}

export default App;
