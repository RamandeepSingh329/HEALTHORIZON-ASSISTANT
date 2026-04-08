import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Activity, AlertCircle, CheckCircle, ChevronRight, Info, Brain, Server, Sparkles, Zap, Cpu } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const HealthAnalytics = () => {
  const { performHealthAssessment, healthData, isLoading, apiStatus, useAI } = useHealth();
  const [showModelInfo, setShowModelInfo] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male',
    weight: '',
    height: '',
    activity: 'moderate'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await performHealthAssessment({
      ...formData,
      age: parseInt(formData.age),
      weight: parseFloat(formData.weight),
      height: parseFloat(formData.height)
    });
  };

  const getModelIcon = (modelName) => {
    if (modelName.includes('claude')) return <Zap size={14} color="#FF6B6B" />;
    if (modelName.includes('gpt')) return <Sparkles size={14} color="#4ECDC4" />;
    if (modelName.includes('gemini')) return <Cpu size={14} color="#45B7D1" />;
    return <Server size={14} color="#96CEB4" />;
  };

  const getModelShortName = (modelName) => {
    if (modelName.includes('claude')) return 'Claude';
    if (modelName.includes('gpt')) return 'GPT';
    if (modelName.includes('gemini')) return 'Gemini';
    if (modelName.includes('llama')) return 'Llama';
    return modelName.split('/').pop();
  };

  // Chart data
  const healthScoreData = {
    labels: ['Score', 'Remaining'],
    datasets: [{
      data: healthData ? [healthData.healthScore, 100 - healthData.healthScore] : [75, 25],
      backgroundColor: ['#34C759', '#2C2C2E'],
      borderWidth: 0,
      cutout: '75%'
    }]
  };

  const calorieData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Calories Intake',
      data: [2100, 1950, 2200, 1850, 2300, 2000, 2150],
      backgroundColor: '#007AFF',
      borderRadius: 8
    }, {
      label: 'Calories Burned',
      data: [2400, 2200, 2500, 2100, 2600, 2300, 2400],
      backgroundColor: '#FF3B30',
      borderRadius: 8
    }]
  };

  const weightTrendData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Weight (kg)',
      data: [72.5, 72.1, 71.8, 71.4],
      borderColor: '#AF52DE',
      backgroundColor: 'rgba(175, 82, 222, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 6,
      pointBackgroundColor: '#AF52DE'
    }]
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="page-title" style={{
          fontSize: '2.25rem',
          fontWeight: 300,
          letterSpacing: '-0.02em',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #007AFF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Health Analytics
        </h1>
        <p className="page-subtitle" style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          letterSpacing: '0.02em',
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          Comprehensive health assessment and insights
        </p>
        <div style={{
          width: '60px',
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
          margin: '20px auto 0',
          borderRadius: '2px'
        }} />
      </div>

      {!healthData ? (
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px', textAlign: 'center' }}>
            Get Your Health Assessment
          </h2>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '24px' }}>
            Fill in your details to receive personalized health insights
          </p>
          
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input
                type="text"
                name="name"
                className="input"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="grid grid-3">
              <div className="input-group">
                <label className="input-label">Age</label>
                <input
                  type="number"
                  name="age"
                  className="input"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="Years"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Weight (kg)</label>
                <input
                  type="number"
                  name="weight"
                  className="input"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="kg"
                  step="0.1"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Height (cm)</label>
                <input
                  type="number"
                  name="height"
                  className="input"
                  value={formData.height}
                  onChange={handleChange}
                  placeholder="cm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-2">
              <div className="input-group">
                <label className="input-label">Gender</label>
                <select
                  name="gender"
                  className="input select"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Activity Level</label>
                <select
                  name="activity"
                  className="input select"
                  value={formData.activity}
                  onChange={handleChange}
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Lightly Active</option>
                  <option value="moderate">Moderately Active</option>
                  <option value="active">Active</option>
                  <option value="very_active">Very Active</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={isLoading}>
              {isLoading ? 'Analyzing...' : 'Get Health Analysis'}
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Health Score Overview */}
          <div className="grid grid-3" style={{ marginBottom: '32px' }}>
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div className="stat-icon green">
                  <Activity size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Health Score</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{healthData.healthScore}/100</div>
                </div>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${healthData.healthScore}%`, height: '100%', background: 'var(--success)', borderRadius: '4px' }} />
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div className="stat-icon blue">
                  <Info size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>BMI</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{healthData.bmi}</div>
                </div>
              </div>
              <div style={{ 
                display: 'inline-block',
                padding: '4px 12px',
                background: healthData.bmiCategory === 'Normal' ? 'rgba(52, 199, 89, 0.2)' : 'rgba(255, 149, 0, 0.2)',
                color: healthData.bmiCategory === 'Normal' ? 'var(--success)' : 'var(--warning)',
                borderRadius: '12px',
                fontSize: '0.875rem',
                fontWeight: 600
              }}>
                {healthData.bmiCategory}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div className="stat-icon orange">
                  <Activity size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Daily Calories</div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{healthData.tdee}</div>
                </div>
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                kcal needed per day
              </div>
            </div>
          </div>

          {/* AI Model Attribution */}
          {useAI && apiStatus.modelResults && apiStatus.modelResults.length > 0 && (
            <div className="card" style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Brain size={20} color="var(--primary-light)" />
                  AI Health Assessment
                </h3>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowModelInfo(!showModelInfo)}
                >
                  <Server size={16} />
                  {showModelInfo ? 'Hide' : 'Show'} Models
                </button>
              </div>
              
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                This assessment was generated using {apiStatus.modelResults.length} AI models for consensus-based analysis.
              </p>

              {showModelInfo && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {apiStatus.modelResults.map((modelResult, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        background: index === 0 ? 'rgba(0, 122, 255, 0.1)' : 'var(--bg-tertiary)',
                        borderRadius: '8px',
                        border: index === 0 ? '1px solid var(--primary)' : 'none'
                      }}
                    >
                      {getModelIcon(modelResult.model)}
                      <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                        {getModelShortName(modelResult.model)}
                      </span>
                      {index === 0 && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>Primary</span>
                      )}
                      <span style={{ 
                        fontSize: '0.75rem', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        background: modelResult.result?.confidence === 'high' ? 'rgba(52, 199, 89, 0.2)' : 
                                   modelResult.result?.confidence === 'medium' ? 'rgba(255, 149, 0, 0.2)' : 'rgba(255, 59, 48, 0.2)',
                        color: modelResult.result?.confidence === 'high' ? 'var(--success)' : 
                               modelResult.result?.confidence === 'medium' ? 'var(--warning)' : 'var(--danger)'
                      }}>
                        {modelResult.result?.confidence || 'low'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Charts */}
          <div className="grid grid-2" style={{ marginBottom: '32px' }}>
            <div className="chart-container">
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Health Score</h3>
              <div style={{ height: '200px', display: 'flex', justifyContent: 'center' }}>
                <Doughnut data={healthScoreData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
              </div>
            </div>
            <div className="chart-container">
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Weekly Calorie Balance</h3>
              <div style={{ height: '200px' }}>
                <Bar data={calorieData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'var(--glass-border)' } } } }} />
              </div>
            </div>
          </div>

          {/* Weight Trend */}
          <div className="card" style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Weight Trend</h3>
            <div style={{ height: '250px' }}>
              <Line data={weightTrendData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'var(--glass-border)' } } } }} />
            </div>
          </div>

          {/* Recommendations */}
          <div className="card" style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={20} color="var(--success)" />
              Recommendations
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {healthData.recommendations.map((rec, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <CheckCircle size={14} color="white" />
                  </div>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Health Risks */}
          {healthData.risks && healthData.risks.length > 0 && (
            <div className="card" style={{ border: '1px solid var(--danger)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)' }}>
                <AlertCircle size={20} />
                Health Risks to Monitor
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {healthData.risks.map((risk, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(255, 59, 48, 0.1)', borderRadius: '8px' }}>
                    <AlertCircle size={18} color="var(--danger)" />
                    <span>{risk}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <button 
              className="btn btn-secondary" 
              onClick={() => {}}
            >
              Recalculate
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default HealthAnalytics;
