import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HealthProvider } from './context/HealthContext';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Profile from './pages/Profile';
import HealthAnalytics from './pages/HealthAnalytics';
import FoodAnalyzer from './pages/FoodAnalyzer';
import MealPlanner from './pages/MealPlanner';
import CalorieChecker from './pages/CalorieChecker';
import FitnessProgress from './pages/FitnessProgress';
import './index.css';

function App() {
  return (
    <HealthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/analytics" element={<HealthAnalytics />} />
              <Route path="/food-analyzer" element={<FoodAnalyzer />} />
              <Route path="/meal-planner" element={<MealPlanner />} />
              <Route path="/calorie-checker" element={<CalorieChecker />} />
              <Route path="/fitness-progress" element={<FitnessProgress />} />
            </Routes>
            <footer style={{
              marginTop: '60px',
              padding: '40px 20px',
              textAlign: 'center',
              borderTop: '1px solid rgba(0,122,255,0.1)'
            }}>
              <div style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
              }}>
                <div style={{
                  width: '60px',
                  height: '3px',
                  background: 'linear-gradient(90deg, transparent, #007AFF, #5856D6, #AF52DE, transparent)',
                  borderRadius: '2px',
                  marginBottom: '16px'
                }} />
                <p style={{
                  fontSize: '0.9rem',
                  fontWeight: 300,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  Developed & Engineered by
                </p>
                <p style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  background: 'linear-gradient(135deg, #007AFF 0%, #5856D6 50%, #AF52DE 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  marginBottom: '4px'
                }}>
                  Ramandeep Singh
                </p>
                <p style={{
                  fontSize: '0.85rem',
                  fontWeight: 400,
                  fontStyle: 'italic',
                  color: 'var(--text-secondary)',
                  letterSpacing: '0.08em'
                }}>
                  Innovating wellness through technology
                </p>
                <div style={{
                  width: '40px',
                  height: '2px',
                  background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
                  borderRadius: '1px',
                  marginTop: '12px'
                }} />
              </div>
            </footer>
          </main>
          <BottomNav />
        </div>
      </Router>
    </HealthProvider>
  );
}

export default App;
