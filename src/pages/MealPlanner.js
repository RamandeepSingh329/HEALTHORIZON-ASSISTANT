import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Calendar, ChevronDown, ChevronUp, Sparkles, CheckCircle, Clock, Flame, Info, Download, RefreshCw, Brain, Server, ChevronRight } from 'lucide-react';

const MealPlanner = () => {
  const { generateMealPlan, mealPlan, isLoading, user, healthData, apiStatus, useAI } = useHealth();
  const [targetCalories, setTargetCalories] = useState(healthData?.tdee || 2000);
  const [expandedDay, setExpandedDay] = useState(null);
  const [generated, setGenerated] = useState(false);
  const [showModelInfo, setShowModelInfo] = useState(false);
  const [mealType, setMealType] = useState('mixed'); // 'veg', 'non-veg', 'mixed'
  const [dietaryPreferences, setDietaryPreferences] = useState({
    type: 'balanced',
    restrictions: []
  });

  const handleGenerate = async () => {
    await generateMealPlan(user, targetCalories, { dietaryPreferences, mealType });
    setGenerated(true);
    setExpandedDay(0);
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const mealIcons = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    snacks: '🥜'
  };

  const getModelIcon = (modelName) => {
    if (modelName.includes('claude')) return '🔴';
    if (modelName.includes('gpt')) return '🔵';
    if (modelName.includes('gemini')) return '🟢';
    return '⚪';
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="page-title" style={{
          fontSize: '2.25rem',
          fontWeight: 300,
          letterSpacing: '-0.02em',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #FF3B30 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Meal Planner
        </h1>
        <p className="page-subtitle" style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          letterSpacing: '0.02em',
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          AI-generated personalized meal plans using multi-model consensus
        </p>
        <div style={{
          width: '60px',
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--danger), transparent)',
          margin: '20px auto 0',
          borderRadius: '2px'
        }} />
      </div>

      {/* Meal Type Selector */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Choose Your Meal Type</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            className={`btn ${mealType === 'veg' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMealType('veg')}
            style={{ flex: '1 1 120px', minWidth: '100px' }}
          >
            <span style={{ fontSize: '1.25rem', marginRight: '8px' }}>🥗</span>
            Vegetarian
          </button>
          <button
            className={`btn ${mealType === 'non-veg' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMealType('non-veg')}
            style={{ flex: '1 1 120px', minWidth: '100px' }}
          >
            <span style={{ fontSize: '1.25rem', marginRight: '8px' }}>🍗</span>
            Non-Vegetarian
          </button>
          <button
            className={`btn ${mealType === 'mixed' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMealType('mixed')}
            style={{ flex: '1 1 120px', minWidth: '100px' }}
          >
            <span style={{ fontSize: '1.25rem', marginRight: '8px' }}>🍽️</span>
            Mixed (Veg + Non-Veg)
          </button>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '12px' }}>
          {mealType === 'veg' && 'All meals will be 100% vegetarian with plant-based proteins'}
          {mealType === 'non-veg' && 'Meals will include chicken, fish, eggs, and other non-veg options'}
          {mealType === 'mixed' && 'Balanced mix of vegetarian and non-vegetarian meals throughout the week'}
        </p>
      </div>

      {/* AI Status Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: useAI ? 'var(--gradient-success)' : 'var(--bg-tertiary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Brain size={24} color={useAI ? 'white' : 'var(--text-secondary)'} />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '4px' }}>
                AI Meal Planning
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {useAI 
                  ? `Using 3 AI models for optimal meal planning` 
                  : 'Enable AI in Food Analyzer for AI-generated plans'}
              </p>
            </div>
          </div>
          
          {useAI && apiStatus.modelResults && apiStatus.modelResults.length > 0 && (
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => setShowModelInfo(!showModelInfo)}
            >
              <Server size={16} />
              {showModelInfo ? 'Hide' : 'Show'} Models
            </button>
          )}
        </div>

        {/* Model Results */}
        {showModelInfo && useAI && apiStatus.modelResults && (
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--glass-border)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {apiStatus.modelResults.map((modelResult, index) => (
                <div
                  key={index}
                  style={{
                    padding: '8px 12px',
                    background: index === 0 ? 'rgba(0, 122, 255, 0.1)' : 'var(--bg-tertiary)',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    border: index === 0 ? '1px solid var(--primary)' : 'none'
                  }}
                >
                  <span>{getModelIcon(modelResult.model)}</span>
                  <span>{modelResult.model.split('/').pop()}</span>
                  {index === 0 && <span style={{ color: 'var(--primary)' }}>(primary)</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Configuration Card */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div className="grid grid-2" style={{ alignItems: 'end' }}>
          <div>
            <label className="input-label">Daily Calorie Target</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <input
                type="number"
                className="input"
                value={targetCalories}
                onChange={(e) => setTargetCalories(parseInt(e.target.value) || 0)}
                style={{ maxWidth: '150px' }}
              />
              <span style={{ color: 'var(--text-secondary)' }}>kcal</span>
            </div>
            {healthData && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Your TDEE: {healthData.tdee} kcal
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary">
              <Download size={18} />
              Export
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={isLoading}
            >
              {isLoading ? (
                <RefreshCw size={18} className="spinner" />
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate Plan
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {generated && mealPlan ? (
        <>
          {/* Summary Card */}
          <div className="card card-gradient" style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '4px' }}>Weekly Nutrition Summary</h2>
                <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Average daily targets</p>
              </div>
              <div style={{ 
                padding: '12px 20px', 
                background: 'rgba(255,255,255,0.2)', 
                borderRadius: '16px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{mealPlan.summary.avgCalories}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>kcal/day</div>
              </div>
            </div>
            <div className="grid grid-3">
              <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{mealPlan.summary.avgProtein}g</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Protein</div>
              </div>
              <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{mealPlan.summary.avgCarbs}g</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Carbs</div>
              </div>
              <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{mealPlan.summary.avgFat}g</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Fat</div>
              </div>
            </div>
          </div>

          {/* Weekly Plan */}
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={20} />
            Weekly Meal Plan
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {mealPlan.days.map((dayPlan, index) => (
              <div key={index} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <button
                  onClick={() => setExpandedDay(expandedDay === index ? null : index)}
                  style={{
                    width: '100%',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: 600
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '12px', 
                      background: 'var(--gradient-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.875rem'
                    }}>
                      {days[index].slice(0, 2)}
                    </span>
                    {dayPlan.day}
                  </span>
                  {expandedDay === index ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                
                {expandedDay === index && (
                  <div style={{ padding: '0 24px 24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {Object.entries(dayPlan.meals).map(([mealType, meal]) => (
                        <div 
                          key={mealType} 
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px',
                            padding: '16px',
                            background: 'var(--bg-tertiary)',
                            borderRadius: '12px'
                          }}
                        >
                          <span style={{ fontSize: '1.5rem' }}>{mealIcons[mealType]}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize', marginBottom: '2px' }}>
                              {mealType}
                            </div>
                            <div style={{ fontWeight: 500 }}>
                              {Array.isArray(meal) 
                                ? meal.map(m => typeof m === 'object' ? m.name : m).join(', ')
                                : typeof meal === 'object' 
                                  ? meal.name 
                                  : meal}
                            </div>
                            {typeof meal === 'object' && !Array.isArray(meal) && meal.calories && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                {meal.calories} kcal · {meal.protein}g protein
                              </div>
                            )}
                          </div>
                          <CheckCircle size={20} color="var(--success)" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '64px 24px' }}>
          <Sparkles size={80} color="var(--text-tertiary)" style={{ marginBottom: '24px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '12px' }}>
            Generate Your AI Meal Plan
          </h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto 24px' }}>
            Our AI will create a personalized 7-day meal plan based on your calorie target and nutritional needs
          </p>
          <button 
            className="btn btn-primary btn-lg"
            onClick={handleGenerate}
            disabled={isLoading}
          >
            {isLoading ? 'Generating...' : 'Generate Now'}
          </button>
        </div>
      )}
    </div>
  );
};

export default MealPlanner;
