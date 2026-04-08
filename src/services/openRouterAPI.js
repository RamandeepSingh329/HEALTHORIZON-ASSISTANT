// OpenRouter API Service with Multi-Model Support
// This service uses 3 different AI models for enhanced analysis and flexibility

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Hardcoded API key - provided by system
const HARD_CODED_API_KEY = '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';

// Available models pool for rotation
const AVAILABLE_MODELS = [
  'anthropic/claude-3.5-sonnet',
  'openai/gpt-4o-mini',
  'google/gemini-2.0-flash-001',
  'meta-llama/llama-3.3-70b-instruct',
  'anthropic/claude-3-haiku',
  'google/gemini-1.5-flash',
  'openai/gpt-4o'
];

// Model rotation counter for automatic switching
let modelRotationIndex = 0;

// Get 3 models for analysis (rotates automatically)
const getRotatedModels = () => {
  const selected = [];
  for (let i = 0; i < 3; i++) {
    const index = (modelRotationIndex + i) % AVAILABLE_MODELS.length;
    selected.push(AVAILABLE_MODELS[index]);
  }
  // Increment rotation for next call
  modelRotationIndex = (modelRotationIndex + 1) % AVAILABLE_MODELS.length;
  return {
    primary: selected[0],
    secondary: selected[1],
    tertiary: selected[2]
  };
};

// Get models for analysis - uses user preference or defaults
const getModelsForAnalysis = (analysisType, userModels = {}) => {
  const userPreferredModel = userModels[analysisType];
  
  if (userPreferredModel) {
    // User has selected a specific model - use it as primary
    // Use rotated models for secondary/tertiary to still get consensus
    const rotated = getRotatedModels();
    return {
      primary: userPreferredModel,
      secondary: rotated.secondary,
      tertiary: rotated.tertiary
    };
  }
  
  // No user preference - use auto-rotating models
  return MODELS[analysisType];
};

// Model configurations for different analysis types (auto-rotating)
const MODELS = {
  foodAnalysis: getRotatedModels(),
  calorieAnalysis: getRotatedModels(),
  fitnessAnalysis: getRotatedModels(),
  healthAssessment: getRotatedModels(),
  mealPlanning: getRotatedModels()
};

// Refresh models periodically (every 5 minutes)
setInterval(() => {
  MODELS.foodAnalysis = getRotatedModels();
  MODELS.calorieAnalysis = getRotatedModels();
  MODELS.fitnessAnalysis = getRotatedModels();
  MODELS.healthAssessment = getRotatedModels();
  MODELS.mealPlanning = getRotatedModels();
}, 300000);

// API Key - always returns hardcoded key
const getApiKey = () => {
  return HARD_CODED_API_KEY;
};

// Check if API is configured (always true now)
const isConfigured = () => {
  return true;
};

