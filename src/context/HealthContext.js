import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mockAPI } from '../services/mockAPI';
import { openRouterAPI, hybridAPI } from '../services/openRouterAPI';

const HealthContext = createContext();

export const useHealth = () => {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within HealthProvider');
  }
  return context;
};

export const HealthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [healthData, setHealthData] = useState(null);
  const [foodDatabase, setFoodDatabase] = useState([]);
  const [progressHistory, setProgressHistory] = useState([]);
  const [mealPlan, setMealPlan] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [useAI, setUseAI] = useState(false);
  const [userModels, setUserModelsState] = useState({});
  const [apiStatus, setApiStatus] = useState({
    openRouterConfigured: false,
    lastError: null,
    modelResults: null
  });
  const [realtimeStats, setRealtimeStats] = useState({
    heartRate: 72,
    steps: 8432,
    calories: 420,
    water: 1.5,
    sleep: 7.5,
    activeMinutes: 45
  });

  // Load user from localStorage on mount and auto-enable AI
  useEffect(() => {
    const savedUser = localStorage.getItem('healthUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    // Load user model preferences
    const savedModels = localStorage.getItem('userModels');
    if (savedModels) {
      setUserModelsState(JSON.parse(savedModels));
    }
    
    loadFoodDatabase();
    loadProgressHistory();
    
    // Auto-enable AI since API key is hardcoded
    setUseAI(true);
    setApiStatus(prev => ({
      ...prev,
      openRouterConfigured: true
    }));
  }, []);

  // Real-time stats simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setRealtimeStats(prev => ({
        heartRate: Math.max(60, Math.min(100, prev.heartRate + (Math.random() - 0.5) * 4)),
        steps: prev.steps + Math.floor(Math.random() * 3),
        calories: prev.calories + Math.floor(Math.random() * 2),
        water: prev.water,
        sleep: prev.sleep,
        activeMinutes: prev.activeMinutes
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const saveUser = useCallback((userData) => {
    setUser(userData);
    localStorage.setItem('healthUser', JSON.stringify(userData));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Configure OpenRouter API
  const configureOpenRouter = useCallback((apiKey) => {
    openRouterAPI.setApiKey(apiKey);
    setApiStatus(prev => ({
      ...prev,
      openRouterConfigured: true,
      lastError: null
    }));
    setUseAI(true);
  }, []);

  // Set user model preferences
  const setUserModels = useCallback((models) => {
    setUserModelsState(models);
    localStorage.setItem('userModels', JSON.stringify(models));
  }, []);

  const toggleAI = useCallback(() => {
    if (!apiStatus.openRouterConfigured && !useAI) {
      throw new Error('Please configure OpenRouter API key first');
    }
    setUseAI(prev => !prev);
  }, [apiStatus.openRouterConfigured, useAI]);

  const performHealthAssessment = useCallback(async (userData, options = {}) => {
    setIsLoading(true);
    setError(null);
    setApiStatus(prev => ({ ...prev, modelResults: null }));
    try {
      let result;
      if (useAI && apiStatus.openRouterConfigured && !options.useMock) {
        result = await hybridAPI.performHealthAssessment(userData, userModels);
        if (result.modelResults) {
          setApiStatus(prev => ({ ...prev, modelResults: result.modelResults }));
        }
      } else {
        result = await mockAPI.healthAssessment(userData);
      }
      setHealthData(result.primaryResult || result);
      saveUser({ ...user, ...userData });
      return result.primaryResult || result;
    } catch (err) {
      setError(err.message);
      setApiStatus(prev => ({ ...prev, lastError: err.message }));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user, saveUser, useAI, apiStatus.openRouterConfigured, userModels]);

  const analyzeFood = useCallback(async (foodName, userContext, options = {}) => {
    setIsLoading(true);
    setError(null);
    setApiStatus(prev => ({ ...prev, modelResults: null }));
    try {
      let result;
      if (useAI && apiStatus.openRouterConfigured && !options.useMock) {
        result = await hybridAPI.analyzeFood(foodName, userContext, userModels);
        if (result.modelResults) {
          setApiStatus(prev => ({ ...prev, modelResults: result.modelResults }));
        }
      } else {
        result = await mockAPI.analyzeFood(foodName, userContext);
      }
      return result.primaryResult || result;
    } catch (err) {
      setError(err.message);
      setApiStatus(prev => ({ ...prev, lastError: err.message }));
      // Fallback to mock on error
      const fallbackResult = await mockAPI.analyzeFood(foodName, userContext);
      return fallbackResult;
    } finally {
      setIsLoading(false);
    }
  }, [useAI, apiStatus.openRouterConfigured, userModels]);

  const generateMealPlan = useCallback(async (userData, targetCalories, options = {}) => {
    setIsLoading(true);
    setError(null);
    setApiStatus(prev => ({ ...prev, modelResults: null }));
    try {
      let result;
      if (useAI && apiStatus.openRouterConfigured && !options.useMock) {
        result = await hybridAPI.generateMealPlan(targetCalories, userData, {}, [], userModels);
        if (result.modelResults) {
          setApiStatus(prev => ({ ...prev, modelResults: result.modelResults }));
        }
      } else {
        result = await mockAPI.generateMealPlan(userData, targetCalories);
      }
      setMealPlan(result.primaryResult || result);
      return result.primaryResult || result;
    } catch (err) {
      setError(err.message);
      setApiStatus(prev => ({ ...prev, lastError: err.message }));
      // Fallback to mock
      const fallbackResult = await mockAPI.generateMealPlan(userData, targetCalories);
      setMealPlan(fallbackResult);
      return fallbackResult;
    } finally {
      setIsLoading(false);
    }
  }, [useAI, apiStatus.openRouterConfigured, userModels]);

  // Analyze fitness progress with AI
  const analyzeFitnessProgressAI = useCallback(async (goals = {}) => {
    setIsLoading(true);
    setError(null);
    setApiStatus(prev => ({ ...prev, modelResults: null }));
    try {
      let result;
      if (useAI && apiStatus.openRouterConfigured) {
        result = await hybridAPI.analyzeFitnessProgress(progressHistory, realtimeStats, goals, userModels);
        if (result.modelResults) {
          setApiStatus(prev => ({ ...prev, modelResults: result.modelResults }));
        }
      } else {
        result = {
          progressAnalysis: { trend: 'stable', consistency: 'good' },
          recommendations: { workoutAdjustments: ['Enable AI for detailed analysis'] }
        };
      }
      return result.primaryResult || result;
    } catch (err) {
      setError(err.message);
      setApiStatus(prev => ({ ...prev, lastError: err.message }));
      return {
        progressAnalysis: { trend: 'stable', consistency: 'good' },
        recommendations: { workoutAdjustments: ['Analysis unavailable'] }
      };
    } finally {
      setIsLoading(false);
    }
  }, [useAI, apiStatus.openRouterConfigured, progressHistory, realtimeStats, userModels]);

  // Log progress
  const logProgress = useCallback(async (progressData) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await mockAPI.logProgress(progressData);
      setProgressHistory(prev => [result, ...prev]);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadProgressHistory = useCallback(async () => {
    try {
      const history = await mockAPI.getProgressHistory();
      setProgressHistory(history);
    } catch (err) {
      console.error('Failed to load progress history:', err);
    }
  }, []);

  const searchFoods = useCallback(async (query, category) => {
    setIsLoading(true);
    try {
      const results = await mockAPI.searchFoods(query, category);
      return results;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadFoodDatabase = useCallback(async () => {
    try {
      const foods = await mockAPI.getFoodDatabase();
      setFoodDatabase(foods);
    } catch (err) {
      console.error('Failed to load food database:', err);
    }
  }, []);

  const updateWaterIntake = useCallback((amount) => {
    setRealtimeStats(prev => ({
      ...prev,
      water: Math.max(0, prev.water + amount)
    }));
  }, []);

  const value = {
    user,
    isLoading,
    error,
    healthData,
    foodDatabase,
    progressHistory,
    mealPlan,
    recommendations,
    realtimeStats,
    useAI,
    apiStatus,
    userModels,
    setUser,
    setLoading: setIsLoading,
    setError,
    clearError,
    configureOpenRouter,
    setUserModels,
    toggleAI,
    performHealthAssessment,
    analyzeFood,
    generateMealPlan,
    logProgress,
    searchFoods,
    loadFoodDatabase,
    loadProgressHistory,
    updateWaterIntake,
    analyzeFitnessProgressAI
  };

  return (
    <HealthContext.Provider value={value}>
      {children}
    </HealthContext.Provider>
  );
};
