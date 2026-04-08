import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Utensils, Search, Sparkles, CheckCircle, Info, Flame, Wheat as WheatIcon, CircleDot } from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const FoodAnalyzer = () => {
  const { analyzeFood, isLoading, user } = useHealth();
  const [foodName, setFoodName] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [recentSearches, setRecentSearches] = useState(['Apple', 'Chicken Breast', 'Salmon', 'Quinoa']);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!foodName.trim()) return;

    const result = await analyzeFood(foodName, { weight: user?.weight, goal: user?.goal });
    setAnalysis(result);
    if (!recentSearches.includes(foodName)) {
      setRecentSearches(prev => [foodName, ...prev.slice(0, 4)]);
    }
  };

  const nutritionData = analysis ? {
    labels: ['Protein', 'Carbs', 'Fat'],
    datasets: [{
      data: [analysis.food.protein * 4, analysis.food.carbs * 4, analysis.food.fat * 9],
      backgroundColor: ['#007AFF', '#34C759', '#FF9500'],
      borderWidth: 0
    }]
  } : null;

  return (
    <div className="page-container">
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="page-title" style={{
          fontSize: '2.25rem',
          fontWeight: 300,
          letterSpacing: '-0.02em',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #34C759 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Food Analyzer
        </h1>
        <p className="page-subtitle" style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          letterSpacing: '0.02em',
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          AI-powered nutrition analysis with multi-model consensus
        </p>
        <div style={{
          width: '60px',
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--success), transparent)',
          margin: '20px auto 0',
          borderRadius: '2px'
        }} />
      </div>

      <div className="grid grid-2">
        {/* Search Section */}
        <div>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="var(--primary-light)" />
              AI Food Analysis
            </h2>
            
            <form onSubmit={handleAnalyze}>
              <div className="search-bar">
                <Search size={20} />
                <input
                  type="text"
                  placeholder="Enter food name (e.g., 'Grilled Chicken')"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={isLoading}>
                {isLoading ? 'Analyzing...' : 'Analyze Food'}
              </button>
            </form>

            {/* Recent Searches */}
            <div style={{ marginTop: '24px' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>Recent searches</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {recentSearches.map((food, index) => (
                  <button
                    key={index}
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setFoodName(food);
                      analyzeFood(food, { weight: user?.weight }).then(setAnalysis);
                    }}
                  >
                    {food}
                  </button>
                ))}
              </div>
            </div>
          </div>

            {/* Tips Card */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info size={18} color="var(--primary-light)" />
              How to use
            </h3>
            <ul style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', paddingLeft: '20px', lineHeight: '1.8' }}>
              <li>Enter any food name or dish</li>
              <li>Get instant nutrition breakdown from 3 AI models</li>
              <li>View health impact analysis</li>
              <li>Models rotate automatically for best results</li>
            </ul>
          </div>
        </div>

        {/* Results Section */}
        <div>
          {analysis ? (
            <>
              {/* Main Result Card */}
              <div className="card" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{analysis.food.name}</h2>
                  <div style={{ 
                    padding: '6px 12px', 
                    background: analysis.food.health_score > 85 ? 'rgba(52, 199, 89, 0.2)' : analysis.food.health_score > 60 ? 'rgba(255, 149, 0, 0.2)' : 'rgba(255, 59, 48, 0.2)',
                    color: analysis.food.health_score > 85 ? 'var(--success)' : analysis.food.health_score > 60 ? 'var(--warning)' : 'var(--danger)',
                    borderRadius: '20px',
                    fontSize: '0.875rem',
                    fontWeight: 600
                  }}>
                    Health Score: {analysis.food.health_score}
                  </div>
                </div>

                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(2, 1fr)', 
                  gap: '16px',
                  marginBottom: '20px'
                }}>
                  <div style={{ textAlign: 'center', padding: '16px', background: 'var(--bg-tertiary)', borderRadius: '12px' }}>
                    <Flame size={24} color="var(--warning)" style={{ marginBottom: '8px' }} />
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{analysis.food.calories}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Calories</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '16px', background: 'var(--bg-tertiary)', borderRadius: '12px' }}>
                    <Utensils size={24} color="var(--success)" style={{ marginBottom: '8px' }} />
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{analysis.food.protein}g</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Protein</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '16px', background: 'var(--bg-tertiary)', borderRadius: '12px' }}>
                    <WheatIcon size={24} color="var(--primary-light)" style={{ marginBottom: '8px' }} />
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{analysis.food.carbs}g</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Carbs</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '16px', background: 'var(--bg-tertiary)', borderRadius: '12px' }}>
                    <CircleDot size={24} color="var(--danger)" style={{ marginBottom: '8px' }} />
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{analysis.food.fat}g</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Fat</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                  <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Fiber</div>
                    <div style={{ fontSize: '1rem', fontWeight: 600 }}>{analysis.food.fiber}g</div>
                  </div>
                  <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Sugar</div>
                    <div style={{ fontSize: '1rem', fontWeight: 600 }}>{analysis.food.sugar}g</div>
                  </div>
                </div>
              </div>

              {/* Nutrition Chart */}
              <div className="card" style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Calorie Distribution</h3>
                <div style={{ height: '200px', display: 'flex', justifyContent: 'center' }}>
                  <Doughnut 
                    data={nutritionData} 
                    options={{ 
                      maintainAspectRatio: false, 
                      cutout: '60%',
                      plugins: { legend: { position: 'bottom', labels: { color: 'var(--text-secondary)' } } }
                    }} 
                  />
                </div>
              </div>

              {/* AI Analysis */}
              <div className="card">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} color="var(--primary-light)" />
                  AI Analysis
                </h3>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <CheckCircle size={16} color="var(--success)" />
                    <span style={{ fontWeight: 500 }}>Nutrition Quality: {analysis.analysis.nutritionQuality}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Info size={16} color="var(--primary-light)" />
                    <span>Health Impact: {analysis.analysis.healthImpact}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {analysis.analysis.suggestions.map((suggestion, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                      <Sparkles size={14} color="var(--primary-light)" style={{ marginTop: '3px', flexShrink: 0 }} />
                      <span style={{ fontSize: '0.875rem' }}>{suggestion}</span>
                    </div>
                  ))}
                </div>

                {/* Additional AI Insights */}
                {analysis.aiInsights && (
                  <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--glass-border)' }}>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px', color: 'var(--text-secondary)' }}>
                      Additional Insights
                    </h4>
                    {analysis.aiInsights.portionRecommendation && (
                      <div style={{ marginBottom: '8px', fontSize: '0.875rem' }}>
                        <strong>Portion:</strong> {analysis.aiInsights.portionRecommendation}
                      </div>
                    )}
                    {analysis.aiInsights.bestTimeToEat && (
                      <div style={{ marginBottom: '8px', fontSize: '0.875rem' }}>
                        <strong>Best Time:</strong> {analysis.aiInsights.bestTimeToEat}
                      </div>
                    )}
                    {analysis.aiInsights.pairingSuggestions && (
                      <div style={{ fontSize: '0.875rem' }}>
                        <strong>Pairs well with:</strong> {analysis.aiInsights.pairingSuggestions.join(', ')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
              <Utensils size={64} color="var(--text-tertiary)" style={{ marginBottom: '16px', opacity: 0.5 }} />
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-secondary)' }}>
                No food analyzed yet
              </h3>
              <p style={{ color: 'var(--text-tertiary)' }}>
                Enter a food name to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodAnalyzer;
