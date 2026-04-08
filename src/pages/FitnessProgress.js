import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Activity, TrendingUp, Plus, Calendar, Target, Award, ChevronRight, Scale, Body, Brain, Server, Zap, Sparkles } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const FitnessProgress = () => {
  const { progressHistory, logProgress, loadProgressHistory, isLoading, analyzeFitnessProgressAI, apiStatus, useAI } = useHealth();
  const [showForm, setShowForm] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [showAiAnalysis, setShowAiAnalysis] = useState(false);
  const [formData, setFormData] = useState({
    weight: '',
    bodyFat: '',
    steps: '',
    calories: '',
    notes: ''
  });

  useEffect(() => {
    loadProgressHistory();
  }, [loadProgressHistory]);

  // Load AI analysis when history changes and AI is enabled
  useEffect(() => {
    const loadAiAnalysis = async () => {
      if (useAI && progressHistory.length > 0 && !aiAnalysis) {
        try {
          const analysis = await analyzeFitnessProgressAI();
          setAiAnalysis(analysis);
        } catch (err) {
          console.error('Failed to load AI analysis:', err);
        }
      }
    };
    loadAiAnalysis();
  }, [useAI, progressHistory, analyzeFitnessProgressAI, aiAnalysis]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await logProgress({
      ...formData,
      weight: parseFloat(formData.weight),
      bodyFat: parseFloat(formData.bodyFat),
      steps: parseInt(formData.steps),
      calories: parseInt(formData.calories),
      date: new Date().toISOString().split('T')[0]
    });
    setFormData({ weight: '', bodyFat: '', steps: '', calories: '', notes: '' });
    setShowForm(false);
    // Refresh AI analysis after new entry
    if (useAI) {
      const analysis = await analyzeFitnessProgressAI();
      setAiAnalysis(analysis);
    }
  };

  const handleAiAnalysis = async () => {
    if (!useAI) {
      alert('Please enable AI in the Food Analyzer page first');
      return;
    }
    setShowAiAnalysis(true);
    if (!aiAnalysis) {
      const analysis = await analyzeFitnessProgressAI();
      setAiAnalysis(analysis);
    }
  };

  // Chart data
  const weightData = {
    labels: progressHistory.slice(-7).map(p => p.date.slice(5)),
    datasets: [{
      label: 'Weight (kg)',
      data: progressHistory.slice(-7).map(p => p.weight),
      borderColor: '#007AFF',
      backgroundColor: 'rgba(0, 122, 255, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointBackgroundColor: '#007AFF'
    }]
  };

  const activityData = {
    labels: progressHistory.slice(-7).map(p => p.date.slice(5)),
    datasets: [{
      label: 'Steps',
      data: progressHistory.slice(-7).map(p => p.steps),
      backgroundColor: '#34C759',
      borderRadius: 8
    }, {
      label: 'Calories Burned',
      data: progressHistory.slice(-7).map(p => p.calories),
      backgroundColor: '#FF9500',
      borderRadius: 8
    }]
  };

  const latestEntry = progressHistory[0];
  const previousEntry = progressHistory[1];
  
  const weightChange = latestEntry && previousEntry ? 
    (latestEntry.weight - previousEntry.weight).toFixed(1) : '0';
  const isWeightLoss = parseFloat(weightChange) < 0;

  return (
    <div className="page-container">
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="page-title" style={{
          fontSize: '2.25rem',
          fontWeight: 300,
          letterSpacing: '-0.02em',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #AF52DE 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Fitness Progress
        </h1>
        <p className="page-subtitle" style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          letterSpacing: '0.02em',
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          Track your journey and celebrate milestones
        </p>
        <div style={{
          width: '60px',
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--purple), transparent)',
          margin: '20px auto 0',
          borderRadius: '2px'
        }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          Log Progress
        </button>
      </div>

      {/* Progress Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '20px' }}>
            Log Today's Progress
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-4">
              <div className="input-group">
                <label className="input-label">Weight (kg)</label>
                <input
                  type="number"
                  name="weight"
                  className="input"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="70.5"
                  step="0.1"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Body Fat (%)</label>
                <input
                  type="number"
                  name="bodyFat"
                  className="input"
                  value={formData.bodyFat}
                  onChange={handleChange}
                  placeholder="18.5"
                  step="0.1"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Steps</label>
                <input
                  type="number"
                  name="steps"
                  className="input"
                  value={formData.steps}
                  onChange={handleChange}
                  placeholder="10000"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Calories Burned</label>
                <input
                  type="number"
                  name="calories"
                  className="input"
                  value={formData.calories}
                  onChange={handleChange}
                  placeholder="500"
                  required
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Notes</label>
              <input
                type="text"
                name="notes"
                className="input"
                value={formData.notes}
                onChange={handleChange}
                placeholder="How are you feeling today?"
              />
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Progress'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Overview */}
      {latestEntry && (
        <div className="grid grid-4" style={{ marginBottom: '32px' }}>
          <div className="stat-card">
            <div className="stat-icon blue">
              <Scale size={24} />
            </div>
            <div className="stat-value">{latestEntry.weight}</div>
            <div className="stat-label">Current Weight (kg)</div>
            <div className={`stat-change ${isWeightLoss ? 'positive' : 'negative'}`}>
              {isWeightLoss ? '↓' : '↑'} {Math.abs(weightChange)} kg from yesterday
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">
              <Activity size={24} />
            </div>
            <div className="stat-value">{latestEntry.bodyFat}%</div>
            <div className="stat-label">Body Fat</div>
            <div className="stat-change positive">Healthy range</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <TrendingUp size={24} />
            </div>
            <div className="stat-value">{latestEntry.steps.toLocaleString()}</div>
            <div className="stat-label">Steps Today</div>
            <div className="stat-change positive">Great activity!</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">
              <Target size={24} />
            </div>
            <div className="stat-value">{latestEntry.calories}</div>
            <div className="stat-label">Calories Burned</div>
            <div className="stat-change positive">Keep it up!</div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-2" style={{ marginBottom: '32px' }}>
        <div className="chart-container">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Scale size={18} />
            Weight Trend (Last 7 Days)
          </h3>
          <div style={{ height: '250px' }}>
            <Line 
              data={weightData} 
              options={{ 
                maintainAspectRatio: false, 
                plugins: { legend: { display: false } },
                scales: { 
                  x: { grid: { display: false }, ticks: { color: 'var(--text-secondary)' } },
                  y: { grid: { color: 'var(--glass-border)' }, ticks: { color: 'var(--text-secondary)' } }
                }
              }} 
            />
          </div>
        </div>
        <div className="chart-container">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} />
            Activity Summary
          </h3>
          <div style={{ height: '250px' }}>
            <Bar 
              data={activityData} 
              options={{ 
                maintainAspectRatio: false, 
                plugins: { legend: { position: 'bottom', labels: { color: 'var(--text-secondary)' } } },
                scales: { 
                  x: { grid: { display: false }, ticks: { color: 'var(--text-secondary)' } },
                  y: { grid: { color: 'var(--glass-border)' }, ticks: { color: 'var(--text-secondary)' } }
                }
              }} 
            />
          </div>
        </div>
      </div>

      {/* AI Analysis Section */}
      {progressHistory.length > 0 && (
        <div className="card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Brain size={20} color="var(--primary-light)" />
              AI Fitness Insights
            </h3>
            <button 
              className={`btn btn-sm ${useAI ? 'btn-primary' : 'btn-secondary'}`}
              onClick={handleAiAnalysis}
              disabled={isLoading}
            >
              <Sparkles size={16} />
              {aiAnalysis ? 'Refresh Analysis' : 'Get AI Analysis'}
            </button>
          </div>

          {showAiAnalysis && aiAnalysis ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Progress Trend */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ 
                  flex: '1 1 200px', 
                  padding: '16px', 
                  background: 'var(--bg-tertiary)', 
                  borderRadius: '12px',
                  borderLeft: '4px solid var(--primary)'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Trend</div>
                  <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{aiAnalysis.progressAnalysis?.trend || 'Stable'}</div>
                </div>
                <div style={{ 
                  flex: '1 1 200px', 
                  padding: '16px', 
                  background: 'var(--bg-tertiary)', 
                  borderRadius: '12px',
                  borderLeft: '4px solid var(--success)'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Consistency</div>
                  <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{aiAnalysis.progressAnalysis?.consistency || 'Good'}</div>
                </div>
              </div>

              {/* Recommendations */}
              {aiAnalysis.recommendations?.workoutAdjustments && (
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px', color: 'var(--text-secondary)' }}>
                    AI Recommendations
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {aiAnalysis.recommendations.workoutAdjustments.map((rec, index) => (
                      <div 
                        key={index}
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          padding: '12px',
                          background: 'var(--bg-tertiary)',
                          borderRadius: '8px'
                        }}
                      >
                        <Zap size={16} color="var(--primary-light)" />
                        <span style={{ fontSize: '0.875rem' }}>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Model Attribution */}
              {useAI && apiStatus.modelResults && apiStatus.modelResults.length > 0 && (
                <div style={{ marginTop: '8px', paddingTop: '12px', borderTop: '1px solid var(--glass-border)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Server size={12} />
                    Analysis powered by {apiStatus.modelResults.length} AI models
                  </div>
                </div>
              )}
            </div>
          ) : showAiAnalysis && !aiAnalysis ? (
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {useAI ? 'Loading AI analysis...' : 'Enable AI in Food Analyzer to get detailed insights'}
              </p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '16px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Click "Get AI Analysis" for personalized fitness insights
              </p>
            </div>
          )}
        </div>
      )}

      {/* Progress History */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={20} />
            Progress History
          </h3>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Last 30 days
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {progressHistory.slice(0, 10).map((entry, index) => (
            <div 
              key={entry.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                background: 'var(--bg-tertiary)',
                borderRadius: '12px',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: index === 0 ? 'var(--gradient-success)' : 'var(--bg-elevated)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Award size={24} color={index === 0 ? 'white' : 'var(--text-secondary)'} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '2px' }}>
                    {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  {entry.notes && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {entry.notes}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '24px', textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Weight</div>
                  <div style={{ fontWeight: 600 }}>{entry.weight} kg</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Steps</div>
                  <div style={{ fontWeight: 600 }}>{entry.steps.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Calories</div>
                  <div style={{ fontWeight: 600 }}>{entry.calories}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FitnessProgress;
