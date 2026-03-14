import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as SQLite from 'expo-sqlite';
import { MealRecipe, MealIngredient, PrepTask } from '@/constants/bengali-meals';

export type DailyMeals = {
  breakfast: MealRecipe[];
  lunch: MealRecipe[];
  dinner: MealRecipe[];
};

export type WeeklyPlan = {
  Monday: DailyMeals;
  Tuesday: DailyMeals;
  Wednesday: DailyMeals;
  Thursday: DailyMeals;
  Friday: DailyMeals;
  Saturday: DailyMeals;
  Sunday: DailyMeals;
};

export type GroceryItem = MealIngredient & { checked: boolean; instanceId?: string };
export type AppPrepTask = PrepTask & { completed: boolean; instanceId?: string };

type AppContextType = {
  weeklyPlan: WeeklyPlan;
  customMeals: MealRecipe[];
  groceries: GroceryItem[];
  prepTasks: AppPrepTask[];
  addMealToPlan: (day: keyof WeeklyPlan, mealType: keyof DailyMeals, recipe: MealRecipe) => void;
  removeMealFromPlan: (day: keyof WeeklyPlan, mealType: keyof DailyMeals, index: number) => void;
  toggleGrocery: (id: string) => void;
  toggleTask: (id: string) => void;
  clearPlan: () => void;
  addCustomGrocery: (name: string, category: 'produce' | 'protein' | 'pantry') => void;
  addCustomTask: (text: string, categoryId?: string) => void;
  removeCustomGrocery: (id: string) => void;
  removeCustomTask: (id: string) => void;
  addCustomMealRecipe: (recipe: MealRecipe) => void;
  removeCustomMealRecipe: (id: string) => void;
};

const createEmptyDay = (): DailyMeals => ({
  breakfast: [],
  lunch: [],
  dinner: [],
});

