import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Heart, Footprints, Flame, Droplets, Moon, Timer, TrendingUp, Activity, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard = ({ icon: Icon, value, label, unit, color, change }) => {
  const colorClasses = {
    blue: 'stat-icon blue',
    green: 'stat-icon green',
    orange: 'stat-icon orange',
    red: 'stat-icon red',
    purple: 'stat-icon purple'
  };

  return (
    <div className="stat-card">
      <div className={colorClasses[color] || colorClasses.blue}>
        <Icon size={24} />
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {unit && <div className="stat-change positive">{unit}</div>}
    </div>
  );
};

const Home = () => {
  const { realtimeStats, user, healthData } = useHealth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    if (hour < 21) return 'Good evening';
    return 'Good night';
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px', 
            padding: '12px 24px',
            background: 'linear-gradient(135deg, rgba(0,122,255,0.1) 0%, rgba(88,86,214,0.1) 100%)',
            borderRadius: '50px',
            border: '1px solid rgba(0,122,255,0.2)',
            fontSize: '1rem',
            fontWeight: 500,
            color: 'var(--text-primary)',
            boxShadow: '0 4px 20px rgba(0,122,255,0.1)'
          }}>
            <Clock size={18} style={{ color: '#007AFF' }} />
            <span style={{
              fontFamily: 'SF Mono, Monaco, monospace',
              letterSpacing: '0.1em',
              background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              {formatTime(currentTime)}
            </span>
          </div>
        </div>
        <h1 className="page-title" style={{ 
          fontSize: '2.5rem',
          fontWeight: 300,
          letterSpacing: '-0.02em',
          marginBottom: '12px',
          textAlign: 'center'
        }}>
          {user?.name ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span style={{
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontWeight: 200,
                fontSize: '0.6em',
                letterSpacing: '0.15em',
                textTransform: 'uppercase'
              }}>
                {getGreeting()}
              </span>
              <span 
                className="profile-name-hover"
                style={{
                  background: 'linear-gradient(135deg, #007AFF 0%, #5856D6 50%, #AF52DE 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  fontWeight: 700,
                  textShadow: '0 2px 20px rgba(0,122,255,0.15)',
                  cursor: 'pointer',
                  display: 'inline-block',
                  transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'scale(1.08) translateY(-4px)';
                  e.target.style.textShadow = '0 8px 30px rgba(0,122,255,0.4), 0 0 60px rgba(175,82,222,0.3)';
                  e.target.style.filter = 'brightness(1.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'scale(1) translateY(0)';
                  e.target.style.textShadow = '0 2px 20px rgba(0,122,255,0.15)';
                  e.target.style.filter = 'brightness(1)';
                }}
              >
                {user.name}
              </span>
            </span>
          ) : (
            <span style={{
              background: 'linear-gradient(135deg, #007AFF 0%, #5856D6 50%, #AF52DE 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontWeight: 700
            }}>
              Welcome to Health Horizon
            </span>
          )}
        </h1>
        <p className="page-subtitle" style={{ textAlign: 'center' }}>
          Your personal health companion with real-time tracking
        </p>
        <div style={{
          width: '80px',
          height: '4px',
          background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
          margin: '20px auto 0',
          borderRadius: '2px'
        }} />
      </div>

      {/* Real-time Stats Grid */}
      <div className="grid grid-3" style={{ marginBottom: '32px' }}>
        <StatCard 
          icon={Heart} 
          value={Math.round(realtimeStats.heartRate)} 
          label="Heart Rate" 
          unit="BPM"
          color="red"
        />
        <StatCard 
          icon={Footprints} 
          value={realtimeStats.steps.toLocaleString()} 
          label="Steps Today" 
          unit="steps"
          color="blue"
        />
        <StatCard 
          icon={Flame} 
          value={realtimeStats.calories} 
          label="Calories Burned" 
          unit="kcal"
          color="orange"
        />
        <StatCard 
          icon={Droplets} 
          value={realtimeStats.water.toFixed(1)} 
          label="Water Intake" 
          unit="L"
          color="blue"
        />
        <StatCard 
          icon={Moon} 
          value={realtimeStats.sleep} 
          label="Sleep Last Night" 
          unit="hours"
          color="purple"
        />
        <StatCard 
          icon={Timer} 
          value={realtimeStats.activeMinutes} 
          label="Active Minutes" 
          unit="min"
          color="green"
        />
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: '32px' }}>
        <h2 className="section-title">
          <Activity size={20} />
          Quick Actions
        </h2>
        <div className="grid grid-4">
          <Link to="/food-analyzer" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-icon blue" style={{ marginBottom: '12px' }}>
              <Flame size={24} />
            </div>
            <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Analyze Food</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Check nutrition</p>
          </Link>
          <Link to="/meal-planner" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-icon green" style={{ marginBottom: '12px' }}>
              <TrendingUp size={24} />
            </div>
            <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Meal Plan</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Weekly plans</p>
          </Link>
          <Link to="/analytics" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-icon purple" style={{ marginBottom: '12px' }}>
              <Activity size={24} />
            </div>
            <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Health Check</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Assessment</p>
          </Link>
          <Link to="/fitness-progress" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="stat-icon orange" style={{ marginBottom: '12px' }}>
              <TrendingUp size={24} />
            </div>
            <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>Progress</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Track goals</p>
          </Link>
        </div>
      </div>

      {/* Health Summary */}
      {healthData && (
        <div className="card card-gradient" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '4px' }}>Health Summary</h2>
              <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Based on your latest assessment</p>
            </div>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              borderRadius: '50%', 
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              fontWeight: 700
            }}>
              {healthData.healthScore}
            </div>
          </div>
          <div className="grid grid-3">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{healthData.bmi}</div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>BMI ({healthData.bmiCategory})</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{healthData.tdee}</div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Daily Calories</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{healthData.bmr}</div>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>BMR</div>
            </div>
          </div>
        </div>
      )}

      {/* Water Tracker */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            <Droplets size={20} color="var(--primary-light)" />
            Water Tracker
          </h2>
          <span style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary-light)' }}>
            {realtimeStats.water.toFixed(1)} / 3.0 L
          </span>
        </div>
        <div style={{ 
          height: '12px', 
          background: 'var(--bg-tertiary)', 
          borderRadius: '6px',
          overflow: 'hidden',
          marginBottom: '16px'
        }}>
          <div style={{ 
            width: `${Math.min(100, (realtimeStats.water / 3) * 100)}%`, 
            height: '100%', 
            background: 'linear-gradient(90deg, #007AFF, #5AC8FA)',
            borderRadius: '6px',
            transition: 'width 0.3s ease'
          }} />
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            className="btn btn-primary btn-sm"
            onClick={() => {}}
          >
            + 250ml
          </button>
          <button 
            className="btn btn-primary btn-sm"
            onClick={() => {}}
          >
            + 500ml
          </button>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => {}}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Daily Tip */}
      <div className="card" style={{ borderLeft: '4px solid var(--success)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--success)' }}>
          Daily Health Tip
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Drinking water before meals can help you feel fuller and support weight management. 
          Aim for a glass 30 minutes before eating.
        </p>
      </div>
    </div>
  );
};

export default Home;
