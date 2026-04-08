// Mock API for real-time simulation
const FOOD_DATABASE = [
  { id: 1, name: 'Apple', calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, sugar: 10, category: 'fruit', health_score: 95 },
  { id: 2, name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, sugar: 12, category: 'fruit', health_score: 90 },
  { id: 3, name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, sugar: 0, category: 'protein', health_score: 95 },
  { id: 4, name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, sugar: 0, category: 'protein', health_score: 98 },
  { id: 5, name: 'Brown Rice', calories: 112, protein: 2.6, carbs: 24, fat: 0.9, fiber: 1.8, sugar: 0.4, category: 'grain', health_score: 88 },
  { id: 6, name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6, sugar: 1.7, category: 'vegetable', health_score: 99 },
  { id: 7, name: 'Almonds', calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12, sugar: 4.4, category: 'nuts', health_score: 92 },
  { id: 8, name: 'Greek Yogurt', calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0, sugar: 3.2, category: 'dairy', health_score: 90 },
  { id: 9, name: 'Spinach', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, sugar: 0.4, category: 'vegetable', health_score: 100 },
  { id: 10, name: 'Oats', calories: 389, protein: 16.9, carbs: 66, fat: 6.9, fiber: 10.6, sugar: 0.9, category: 'grain', health_score: 93 },
  { id: 11, name: 'Eggs', calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, sugar: 1.1, category: 'protein', health_score: 88 },
  { id: 12, name: 'Avocado', calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 7, sugar: 0.7, category: 'fruit', health_score: 94 },
  { id: 13, name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, fiber: 3, sugar: 4.2, category: 'vegetable', health_score: 91 },
  { id: 14, name: 'Blueberries', calories: 57, protein: 0.7, carbs: 14, fat: 0.3, fiber: 2.4, sugar: 10, category: 'fruit', health_score: 97 },
  { id: 15, name: 'Quinoa', calories: 120, protein: 4.4, carbs: 22, fat: 1.9, fiber: 2.8, sugar: 0, category: 'grain', health_score: 94 },
  { id: 16, name: 'Olive Oil', calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, sugar: 0, category: 'fat', health_score: 85 },
  { id: 17, name: 'Lentils', calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 8, sugar: 1.8, category: 'protein', health_score: 95 },
  { id: 18, name: 'Walnuts', calories: 654, protein: 15, carbs: 14, fat: 65, fiber: 7, sugar: 2.6, category: 'nuts', health_score: 93 },
  { id: 19, name: 'Kale', calories: 49, protein: 4.3, carbs: 9, fat: 0.9, fiber: 3.6, sugar: 2, category: 'vegetable', health_score: 100 },
  { id: 20, name: 'Orange', calories: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4, sugar: 9, category: 'fruit', health_score: 92 },
  { id: 21, name: 'Tuna', calories: 132, protein: 28, carbs: 0, fat: 1, fiber: 0, sugar: 0, category: 'protein', health_score: 94 },
  { id: 22, name: 'Cottage Cheese', calories: 98, protein: 11, carbs: 3.4, fat: 4.3, fiber: 0, sugar: 2.7, category: 'dairy', health_score: 86 },
  { id: 23, name: 'Carrots', calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8, sugar: 4.7, category: 'vegetable', health_score: 93 },
  { id: 24, name: 'Chickpeas', calories: 164, protein: 8.9, carbs: 27, fat: 2.6, fiber: 7.6, sugar: 4.8, category: 'protein', health_score: 91 },
  { id: 25, name: 'Strawberries', calories: 32, protein: 0.7, carbs: 8, fat: 0.3, fiber: 2, sugar: 4.9, category: 'fruit', health_score: 96 }
];

