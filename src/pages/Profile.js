import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { User, Scale, Ruler, Calendar, Target, ChevronRight, CheckCircle, Brain, Server, Zap, Cpu, Sparkles, Utensils, Activity, TrendingUp, CalendarDays } from 'lucide-react';

const Profile = () => {
  const { user, setUser, performHealthAssessment, healthData, userModels, setUserModels } = useHealth();
  
  // Available AI models
  const availableModels = [
    { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', icon: <Zap size={16} />, color: '#FF6B6B' },
    { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', icon: <Sparkles size={16} />, color: '#4ECDC4' },
    { id: 'openai/gpt-4o', name: 'GPT-4o', icon: <Sparkles size={16} />, color: '#4ECDC4' },
    { id: 'google/gemini-2.0-flash-001', name: 'Gemini 2.0 Flash', icon: <Cpu size={16} />, color: '#45B7D1' },
    { id: 'google/gemini-1.5-flash', name: 'Gemini 1.5 Flash', icon: <Cpu size={16} />, color: '#45B7D1' },
    { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B', icon: <Brain size={16} />, color: '#96CEB4' },
    { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku', icon: <Zap size={16} />, color: '#FF6B6B' }
  ];

  // Page configurations
  const pageConfigs = [
    { key: 'foodAnalysis', label: 'Food Analyzer', icon: <Utensils size={18} />, description: 'Analyze food nutrition' },
    { key: 'mealPlanning', label: 'Meal Planner', icon: <CalendarDays size={18} />, description: 'Generate meal plans' },
    { key: 'fitnessAnalysis', label: 'Fitness Progress', icon: <TrendingUp size={18} />, description: 'Track fitness journey' },
    { key: 'healthAssessment', label: 'Health Analytics', icon: <Activity size={18} />, description: 'Health assessments' }
  ];

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male',
    weight: '',
    height: '',
    activity: 'moderate',
    goal: 'maintain'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingModels, setIsEditingModels] = useState(false);
  const [localModels, setLocalModels] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        age: user.age || '',
        gender: user.gender || 'male',
        weight: user.weight || '',
        height: user.height || '',
        activity: user.activity || 'moderate',
        goal: user.goal || 'maintain'
      });
    }
    // Load user model preferences
    if (userModels) {
      setLocalModels(userModels);
    }
  }, [user, userModels]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleModelChange = (pageKey, modelId) => {
    setLocalModels(prev => ({
      ...prev,
      [pageKey]: modelId
    }));
  };

  const handleSaveModels = () => {
    setUserModels(localModels);
    setIsEditingModels(false);
    setMessage('AI model preferences saved!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    
    try {
      await performHealthAssessment({
        ...formData,
        age: parseInt(formData.age),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height)
      });
      setUser({
        ...formData,
        age: parseInt(formData.age),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height)
      });
      setIsEditing(false);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error updating profile. Please try again.');
    }
  };

  const calculateBMI = () => {
    if (formData.weight && formData.height) {
      const heightInM = formData.height / 100;
      const bmi = (formData.weight / (heightInM * heightInM)).toFixed(1);
      let category = 'Normal';
      if (bmi < 18.5) category = 'Underweight';
      else if (bmi < 25) category = 'Normal';
      else if (bmi < 30) category = 'Overweight';
      else category = 'Obese';
      return { bmi, category };
    }
    return null;
  };

  const bmi = calculateBMI();

  return (
    <div className="page-container">
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          marginBottom: '20px',
          boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)'
        }}>
          <User size={32} color="white" />
        </div>
        <h1 className="page-title" style={{
          fontSize: '2.5rem',
          fontWeight: 200,
          letterSpacing: '-0.02em',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Profile
        </h1>
        <p className="page-subtitle" style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          letterSpacing: '0.03em',
          maxWidth: '400px',
          margin: '0 auto',
          fontWeight: 400
        }}>
          Manage your personal information and health goals
        </p>
        <div style={{
          width: '80px',
          height: '4px',
          background: 'linear-gradient(90deg, transparent, #667eea, #764ba2, transparent)',
          margin: '24px auto 0',
          borderRadius: '2px'
        }} />
      </div>

      {message && (
        <div style={{ 
          padding: '16px', 
          background: message.includes('success') ? 'rgba(52, 199, 89, 0.2)' : 'rgba(255, 59, 48, 0.2)',
          borderRadius: '12px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: message.includes('success') ? 'var(--success)' : 'var(--danger)'
        }}>
          <CheckCircle size={20} />
          {message}
        </div>
      )}

      <div className="grid grid-2">
        {/* Profile Form */}
        <div className="card" style={{ borderTop: '4px solid transparent', borderImage: 'linear-gradient(90deg, #667eea, #764ba2) 1', borderImageSlice: '0 0 4 0' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <User size={20} color="#667eea" />
              Personal Information
            </h2>
            <div style={{
              width: '40px',
              height: '2px',
              background: 'linear-gradient(90deg, transparent, #667eea, transparent)',
              margin: '12px auto 0',
              borderRadius: '1px'
            }} />
          </div>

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
                disabled={!isEditing && user}
              />
            </div>

            <div className="grid grid-2">
              <div className="input-group">
                <label className="input-label">Age</label>
                <input
                  type="number"
                  name="age"
                  className="input"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="Years"
                  disabled={!isEditing && user}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Gender</label>
                <select
                  name="gender"
                  className="input select"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={!isEditing && user}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div className="grid grid-2">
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
                  disabled={!isEditing && user}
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
                  disabled={!isEditing && user}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Activity Level</label>
              <select
                name="activity"
                className="input select"
                value={formData.activity}
                onChange={handleChange}
                disabled={!isEditing && user}
              >
                <option value="sedentary">Sedentary (little to no exercise)</option>
                <option value="light">Lightly Active (1-3 days/week)</option>
                <option value="moderate">Moderately Active (3-5 days/week)</option>
                <option value="active">Active (6-7 days/week)</option>
                <option value="very_active">Very Active (intense daily)</option>
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Goal</label>
              <select
                name="goal"
                className="input select"
                value={formData.goal}
                onChange={handleChange}
                disabled={!isEditing && user}
              >
                <option value="lose">Lose Weight</option>
                <option value="maintain">Maintain Weight</option>
                <option value="gain">Gain Muscle</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              {(!user || isEditing) && (
                <button type="submit" className="btn btn-primary btn-lg" style={{ minWidth: '200px' }}>
                  {user ? 'Save Changes' : 'Create Profile'}
                </button>
              )}
              {!isEditing && user && (
                <button type="button" className="btn btn-secondary btn-lg" style={{ minWidth: '150px' }} onClick={() => setIsEditing(true)}>
                  Edit Profile
                </button>
              )}
            </div>
          </form>
        </div>

        {/* BMI & Health Stats */}
        <div>
          {bmi && (
            <div className="card" style={{ marginBottom: '24px', borderTop: '4px solid transparent', borderImage: 'linear-gradient(90deg, #34C759, #30D158) 1', borderImageSlice: '0 0 4 0' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Scale size={20} color="#34C759" />
                  BMI Calculator
                </h2>
                <div style={{
                  width: '40px',
                  height: '2px',
                  background: 'linear-gradient(90deg, transparent, #34C759, transparent)',
                  margin: '12px auto 0',
                  borderRadius: '1px'
                }} />
              </div>
              <div style={{ textAlign: 'center', padding: '24px' }}>
                <div style={{ 
                  fontSize: '3rem', 
                  fontWeight: 700, 
                  background: 'var(--gradient-primary)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  {bmi.bmi}
                </div>
                <div style={{ 
                  display: 'inline-block',
                  padding: '8px 16px',
                  background: bmi.category === 'Normal' ? 'rgba(52, 199, 89, 0.2)' : 'rgba(255, 149, 0, 0.2)',
                  color: bmi.category === 'Normal' ? 'var(--success)' : 'var(--warning)',
                  borderRadius: '20px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  marginTop: '12px'
                }}>
                  {bmi.category}
                </div>
              </div>
              <div className="divider" />
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                Healthy BMI range: 18.5 - 24.9
              </div>
            </div>
          )}

          {healthData && (
            <div className="card" style={{ borderTop: '4px solid transparent', borderImage: 'linear-gradient(90deg, #007AFF, #5856D6) 1', borderImageSlice: '0 0 4 0' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Target size={20} color="#007AFF" />
                  Your Stats
                </h2>
                <div style={{
                  width: '40px',
                  height: '2px',
                  background: 'linear-gradient(90deg, transparent, #007AFF, transparent)',
                  margin: '12px auto 0',
                  borderRadius: '1px'
                }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Daily Calories (TDEE)</span>
                  <span style={{ fontWeight: 600 }}>{healthData.tdee} kcal</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Basal Metabolic Rate</span>
                  <span style={{ fontWeight: 600 }}>{healthData.bmr} kcal</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Health Score</span>
                  <span style={{ 
                    fontWeight: 600,
                    color: healthData.healthScore > 80 ? 'var(--success)' : healthData.healthScore > 60 ? 'var(--warning)' : 'var(--danger)'
                  }}>
                    {healthData.healthScore}/100
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* AI Model Selection */}
          <div className="card" style={{ marginTop: '24px', borderTop: '4px solid transparent', borderImage: 'linear-gradient(90deg, #FF6B6B, #4ECDC4, #45B7D1) 1', borderImageSlice: '0 0 4 0' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Brain size={20} color="#FF6B6B" />
                AI Model Selection
              </h2>
              <div style={{
                width: '40px',
                height: '2px',
                background: 'linear-gradient(90deg, transparent, #FF6B6B, transparent)',
                margin: '12px auto 0',
                borderRadius: '1px'
              }} />
            </div>
            {!isEditingModels && (
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setIsEditingModels(true)}>
                  Edit Models
                </button>
              </div>
            )}

            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Choose your preferred AI model for each feature. Models will be used for analysis.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {pageConfigs.map((page) => (
                <div key={page.key} style={{ padding: '16px', background: 'var(--bg-tertiary)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    {page.icon}
                    <span style={{ fontWeight: 600 }}>{page.label}</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    {page.description}
                  </p>
                  
                  {isEditingModels ? (
                    <select
                      className="input select"
                      value={localModels[page.key] || availableModels[0].id}
                      onChange={(e) => handleModelChange(page.key, e.target.value)}
                      style={{ width: '100%' }}
                    >
                      {availableModels.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {(() => {
                        const selectedModel = availableModels.find(m => m.id === (userModels?.[page.key] || availableModels[0].id));
                        return (
                          <>
                            <span style={{ color: selectedModel?.color }}>{selectedModel?.icon}</span>
                            <span style={{ fontSize: '0.875rem' }}>{selectedModel?.name || 'Default'}</span>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {isEditingModels && (
              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button className="btn btn-primary" onClick={handleSaveModels} style={{ flex: 1 }}>
                  Save Model Preferences
                </button>
                <button className="btn btn-secondary" onClick={() => setIsEditingModels(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>

          {!user && (
            <div className="card" style={{ marginTop: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>
                Why create a profile?
              </h3>
              <ul style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', paddingLeft: '20px' }}>
                <li>Personalized meal plans</li>
                <li>Accurate calorie calculations</li>
                <li>Progress tracking</li>
                <li>AI-powered recommendations</li>
                <li>Custom AI model selection</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
