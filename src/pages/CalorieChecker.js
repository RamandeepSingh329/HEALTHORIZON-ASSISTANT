import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Search, Flame, Info, ChevronRight, Filter, X, Plus, Minus, Sparkles, Zap, Cpu, CheckCircle } from 'lucide-react';

const CalorieChecker = () => {
  const { searchFoods, foodDatabase, isLoading, hybridAPI } = useHealth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filteredFoods, setFilteredFoods] = useState(foodDatabase);
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(100);
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [showAiAnalysis, setShowAiAnalysis] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [showModels, setShowModels] = useState(false);

  const categories = [
    { value: 'all', label: 'All Foods', icon: '🍽️' },
    { value: 'fruit', label: 'Fruits', icon: '🍎' },
    { value: 'vegetable', label: 'Vegetables', icon: '🥬' },
    { value: 'protein', label: 'Proteins', icon: '🥩' },
    { value: 'grain', label: 'Grains', icon: '🌾' },
    { value: 'dairy', label: 'Dairy', icon: '🥛' },
    { value: 'nuts', label: 'Nuts & Seeds', icon: '🥜' }
  ];

  useEffect(() => {
    let filtered = foodDatabase;
    
    if (searchQuery) {
      filtered = filtered.filter(f => 
        f.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(f => f.category === selectedCategory);
    }
    
    setFilteredFoods(filtered);
  }, [searchQuery, selectedCategory, foodDatabase]);

  const calculateNutrition = (food, grams) => {
    const ratio = grams / 100;
    return {
      calories: Math.round(food.calories * ratio),
      protein: (food.protein * ratio).toFixed(1),
      carbs: (food.carbs * ratio).toFixed(1),
      fat: (food.fat * ratio).toFixed(1)
    };
  };

  const addToTracker = () => {
    if (selectedFood) {
      const nutrition = calculateNutrition(selectedFood, quantity);
      setSelectedFoods(prev => [...prev, { 
        ...selectedFood, 
        quantity, 
        ...nutrition,
        id: Date.now()
      }]);
      setSelectedFood(null);
      setQuantity(100);
    }
  };

  const removeFromTracker = (id) => {
    setSelectedFoods(prev => prev.filter(f => f.id !== id));
  };

  const handleAiAnalysis = async () => {
    if (selectedFoods.length === 0) return;
    
    const foodDescription = selectedFoods.map(f => `${f.quantity}g of ${f.name}`).join(', ');
    const dailyTarget = 2000; // Default target
    
    try {
      const result = await hybridAPI.analyzeCalories(foodDescription, dailyTarget);
      setAiAnalysis(result.primaryResult || result);
      setShowAiAnalysis(true);
    } catch (err) {
      console.error('AI analysis failed:', err);
    }
  };

  const totalCalories = selectedFoods.reduce((sum, f) => sum + f.calories, 0);
  const totalProtein = selectedFoods.reduce((sum, f) => sum + parseFloat(f.protein), 0).toFixed(1);
  const totalCarbs = selectedFoods.reduce((sum, f) => sum + parseFloat(f.carbs), 0).toFixed(1);
  const totalFat = selectedFoods.reduce((sum, f) => sum + parseFloat(f.fat), 0).toFixed(1);

  return (
    <div className="page-container">
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="page-title" style={{
          fontSize: '2.25rem',
          fontWeight: 300,
          letterSpacing: '-0.02em',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #FF9500 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Calorie Checker
        </h1>
        <p className="page-subtitle" style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          letterSpacing: '0.02em',
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          Search foods and track your daily calorie intake
        </p>
        <div style={{
          width: '60px',
          height: '3px',
          background: 'linear-gradient(90deg, transparent, var(--warning), transparent)',
          margin: '20px auto 0',
          borderRadius: '2px'
        }} />
      </div>

      <div className="grid grid-2">
        {/* Search Section */}
        <div>
          {/* Search Bar */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="search-bar" style={{ marginBottom: '16px' }}>
              <Search size={20} />
              <input
                type="text"
                placeholder="Search foods..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* Category Filter */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {categories.map(cat => (
                <button
                  key={cat.value}
                  className={`btn btn-sm ${selectedCategory === cat.value ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedCategory(cat.value)}
                >
                  <span style={{ marginRight: '4px' }}>{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Food List */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>
              Food Database ({filteredFoods.length} items)
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
              {filteredFoods.map(food => (
                <button
                  key={food.id}
                  onClick={() => setSelectedFood(food)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: selectedFood?.id === food.id ? 'rgba(0, 122, 255, 0.2)' : 'var(--bg-tertiary)',
                    border: selectedFood?.id === food.id ? '1px solid var(--primary)' : '1px solid transparent',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    textAlign: 'left',
                    transition: 'all 0.2s'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500, marginBottom: '2px' }}>{food.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                      {food.category}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600, color: 'var(--warning)' }}>{food.calories} kcal</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>per 100g</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tracker Section */}
        <div>
          {/* Selected Food Details */}
          {selectedFood && (
            <div className="card" style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>
                {selectedFood.name}
              </h3>
              
              {/* Quantity Selector */}
              <div style={{ marginBottom: '20px' }}>
                <label className="input-label">Quantity (grams)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuantity(Math.max(10, quantity - 10))}
                  >
                    <Minus size={16} />
                  </button>
                  <input
                    type="number"
                    className="input"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                    style={{ width: '100px', textAlign: 'center' }}
                  />
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => setQuantity(quantity + 10)}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Calculated Nutrition */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(2, 1fr)', 
                gap: '12px',
                marginBottom: '20px'
              }}>
                <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Calories</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--warning)' }}>
                    {calculateNutrition(selectedFood, quantity).calories}
                  </div>
                </div>
                <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Protein</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    {calculateNutrition(selectedFood, quantity).protein}g
                  </div>
                </div>
                <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Carbs</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    {calculateNutrition(selectedFood, quantity).carbs}g
                  </div>
                </div>
                <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Fat</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    {calculateNutrition(selectedFood, quantity).fat}g
                  </div>
                </div>
              </div>

              <button 
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
                onClick={addToTracker}
              >
                <Plus size={18} />
                Add to Tracker
              </button>
            </div>
          )}

          {/* Daily Tracker */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Flame size={18} color="var(--warning)" />
                Today's Intake
              </h3>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedFoods([])}
                disabled={selectedFoods.length === 0}
              >
                Clear All
              </button>
            </div>

            {/* Totals */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(4, 1fr)', 
              gap: '8px',
              marginBottom: '20px',
              padding: '16px',
              background: 'var(--gradient-primary)',
              borderRadius: '12px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Calories</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{totalCalories}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Protein</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{totalProtein}g</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Carbs</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{totalCarbs}g</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>Fat</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{totalFat}g</div>
              </div>
            </div>

            {/* Tracked Foods */}
            {selectedFoods.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedFoods.map(food => (
                  <div 
                    key={food.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px',
                      background: 'var(--bg-tertiary)',
                      borderRadius: '8px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>{food.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {food.quantity}g
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--warning)' }}>{food.calories} kcal</span>
                      <button
                        onClick={() => removeFromTracker(food.id)}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: 'var(--danger)',
                          border: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <X size={14} color="white" />
                      </button>
                    </div>
                  </div>
                ))}
                
                {/* AI Analysis Button */}
                <button
                  className="btn btn-primary"
                  onClick={handleAiAnalysis}
                  disabled={isLoading}
                  style={{ marginTop: '12px' }}
                >
                  <Sparkles size={16} />
                  {isLoading ? 'Analyzing...' : 'Get AI Analysis'}
                </button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-secondary)' }}>
                <Info size={32} style={{ marginBottom: '8px', opacity: 0.5 }} />
                <p style={{ fontSize: '0.875rem' }}>No foods tracked yet</p>
                <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>Select foods from the list to track</p>
              </div>
            )}
            
            {/* AI Analysis Results */}
            {showAiAnalysis && aiAnalysis && (
              <div className="card" style={{ marginTop: '20px' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} color="var(--primary-light)" />
                  AI Calorie Analysis
                </h4>
                
                {aiAnalysis.totalCalories && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <div style={{ flex: '1 1 120px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Calories</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--warning)' }}>{aiAnalysis.totalCalories}</div>
                    </div>
                    {aiAnalysis.macroBreakdown?.protein && (
                      <div style={{ flex: '1 1 120px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Protein</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{aiAnalysis.macroBreakdown.protein.grams}g</div>
                      </div>
                    )}
                    {aiAnalysis.macroBreakdown?.carbs && (
                      <div style={{ flex: '1 1 120px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Carbs</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{aiAnalysis.macroBreakdown.carbs.grams}g</div>
                      </div>
                    )}
                    {aiAnalysis.macroBreakdown?.fat && (
                      <div style={{ flex: '1 1 120px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Fat</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{aiAnalysis.macroBreakdown.fat.grams}g</div>
                      </div>
                    )}
                  </div>
                )}
                
                {aiAnalysis.mealAnalysis && (
                  <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <Info size={16} color="var(--primary-light)" />
                      <span style={{ fontWeight: 500 }}>Meal Quality: <span style={{ textTransform: 'capitalize' }}>{aiAnalysis.mealAnalysis.balance}</span></span>
                    </div>
                    {aiAnalysis.mealAnalysis.quality && (
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        Quality: <span style={{ textTransform: 'capitalize' }}>{aiAnalysis.mealAnalysis.quality}</span>
                      </div>
                    )}
                  </div>
                )}
                
                {aiAnalysis.mealAnalysis?.recommendations && aiAnalysis.mealAnalysis.recommendations.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <h6 style={{ fontSize: '0.875rem', fontWeight: 500 }}>Recommendations:</h6>
                    {aiAnalysis.mealAnalysis.recommendations.map((rec, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', padding: '8px 12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                        <CheckCircle size={14} color="var(--success)" />
                        {rec}
                      </div>
                    ))}
                  </div>
                )}
                
                {aiAnalysis.dailyContext && (
                  <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem' }}>Daily Progress</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{aiAnalysis.dailyContext.percentOfDaily}% of target</span>
                    </div>
                    <div style={{ marginTop: '8px', height: '6px', background: 'var(--glass-border)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(aiAnalysis.dailyContext.percentOfDaily, 100)}%`, background: 'var(--gradient-primary)', borderRadius: '3px' }} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalorieChecker;