const MEAL_SUGGESTIONS = {
  breakfast: ['Oatmeal with berries', 'Greek yogurt parfait', 'Scrambled eggs with spinach', 'Smoothie bowl', 'Avocado toast'],
  lunch: ['Grilled chicken salad', 'Quinoa bowl', 'Lentil soup', 'Salmon with vegetables', 'Buddha bowl'],
  dinner: ['Baked salmon', 'Stir-fry with brown rice', 'Grilled chicken breast', 'Vegetable curry', 'Lean beef with sweet potato'],
  snack: ['Apple with almonds', 'Greek yogurt', 'Carrot sticks with hummus', 'Mixed nuts', 'Protein smoothie']
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockAPI = {
  // Health assessment
  healthAssessment: async (userData) => {
    await delay(800);
    const bmi = (userData.weight / ((userData.height / 100) ** 2)).toFixed(1);
    let bmiCategory = 'Normal';
    let healthScore = 75;
    
    if (bmi < 18.5) { bmiCategory = 'Underweight'; healthScore = 60; }
    else if (bmi < 25) { bmiCategory = 'Normal'; healthScore = 90; }
    else if (bmi < 30) { bmiCategory = 'Overweight'; healthScore = 70; }
    else { bmiCategory = 'Obese'; healthScore = 50; }

    const bmr = 10 * userData.weight + 6.25 * userData.height - 5 * userData.age + (userData.gender === 'male' ? 5 : -161);
    const activityMultipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
    const tdee = Math.round(bmr * (activityMultipliers[userData.activity] || 1.2));

    return {
      bmi: parseFloat(bmi),
      bmiCategory,
      healthScore,
      bmr: Math.round(bmr),
      tdee,
      recommendations: [
        'Maintain a balanced diet with plenty of vegetables',
        'Exercise at least 30 minutes daily',
        'Stay hydrated with 8 glasses of water',
        'Get 7-8 hours of quality sleep'
      ],
      risks: bmi > 25 ? ['Cardiovascular disease', 'Type 2 diabetes'] : [],
      timestamp: new Date().toISOString()
    };
  },

  // Food analysis
  analyzeFood: async (foodName, userContext) => {
    await delay(600);
    const food = FOOD_DATABASE.find(f => f.name.toLowerCase() === foodName.toLowerCase()) || 
                 FOOD_DATABASE.find(f => f.name.toLowerCase().includes(foodName.toLowerCase())) ||
                 { name: foodName, calories: 150, protein: 5, carbs: 20, fat: 6, fiber: 2, sugar: 5, category: 'unknown', health_score: 70 };
    
    return {
      food,
      analysis: {
        nutritionQuality: food.health_score > 90 ? 'Excellent' : food.health_score > 75 ? 'Good' : 'Fair',
        healthImpact: food.health_score > 85 ? 'Highly beneficial' : food.health_score > 60 ? 'Moderately healthy' : 'Limit consumption',
        suggestions: [
          `Great source of ${food.category === 'protein' ? 'protein' : food.category === 'vegetable' ? 'vitamins and fiber' : 'nutrition'}`,
          food.fiber > 3 ? 'High fiber content aids digestion' : 'Consider adding fiber-rich foods',
          food.sugar > 10 ? 'Watch sugar intake' : 'Low sugar content is great'
        ]
      },
      timestamp: new Date().toISOString()
    };
  },

  // Meal plan generation
  generateMealPlan: async (userData, targetCalories) => {
    await delay(1200);
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    const generateDayPlan = () => ({
      breakfast: MEAL_SUGGESTIONS.breakfast[Math.floor(Math.random() * MEAL_SUGGESTIONS.breakfast.length)],
      lunch: MEAL_SUGGESTIONS.lunch[Math.floor(Math.random() * MEAL_SUGGESTIONS.lunch.length)],
      dinner: MEAL_SUGGESTIONS.dinner[Math.floor(Math.random() * MEAL_SUGGESTIONS.dinner.length)],
      snacks: [
        MEAL_SUGGESTIONS.snack[Math.floor(Math.random() * MEAL_SUGGESTIONS.snack.length)],
        MEAL_SUGGESTIONS.snack[Math.floor(Math.random() * MEAL_SUGGESTIONS.snack.length)]
      ]
    });

    return {
      targetCalories,
      days: days.map(day => ({ day, meals: generateDayPlan() })),
      summary: {
        avgCalories: targetCalories,
        avgProtein: Math.round(targetCalories * 0.25 / 4),
        avgCarbs: Math.round(targetCalories * 0.45 / 4),
        avgFat: Math.round(targetCalories * 0.30 / 9)
      },
      timestamp: new Date().toISOString()
    };
  },

  // Progress logging
  logProgress: async (progressData) => {
    await delay(400);
    return {
      id: Date.now(),
      ...progressData,
      timestamp: new Date().toISOString()
    };
  },

  // Get progress history
  getProgressHistory: async () => {
    await delay(300);
    // Generate mock history
    const history = [];
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      history.push({
        id: Date.now() - i * 1000,
        date: date.toISOString().split('T')[0],
        weight: 70 + Math.random() * 2 - 1,
        bodyFat: 18 + Math.random() * 2 - 1,
        steps: 5000 + Math.floor(Math.random() * 8000),
        calories: 300 + Math.floor(Math.random() * 400)
      });
    }
    return history;
  },

  // Search foods
  searchFoods: async (query, category) => {
    await delay(200);
    let results = FOOD_DATABASE;
    if (query) {
      results = results.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
    }
    if (category && category !== 'all') {
      results = results.filter(f => f.category === category);
    }
    return results;
  },

  // Get food database
  getFoodDatabase: async () => {
    await delay(200);
    return FOOD_DATABASE;
  },

  // Calculate calorie burn
  calculateCalorieBurn: async (activity, duration, weight) => {
    await delay(300);
    const metValues = {
      running: 9.8,
      cycling: 7.5,
      swimming: 6,
      walking: 3.5,
      yoga: 2.5,
      hiit: 8,
      weightlifting: 5
    };
    const met = metValues[activity] || 5;
    const calories = Math.round(met * 3.5 * weight * duration / 200);
    return { calories, met, duration };
  }
};
