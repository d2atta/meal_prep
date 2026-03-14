import { useState, useMemo } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Platform, SafeAreaView, Modal, TextInput } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppContext, DailyMeals, WeeklyPlan } from '@/context/AppContext';
import { BENGALI_MEALS, MealRecipe } from '@/constants/bengali-meals';

const DAYS: { name: keyof WeeklyPlan; color: string }[] = [
  { name: 'Monday', color: '#FFB3BA' },
  { name: 'Tuesday', color: '#FFDFBA' },
  { name: 'Wednesday', color: '#FFFFBA' },
  { name: 'Thursday', color: '#BAFFC9' },
  { name: 'Friday', color: '#BAE1FF' },
  { name: 'Saturday', color: '#D0BAFF' },
  { name: 'Sunday', color: '#FFBAF3' },
];

const MEAL_TYPES: { id: keyof DailyMeals; name: string; icon: any }[] = [
  { id: 'breakfast', name: 'Breakfast', icon: 'sunrise.fill' },
  { id: 'lunch', name: 'Lunch', icon: 'sun.max.fill' },
  { id: 'dinner', name: 'Dinner', icon: 'moon.fill' },
];

export default function MealPlanScreen() {
  const colorScheme = useColorScheme();
  const { weeklyPlan, customMeals, addMealToPlan, removeMealFromPlan, clearPlan } = useAppContext();
  const [expandedDay, setExpandedDay] = useState<keyof WeeklyPlan>('Monday');

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [addingToDay, setAddingToDay] = useState<{ day: keyof WeeklyPlan; type: keyof DailyMeals } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const isDark = colorScheme === 'dark';

  const filteredMeals = useMemo(() => {
    const allMeals = [...customMeals, ...BENGALI_MEALS];
    return allMeals.filter(meal => 
      meal.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, customMeals]);

  const openAddModal = (day: keyof WeeklyPlan, type: keyof DailyMeals) => {
    setAddingToDay({ day, type });
    setIsModalVisible(true);
  };

  const selectMeal = (recipe: MealRecipe) => {
    if (addingToDay) {
      addMealToPlan(addingToDay.day, addingToDay.type, recipe);
    }
    setIsModalVisible(false);
    setSearchQuery('');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F5F7FA' }]}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>Weekly Plan</ThemedText>
        <TouchableOpacity style={styles.resetButton} onPress={clearPlan}>
          <ThemedText style={styles.resetButtonText}>Reset</ThemedText>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {DAYS.map((day) => {
          const isExpanded = expandedDay === day.name;
          const dayPlan = weeklyPlan[day.name] || {};

          return (
            <View
              key={day.name}
              style={[
                styles.dayCard,
                { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' },
                isExpanded && styles.dayCardExpanded
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setExpandedDay(isExpanded ? null as any : day.name)}
                style={styles.dayHeader}
              >
                <View style={styles.dayHeaderLeft}>
                  <View style={[styles.colorIndicator, { backgroundColor: day.color }]} />
                  <ThemedText type="subtitle" style={styles.dayTitle}>{day.name}</ThemedText>
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.mealContainer}>
                  {MEAL_TYPES.map((meal) => {
                    const currentMeals = dayPlan[meal.id] || [];
                    return (
                      <View key={meal.id} style={[styles.mealItem, { backgroundColor: isDark ? '#2C2C2C' : `${day.color}33` }]}>
                        <View style={styles.mealHeaderRow}>
                          <View style={styles.mealHeader}>
                            <IconSymbol name={meal.icon} size={16} color={isDark ? '#FFF' : '#555'} />
                            <ThemedText style={styles.mealName}>{meal.name}</ThemedText>
                          </View>
                        </View>

                        {currentMeals.map((currentMeal, index) => (
                          <View key={index} style={styles.mealFoodRow}>
                            <ThemedText style={styles.mealFood}>{currentMeal.name}</ThemedText>
                            <TouchableOpacity onPress={() => removeMealFromPlan(day.name, meal.id, index)} style={{ padding: 4 }}>
                              <IconSymbol name="minus" size={20} color="#FF6B6B" />
                            </TouchableOpacity>
                          </View>
                        ))}

                        <TouchableOpacity
                          style={styles.addMealAction}
                          onPress={() => openAddModal(day.name, meal.id)}
                        >
                          <ThemedText style={{ color: isDark ? '#AAA' : '#666', fontStyle: 'italic', paddingLeft: 24, marginTop: currentMeals.length > 0 ? 8 : 0 }}>
                            + Add dish
                          </ThemedText>
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Modal for selecting Bengali Meals */}
      <Modal visible={isModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsModalVisible(false)}>
        <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F5F7FA' }]}>
          <View style={styles.modalHeader}>
            <ThemedText type="title">Select a Meal</ThemedText>
            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
              <ThemedText style={{ color: '#007AFF', fontSize: 16 }}>Close</ThemedText>
            </TouchableOpacity>
          </View>
          
          <View style={[styles.searchContainer, { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }]}>
            <IconSymbol name="magnifyingglass" size={20} color={isDark ? '#AAA' : '#666'} />
            <TextInput
              style={[styles.searchInput, { color: isDark ? '#FFF' : '#333' }]}
              placeholder="Search meals..."
              placeholderTextColor={isDark ? '#666' : '#999'}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
            />
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {filteredMeals.map((recipe) => (
              <TouchableOpacity
                key={recipe.id}
                style={[styles.recipeCard, { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }]}
                onPress={() => selectMeal(recipe)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemedText style={styles.recipeName}>{recipe.name}</ThemedText>
                  {recipe.id.startsWith('custom_') && (
                    <View style={{ backgroundColor: '#34C75920', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                      <ThemedText style={{ color: '#34C759', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>User</ThemedText>
                    </View>
                  )}
                </View>
                <ThemedText style={styles.recipeSub}>
                  {recipe.ingredients.length} ingredients • {recipe.prepTasks.length} prep tasks
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, paddingTop: Platform.OS === 'android' ? 25 : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 20 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  resetButton: { backgroundColor: '#FF3B3015', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  resetButtonText: { color: '#FF3B30', fontWeight: '700', fontSize: 14 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  dayCard: { borderRadius: 20, marginBottom: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  dayCardExpanded: { paddingBottom: 20 },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorIndicator: { width: 12, height: 12, borderRadius: 6 },
  dayTitle: { fontSize: 18, fontWeight: '700' },
  mealContainer: { marginTop: 20, gap: 10 },
  mealItem: { padding: 14, borderRadius: 12 },
  mealHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  mealHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mealName: { fontSize: 14, fontWeight: '600', opacity: 0.8 },
  mealFoodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  mealFood: { fontSize: 16, fontWeight: '500', paddingLeft: 24, flex: 1 },
  addMealAction: { paddingVertical: 4 },

  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', margin: 16, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  searchInput: { flex: 1, fontSize: 16, fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto' },
  modalContent: { padding: 16, paddingTop: 0, gap: 12 },
  recipeCard: { padding: 16, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  recipeName: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  recipeSub: { fontSize: 14, color: '#888' }
});