const DEFAULT_PLAN: WeeklyPlan = {
  Monday: createEmptyDay(),
  Tuesday: createEmptyDay(),
  Wednesday: createEmptyDay(),
  Thursday: createEmptyDay(),
  Friday: createEmptyDay(),
  Saturday: createEmptyDay(),
  Sunday: createEmptyDay(),
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan>(DEFAULT_PLAN);
  const [customMeals, setCustomMeals] = useState<MealRecipe[]>([]);
  const [groceries, setGroceries] = useState<GroceryItem[]>([]);
  const [prepTasks, setPrepTasks] = useState<AppPrepTask[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Database initialization and data loading
  useEffect(() => {
    let _db: SQLite.SQLiteDatabase | null = null;

    const initDb = async () => {
      try {
        // Open or create the database
        _db = await SQLite.openDatabaseAsync('mealprep.db');
        
        // Create tables if they don't exist
        await _db.execAsync(`
          CREATE TABLE IF NOT EXISTS AppState (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
          );
        `);

        // Load data
        const planResult = await _db.getFirstAsync<{value: string}>('SELECT value FROM AppState WHERE key = ?', ['weeklyPlan']);
        const customMealsResult = await _db.getFirstAsync<{value: string}>('SELECT value FROM AppState WHERE key = ?', ['customMeals']);
        const groceriesResult = await _db.getFirstAsync<{value: string}>('SELECT value FROM AppState WHERE key = ?', ['groceries']);
        const tasksResult = await _db.getFirstAsync<{value: string}>('SELECT value FROM AppState WHERE key = ?', ['prepTasks']);

        if (planResult) setWeeklyPlan(JSON.parse(planResult.value));
        if (customMealsResult) setCustomMeals(JSON.parse(customMealsResult.value));
        if (groceriesResult) setGroceries(JSON.parse(groceriesResult.value));
        if (tasksResult) setPrepTasks(JSON.parse(tasksResult.value));
      } catch (e) {
        console.error('Failed to initialize/load DB:', e);
      } finally {
        setIsLoaded(true);
      }
    };
    initDb();
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    
    const saveData = async () => {
      try {
        const db = await SQLite.openDatabaseAsync('mealprep.db');
        
        // Use standard SQLite parameterization for Expo SQLite Next
        await db.runAsync('INSERT OR REPLACE INTO AppState (key, value) VALUES (?, ?)', ['weeklyPlan', JSON.stringify(weeklyPlan)]);
        await db.runAsync('INSERT OR REPLACE INTO AppState (key, value) VALUES (?, ?)', ['customMeals', JSON.stringify(customMeals)]);
        await db.runAsync('INSERT OR REPLACE INTO AppState (key, value) VALUES (?, ?)', ['groceries', JSON.stringify(groceries)]);
        await db.runAsync('INSERT OR REPLACE INTO AppState (key, value) VALUES (?, ?)', ['prepTasks', JSON.stringify(prepTasks)]);
      } catch (e) {
        console.error('Failed to save data to DB:', e);
      }
    };
    saveData();
  }, [weeklyPlan, customMeals, groceries, prepTasks, isLoaded]);

  const addMealToPlan = (day: keyof WeeklyPlan, mealType: keyof DailyMeals, recipe: MealRecipe) => {
    const instanceId = `meal_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    setWeeklyPlan(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: [...prev[day][mealType], { ...recipe, instanceId }]
      }
    }));

    // Add ingredients to groceries
    setGroceries(prev => {
      const newGroceries = [...prev];
      recipe.ingredients.forEach(ing => {
        // Even if we have defaults, we push it with its instanceId
        const existing = newGroceries.find(g => g.name === ing.name && !g.instanceId);
        if (existing) return; // if it exists globally, leave it
        newGroceries.push({ ...ing, checked: false, id: ing.id + '_' + Date.now() + Math.random().toString(36).substr(2, 5), instanceId });
      });
      return newGroceries;
    });

    // Add tasks to prepTasks
    setPrepTasks(prev => {
      const newTasks = [...prev];
      recipe.prepTasks.forEach(pt => {
        const existing = newTasks.find(t => t.text === pt.text && !t.instanceId);
        if (existing) return;
        newTasks.push({ ...pt, completed: false, id: pt.id + '_' + Date.now() + Math.random().toString(36).substr(2, 5), instanceId });
      });
      return newTasks;
    });
  };

  const removeMealFromPlan = (day: keyof WeeklyPlan, mealType: keyof DailyMeals, index: number) => {
    let removedInstanceId: string | undefined;

    setWeeklyPlan(prev => {
      const newDay = { ...prev[day] };
      const currentList = [...newDay[mealType]];
      
      if (currentList[index]) {
        removedInstanceId = currentList[index].instanceId;
      }
      currentList.splice(index, 1);
      
      newDay[mealType] = currentList;
      return { ...prev, [day]: newDay };
    });

    // Auto-remove linked groceries and prep tasks
    if (removedInstanceId) {
      setGroceries(prev => prev.filter(g => g.instanceId !== removedInstanceId));
      setPrepTasks(prev => prev.filter(t => t.instanceId !== removedInstanceId));
    }
  };

  const toggleGrocery = (id: string) => {
    setGroceries(prev => prev.map(g => g.id === id ? { ...g, checked: !g.checked } : g));
  };

  const toggleTask = (id: string) => {
    setPrepTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const clearPlan = () => {
    setWeeklyPlan(DEFAULT_PLAN);
    setGroceries([]);
    setPrepTasks([]);
  };

  const addCustomGrocery = (name: string, category: 'produce' | 'protein' | 'pantry') => {
    setGroceries(prev => [...prev, {
      id: `custom_g_${Date.now()}`,
      name,
      category,
      checked: false
    }]);
  };

  const addCustomTask = (text: string, categoryId?: string) => {
    setPrepTasks(prev => [...prev, {
      id: `custom_pt_${Date.now()}`,
      text,
      categoryId,
      completed: false
    }]);
  };

  const removeCustomGrocery = (id: string) => {
    setGroceries(prev => prev.filter(g => g.id !== id));
  };

  const removeCustomTask = (id: string) => {
    setPrepTasks(prev => prev.filter(t => t.id !== id));
  };

  const addCustomMealRecipe = (recipe: MealRecipe) => {
    setCustomMeals(prev => [...prev, recipe]);
  };

  const removeCustomMealRecipe = (id: string) => {
    setCustomMeals(prev => prev.filter(m => m.id !== id));
  };

  return (
    <AppContext.Provider value={{
      weeklyPlan,
      customMeals,
      groceries,
      prepTasks,
      addMealToPlan,
      removeMealFromPlan,
      toggleGrocery,
      toggleTask,
      clearPlan,
      addCustomGrocery,
      addCustomTask,
      removeCustomGrocery,
      removeCustomTask,
      addCustomMealRecipe,
      removeCustomMealRecipe
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
