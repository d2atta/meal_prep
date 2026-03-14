import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Platform, SafeAreaView, TextInput } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppContext } from '@/context/AppContext';
import { MealRecipe, MealIngredient, PrepTask } from '@/constants/bengali-meals';

export default function CreateScreen() {
  const colorScheme = useColorScheme();
  const { customMeals, addCustomMealRecipe, removeCustomMealRecipe } = useAppContext();
  const isDark = colorScheme === 'dark';

  const [name, setName] = useState('');
  const [category, setCategory] = useState<'breakfast' | 'lunch' | 'dinner'>('lunch');
  
  const [ingredients, setIngredients] = useState<{ name: string; category: MealIngredient['category'] }[]>([]);
  const [newIngredient, setNewIngredient] = useState('');
  const [newIngCategory, setNewIngCategory] = useState<MealIngredient['category']>('produce');

  const [prepTasks, setPrepTasks] = useState<{ text: string }[]>([]);
  const [newTask, setNewTask] = useState('');

  const handleAddIngredient = () => {
    if (!newIngredient.trim()) return;
    setIngredients([...ingredients, { name: newIngredient.trim(), category: newIngCategory }]);
    setNewIngredient('');
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleAddTask = () => {
    if (!newTask.trim()) return;
    setPrepTasks([...prepTasks, { text: newTask.trim() }]);
    setNewTask('');
  };

  const handleRemoveTask = (index: number) => {
    setPrepTasks(prepTasks.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const newMeal: MealRecipe = {
      id: `custom_meal_${Date.now()}`,
      name: name.trim(),
      category: category,
      ingredients: ingredients.map((ing, i) => ({ id: `ci_${Date.now()}_${i}`, name: ing.name, category: ing.category })),
      prepTasks: prepTasks.map((pt, i) => ({ id: `cpt_${Date.now()}_${i}`, text: pt.text }))
    };
    addCustomMealRecipe(newMeal);
    
    // Reset form
    setName('');
    setCategory('lunch');
    setIngredients([]);
    setPrepTasks([]);
    alert('Meal saved successfully!');
  };

  const isFormValid = name.trim().length > 0 && ingredients.length > 0;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F5F7FA' }]}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>Create Meal</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} automaticallyAdjustKeyboardInsets={true}>
        
        {/* Name and Type */}
        <View style={styles.section}>
          <ThemedText style={styles.label}>Meal Name</ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: isDark ? '#1E1E1E' : '#FFF', color: isDark ? '#FFF' : '#333' }]}
            placeholder="e.g. Chicken Biryani"
            placeholderTextColor={isDark ? '#888' : '#999'}
            value={name}
            onChangeText={setName}
          />
          
          <ThemedText style={[styles.label, { marginTop: 16 }]}>Meal Slot</ThemedText>
          <View style={styles.row}>
            {(['breakfast', 'lunch', 'dinner'] as const).map(c => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.segmentButton,
                  { backgroundColor: isDark ? '#1E1E1E' : '#FFF' },
                  category === c && styles.segmentActive
                ]}
                onPress={() => setCategory(c)}
              >
                <ThemedText style={{ color: category === c ? '#FFF' : (isDark ? '#AAA' : '#666'), textTransform: 'capitalize', fontWeight: '600' }}>
                  {c}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Ingredients */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.label}>Ingredients ({ingredients.length})</ThemedText>
          </View>
          
          {ingredients.map((ing, i) => (
            <View key={i} style={[styles.listItem, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
              <View>
                <ThemedText style={{ fontWeight: '600' }}>{ing.name}</ThemedText>
                <ThemedText style={{ fontSize: 12, color: '#888', textTransform: 'capitalize' }}>{ing.category}</ThemedText>
              </View>
              <TouchableOpacity onPress={() => handleRemoveIngredient(i)}>
                <IconSymbol name="minus" size={20} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          ))}

          <View style={[styles.addInline, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
            <TextInput
              style={[styles.inputInline, { color: isDark ? '#FFF' : '#333' }]}
              placeholder="Add ingredient..."
              placeholderTextColor={isDark ? '#888' : '#999'}
              value={newIngredient}
              onChangeText={setNewIngredient}
              onSubmitEditing={handleAddIngredient}
            />
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['produce', 'protein', 'pantry'] as const).map(c => (
                <TouchableOpacity
                  key={c}
                  style={[styles.miniBadge, newIngCategory === c && styles.miniBadgeActive]}
                  onPress={() => setNewIngCategory(c)}
                >
                  <ThemedText style={{ fontSize: 10, color: newIngCategory === c ? '#FFF' : '#888', textTransform: 'uppercase' }}>{c}</ThemedText>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={handleAddIngredient} style={styles.addBtn}>
              <IconSymbol name="plus" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Prep Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.label}>Prep Instructions ({prepTasks.length})</ThemedText>
          </View>
          
          {prepTasks.map((task, i) => (
            <View key={i} style={[styles.listItem, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <ThemedText style={{ fontSize: 14 }}>{task.text}</ThemedText>
              </View>
              <TouchableOpacity onPress={() => handleRemoveTask(i)}>
                <IconSymbol name="minus" size={20} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          ))}

          <View style={[styles.addInline, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
            <TextInput
              style={[styles.inputInline, { color: isDark ? '#FFF' : '#333' }]}
              placeholder="e.g. Marinate chicken..."
              placeholderTextColor={isDark ? '#888' : '#999'}
              value={newTask}
              onChangeText={setNewTask}
              onSubmitEditing={handleAddTask}
            />
            <TouchableOpacity onPress={handleAddTask} style={styles.addBtn}>
              <ThemedText style={{ color: '#FFF', fontWeight: '600', fontSize: 14, paddingHorizontal: 10 }}>Add Step</ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, !isFormValid && styles.saveButtonDisabled]} 
          onPress={handleSave}
          disabled={!isFormValid}
        >
          <ThemedText style={styles.saveButtonText}>Save Custom Meal</ThemedText>
        </TouchableOpacity>

        {customMeals.length > 0 && (
          <View style={[styles.section, { marginTop: 40 }]}>
            <View style={styles.sectionHeader}>
              <ThemedText style={styles.label}>My Saved Meals ({customMeals.length})</ThemedText>
            </View>
            {customMeals.map(meal => (
              <View key={meal.id} style={[styles.listItem, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <ThemedText style={{ fontWeight: '600' }}>{meal.name}</ThemedText>
                  <ThemedText style={{ fontSize: 12, color: '#888', textTransform: 'capitalize' }}>
                    {meal.category} • {meal.ingredients.length} ingredients
                  </ThemedText>
                </View>
                <TouchableOpacity onPress={() => removeCustomMealRecipe(meal.id)} style={{ padding: 4 }}>
                  <IconSymbol name="minus" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, paddingTop: Platform.OS === 'android' ? 25 : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 20 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 60 },
  
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 8 },
  label: { fontSize: 15, fontWeight: '700', marginBottom: 8, opacity: 0.8 },
  
  input: { padding: 16, borderRadius: 12, fontSize: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  
  row: { flexDirection: 'row', gap: 8 },
  segmentButton: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  segmentActive: { backgroundColor: '#007AFF' },
  
  listItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 10, marginBottom: 8 },
  
  addInline: { padding: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  inputInline: { flex: 1, fontSize: 15, padding: 0 },
  miniBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(150,150,150,0.1)' },
  miniBadgeActive: { backgroundColor: '#34C759' },
  addBtn: { backgroundColor: '#007AFF', padding: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  
  saveButton: { backgroundColor: '#007AFF', padding: 18, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  saveButtonDisabled: { backgroundColor: '#A0CFFF' },
  saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' }
});