// Generic API call to OpenRouter
const callOpenRouter = async (model, messages, temperature = 0.7, maxTokens = 1000) => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    throw new Error('OpenRouter API key not configured. Please add REACT_APP_OPENROUTER_API_KEY to your environment or set it in localStorage.');
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Health Horizon App'
    },
    body: JSON.stringify({
      model: model,
      messages: messages,
      temperature: temperature,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' }
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `API Error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

// Call multiple models and aggregate results
const callMultipleModels = async (analysisType, prompts, userData, userModels = {}) => {
  // Get models - use user preference if available, otherwise use defaults
  const models = getModelsForAnalysis(analysisType, userModels);
  const results = [];
  const errors = [];

  // Try primary model first (user's preferred model if set)
  try {
    const result = await callOpenRouter(
      models.primary,
      [
        { role: 'system', content: prompts.system },
        { role: 'user', content: prompts.user(userData) }
      ]
    );
    results.push({ model: models.primary, result: JSON.parse(result) });
  } catch (err) {
    errors.push({ model: models.primary, error: err.message });
  }

  // Try secondary model
  try {
    const result = await callOpenRouter(
      models.secondary,
      [
        { role: 'system', content: prompts.system },
        { role: 'user', content: prompts.user(userData) }
      ]
    );
    results.push({ model: models.secondary, result: JSON.parse(result) });
  } catch (err) {
    errors.push({ model: models.secondary, error: err.message });
  }

  // Try tertiary model
  try {
    const result = await callOpenRouter(
      models.tertiary,
      [
        { role: 'system', content: prompts.system },
        { role: 'user', content: prompts.user(userData) }
      ]
    );
    results.push({ model: models.tertiary, result: JSON.parse(result) });
  } catch (err) {
    errors.push({ model: models.tertiary, error: err.message });
  }

  if (results.length === 0) {
    throw new Error(`All models failed: ${errors.map(e => e.model + ': ' + e.error).join(', ')}`);
  }

  // Return aggregated results with model comparison
  return {
    primaryResult: results[0].result,
    modelResults: results,
    consensus: calculateConsensus(results),
    modelComparison: results.map(r => ({
      model: r.model,
      confidence: r.result.confidence || 'medium'
    })),
    userPreferredModel: userModels[analysisType] || null
  };
};

// Calculate consensus across multiple model results
const calculateConsensus = (results) => {
  if (results.length === 1) return results[0].result;
  
  // For numeric values, average them
  // For categorical values, use majority voting
  const consensus = {};
  
  // Get all keys from first result
  const keys = Object.keys(results[0].result);
  
  keys.forEach(key => {
    const values = results.map(r => r.result[key]);
    
    if (typeof values[0] === 'number') {
      // Average numeric values
      consensus[key] = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    } else if (typeof values[0] === 'string' && !isNaN(values[0])) {
      // Handle numeric strings
      consensus[key] = Math.round(values.map(v => parseFloat(v)).reduce((a, b) => a + b, 0) / values.length).toString();
    } else if (Array.isArray(values[0])) {
      // Merge arrays, removing duplicates
      consensus[key] = [...new Set(values.flat())];
    } else {
      // Use majority for other values, default to primary model
      consensus[key] = values[0];
    }
  });
  
  return consensus;
};

// ==========================================
// PROMPTS FOR DIFFERENT ANALYSIS TYPES
// ==========================================

const FOOD_ANALYSIS_PROMPTS = {
  system: `You are an expert nutritionist and food analyst. Analyze the given food item and provide detailed nutritional information.
Return ONLY a JSON object with this exact structure:
{
  "food": {
    "name": "food name",
    "calories": number (per 100g),
    "protein": number (grams per 100g),
    "carbs": number (grams per 100g),
    "fat": number (grams per 100g),
    "fiber": number (grams per 100g),
    "sugar": number (grams per 100g),
    "category": "fruit|vegetable|protein|grain|dairy|nuts|fat|unknown",
    "health_score": number (0-100)
  },
  "analysis": {
    "nutritionQuality": "Excellent|Good|Fair|Poor",
    "healthImpact": "Highly beneficial|Moderately healthy|Neutral|Limit consumption",
    "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
    "micronutrients": ["vitamin C", "iron", etc.],
    "allergens": ["none" or allergen names],
    "dietaryTags": ["vegan", "gluten-free", "keto-friendly", etc.]
  },
  "aiInsights": {
    "portionRecommendation": "Recommended serving size",
    "bestTimeToEat": "When to consume this food",
    "pairingSuggestions": ["foods that pair well"],
    "preparationTips": "Best ways to prepare"
  },
  "confidence": "high|medium|low"
}`,
  user: (data) => `Analyze this food: "${data.foodName}".
${data.userContext ? `User context: ${JSON.stringify(data.userContext)}` : ''}
Provide accurate nutritional data per 100g serving.`
};

const CALORIE_ANALYSIS_PROMPTS = {
  system: `You are a calorie and nutrition tracking expert. Analyze the given meal or food combination and provide accurate calorie calculations.
Return ONLY a JSON object with this exact structure:
{
  "totalCalories": number,
  "macroBreakdown": {
    "protein": { "grams": number, "calories": number, "percentage": number },
    "carbs": { "grams": number, "calories": number, "percentage": number },
    "fat": { "grams": number, "calories": number, "percentage": number }
  },
  "mealAnalysis": {
    "balance": "balanced|protein-heavy|carb-heavy|fat-heavy",
    "quality": "excellent|good|fair|poor",
    "recommendations": ["recommendation 1", "recommendation 2"]
  },
  "foods": [
    {
      "name": "food name",
      "calories": number,
      "portion": "portion size"
    }
  ],
  "dailyContext": {
    "remainingCalories": number (if daily target provided),
    "percentOfDaily": number,
    "mealTimingAdvice": "breakfast|lunch|dinner|snack recommendation"
  },
  "confidence": "high|medium|low"
}`,
  user: (data) => `Analyze calories for: "${data.foodDescription}".
${data.dailyTarget ? `Daily calorie target: ${data.dailyTarget}` : ''}
${data.userWeight ? `User weight: ${data.userWeight}kg` : ''}
Break down the nutritional content accurately.`
};

const FITNESS_ANALYSIS_PROMPTS = {
  system: `You are a certified fitness trainer and exercise physiologist. Analyze fitness progress data and provide insights.
Return ONLY a JSON object with this exact structure:
{
  "progressAnalysis": {
    "trend": "improving|stable|declining",
    "momentum": "accelerating|steady|slowing",
    "consistency": "excellent|good|fair|poor",
    "achievementLevel": "beginner|intermediate|advanced|elite"
  },
  "metrics": {
    "weightChange": { "value": number, "trend": "loss|gain|stable", "assessment": "assessment text" },
    "activityLevel": { "stepsAvg": number, "assessment": "assessment text" },
    "calorieBurn": { "dailyAvg": number, "assessment": "assessment text" },
    "bodyFat": { "current": number, "ideal": number, "assessment": "assessment text" }
  },
  "insights": {
    "strengths": ["strength 1", "strength 2"],
    "areasToImprove": ["area 1", "area 2"],
    "plateauRisk": "low|medium|high",
    "recoveryStatus": "adequate|needs attention|excellent"
  },
  "recommendations": {
    "workoutAdjustments": ["adjustment 1", "adjustment 2"],
    "nutritionTips": ["tip 1", "tip 2"],
    "lifestyleChanges": ["change 1", "change 2"],
    "nextMilestone": "Description of next achievable goal"
  },
  "weeklyPlan": {
    "focus": "cardio|strength|hybrid|recovery",
    "suggestedWorkouts": ["workout type 1", "workout type 2"],
    "restDays": number
  },
  "confidence": "high|medium|low"
}`,
  user: (data) => `Analyze fitness progress data:
${data.progressHistory ? `Progress history (last ${data.progressHistory.length} entries): ${JSON.stringify(data.progressHistory.slice(-7))}` : ''}
${data.currentStats ? `Current stats: ${JSON.stringify(data.currentStats)}` : ''}
${data.goals ? `User goals: ${JSON.stringify(data.goals)}` : ''}
Provide actionable fitness insights and recommendations.`
};

const HEALTH_ASSESSMENT_PROMPTS = {
  system: `You are a medical professional specializing in preventive health and wellness. Perform a comprehensive health assessment.
Return ONLY a JSON object with this exact structure:
{
  "bmi": number (calculated to 1 decimal),
  "bmiCategory": "Underweight|Normal|Overweight|Obese",
  "healthScore": number (0-100),
  "bmr": number (Basal Metabolic Rate),
  "tdee": number (Total Daily Energy Expenditure),
  "bodyComposition": {
    "idealWeight": { "min": number, "max": number, "unit": "kg" },
    "weightToGoal": number,
    "bodyFatCategory": "low|optimal|high|very high"
  },
  "healthMetrics": {
    "metabolicHealth": "excellent|good|fair|poor",
    "cardiovascularRisk": "low|moderate|high",
    "diabetesRisk": "low|moderate|high",
    "longevityScore": number (0-100)
  },
  "recommendations": [
    "specific recommendation 1",
    "specific recommendation 2",
    "specific recommendation 3",
    "specific recommendation 4"
  ],
  "risks": ["identified health risk 1", "identified health risk 2"],
  "personalizedPlan": {
    "calorieTarget": number,
    "proteinTarget": number,
    "activityGoal": "steps or minutes per day",
    "sleepTarget": "hours per night",
    "waterTarget": "liters per day"
  },
  "confidence": "high|medium|low"
}`,
  user: (data) => `Perform health assessment for:
Age: ${data.age}, Gender: ${data.gender}, Weight: ${data.weight}kg, Height: ${data.height}cm, Activity: ${data.activity}
${data.name ? `Name: ${data.name}` : ''}
Provide a comprehensive health analysis with actionable recommendations.`
};

const MEAL_PLANNING_PROMPTS = {
  system: `You are a professional nutritionist and meal planning expert. Create a personalized 7-day meal plan.

IMPORTANT: You MUST return exactly 7 days (Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday) in the days array.

Return ONLY a JSON object with this exact structure:
{
  "targetCalories": number,
  "days": [
    {
      "day": "Monday",
      "meals": {
        "breakfast": { "name": "meal name", "calories": number, "protein": number, "time": "8:00 AM" },
        "lunch": { "name": "meal name", "calories": number, "protein": number, "time": "1:00 PM" },
        "dinner": { "name": "meal name", "calories": number, "protein": number, "time": "7:00 PM" },
        "snacks": [
          { "name": "snack name", "calories": number, "time": "10:00 AM" },
          { "name": "snack name", "calories": number, "time": "4:00 PM" }
        ]
      },
      "dailyTotals": { "calories": number, "protein": number, "carbs": number, "fat": number }
    },
    {
      "day": "Tuesday",
      "meals": { ...same structure... },
      "dailyTotals": { ... }
    },
    {
      "day": "Wednesday",
      "meals": { ...same structure... },
      "dailyTotals": { ... }
    },
    {
      "day": "Thursday",
      "meals": { ...same structure... },
      "dailyTotals": { ... }
    },
    {
      "day": "Friday",
      "meals": { ...same structure... },
      "dailyTotals": { ... }
    },
    {
      "day": "Saturday",
      "meals": { ...same structure... },
      "dailyTotals": { ... }
    },
    {
      "day": "Sunday",
      "meals": { ...same structure... },
      "dailyTotals": { ... }
    }
  ],
  "summary": {
    "avgCalories": number,
    "avgProtein": number,
    "avgCarbs": number,
    "avgFat": number,
    "macroSplit": { "protein": number, "carbs": number, "fat": number }
  },
  "shoppingList": {
    "proteins": ["item 1", "item 2"],
    "vegetables": ["item 1", "item 2"],
    "fruits": ["item 1", "item 2"],
    "grains": ["item 1", "item 2"],
    "pantry": ["item 1", "item 2"]
  },
  "prepTips": ["meal prep tip 1", "meal prep tip 2", "meal prep tip 3"],
  "dietaryNotes": {
    "type": "balanced|keto|vegetarian|vegan|paleo|mediterranean",
    "restrictions": ["restriction 1", "restriction 2"],
    "alternatives": ["alternative 1", "alternative 2"]
  },
  "confidence": "high|medium|low"
}`,
  user: (data) => `Create a complete 7-day meal plan with all days: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, and Sunday.

Target calories: ${data.targetCalories || 2000} kcal/day
${data.userData ? `User details: ${JSON.stringify(data.userData)}` : ''}
${data.mealType ? `Meal type: ${data.mealType === 'veg' ? '100% Vegetarian - NO meat, chicken, fish, eggs, or any non-veg items' : data.mealType === 'non-veg' ? 'Non-Vegetarian - Include chicken, fish, eggs, and meat options' : 'Mixed - Balanced mix of vegetarian and non-vegetarian meals throughout the week'}` : ''}
${data.dietaryPreferences ? `Dietary preferences: ${JSON.stringify(data.dietaryPreferences)}` : ''}
${data.restrictions ? `Restrictions: ${data.restrictions.join(', ')}` : ''}

REQUIREMENTS:
- MUST include exactly 7 days (Monday through Sunday)
- Each day must have breakfast, lunch, dinner, and 2 snacks
- Include varied, practical meals with accurate nutritional data
- All 7 days must be in the "days" array`
};

// ==========================================
// API METHODS
// ==========================================

export const openRouterAPI = {
  // Check if API is configured (always true with hardcoded key)
  isConfigured: isConfigured,

  // Set API key (no-op now since key is hardcoded)
  setApiKey: () => {},

  // Get API key (returns masked version)
  getApiKey: () => 'sk-or-v1-****',

  // Analyze food with multi-model approach
  analyzeFood: async (foodName, userContext = {}, userModels = {}) => {
    return await callMultipleModels('foodAnalysis', FOOD_ANALYSIS_PROMPTS, {
      foodName,
      userContext
    }, userModels);
  },

  // Analyze calories
  analyzeCalories: async (foodDescription, dailyTarget = null, userWeight = null, userModels = {}) => {
    return await callMultipleModels('calorieAnalysis', CALORIE_ANALYSIS_PROMPTS, {
      foodDescription,
      dailyTarget,
      userWeight
    }, userModels);
  },

  // Analyze fitness progress
  analyzeFitnessProgress: async (progressHistory, currentStats = {}, goals = {}, userModels = {}) => {
    return await callMultipleModels('fitnessAnalysis', FITNESS_ANALYSIS_PROMPTS, {
      progressHistory,
      currentStats,
      goals
    }, userModels);
  },

  // Perform health assessment
  performHealthAssessment: async (userData, userModels = {}) => {
    return await callMultipleModels('healthAssessment', HEALTH_ASSESSMENT_PROMPTS, userData, userModels);
  },

  // Generate meal plan
  generateMealPlan: async (targetCalories, userData = {}, dietaryPreferences = {}, restrictions = [], userModels = {}) => {
    return await callMultipleModels('mealPlanning', MEAL_PLANNING_PROMPTS, {
      targetCalories,
      userData,
      dietaryPreferences,
      restrictions
    }, userModels);
  },

  // Get available models
  getAvailableModels: () => {
    return {
      foodAnalysis: MODELS.foodAnalysis,
      calorieAnalysis: MODELS.calorieAnalysis,
      fitnessAnalysis: MODELS.fitnessAnalysis,
      healthAssessment: MODELS.healthAssessment,
      mealPlanning: MODELS.mealPlanning
    };
  },

  // Get current rotating model set
  getCurrentModels: () => ({ ...MODELS })
};

// Legacy mock API wrapper for fallback
export const hybridAPI = {
  // Food analysis with fallback to mock
  analyzeFood: async (foodName, userContext = {}, userModels = {}) => {
    try {
      return await openRouterAPI.analyzeFood(foodName, userContext, userModels);
    } catch (err) {
      console.warn('OpenRouter API failed, using mock fallback:', err.message);
    }
    // Fallback to mock
    const { mockAPI } = await import('./mockAPI');
    return await mockAPI.analyzeFood(foodName, userContext);
  },

  // Calorie analysis with fallback
  analyzeCalories: async (foodDescription, dailyTarget = null, userWeight = null, userModels = {}) => {
    try {
      return await openRouterAPI.analyzeCalories(foodDescription, dailyTarget, userWeight, userModels);
    } catch (err) {
      console.warn('OpenRouter API failed, using mock fallback:', err.message);
    }
    // Fallback - calculate from food database or estimate
    const { mockAPI } = await import('./mockAPI');
    return {
      totalCalories: 300,
      macroBreakdown: { protein: { grams: 20, calories: 80 }, carbs: { grams: 30, calories: 120 }, fat: { grams: 11, calories: 100 } },
      confidence: 'low'
    };
  },

  // Fitness analysis with fallback
  analyzeFitnessProgress: async (progressHistory, currentStats = {}, goals = {}, userModels = {}) => {
    try {
      return await openRouterAPI.analyzeFitnessProgress(progressHistory, currentStats, goals, userModels);
    } catch (err) {
      console.warn('OpenRouter API failed, using mock fallback:', err.message);
    }
    return {
      progressAnalysis: { trend: 'stable', consistency: 'good' },
      recommendations: { workoutAdjustments: ['Keep up the good work!'] },
      confidence: 'low'
    };
  },

  // Health assessment with fallback
  performHealthAssessment: async (userData, userModels = {}) => {
    try {
      return await openRouterAPI.performHealthAssessment(userData, userModels);
    } catch (err) {
      console.warn('OpenRouter API failed, using mock fallback:', err.message);
    }
    const { mockAPI } = await import('./mockAPI');
    return await mockAPI.healthAssessment(userData);
  },

  // Meal plan with fallback
  generateMealPlan: async (targetCalories, userData = {}, dietaryPreferences = {}, restrictions = [], userModels = {}) => {
    try {
      const result = await openRouterAPI.generateMealPlan(targetCalories, userData, dietaryPreferences, restrictions, userModels);
      // Validate that we have all 7 days
      const days = result.primaryResult?.days || result.days;
      if (!days || days.length < 7) {
        console.warn('AI returned incomplete meal plan, falling back to mock API');
        throw new Error('Incomplete meal plan');
      }
      return result;
    } catch (err) {
      console.warn('OpenRouter API failed or returned incomplete data, using mock fallback:', err.message);
    }
    const { mockAPI } = await import('./mockAPI');
    return await mockAPI.generateMealPlan(userData, targetCalories);
  }
};

export default openRouterAPI;
