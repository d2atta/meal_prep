import { useState, useMemo } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Platform, SafeAreaView, TextInput } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppContext } from '@/context/AppContext';

const CATEGORIES = [
  { id: 'produce', name: 'Produce', color: '#BAFFC9' },
  { id: 'protein', name: 'Protein', color: '#FFB3BA' },
  { id: 'pantry', name: 'Pantry', color: '#FFDFBA' },
];

// A merged row representing one or more raw grocery items with the same name
type MergedGroceryItem = {
  name: string;
  category: 'produce' | 'protein' | 'pantry';
  count: number;
  checked: boolean;
  ids: string[]; // all raw item ids sharing this name
};

export default function PrepScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const {
    groceries,
    prepTasks,
    toggleGrocery,
    toggleTask,
    addCustomGrocery,
    addCustomTask,
    removeCustomGrocery,
    removeCustomTask,
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'shop' | 'prep'>('shop');
  const [newGroceryName, setNewGroceryName] = useState('');
  const [newGroceryCat, setNewGroceryCat] = useState<'produce' | 'protein' | 'pantry'>('produce');
  const [newTaskText, setNewTaskText] = useState('');

  // Group & merge groceries by name within each category
  const groupedGroceries = useMemo(() => {
    const byCategory: Record<string, MergedGroceryItem[]> = {
      produce: [],
      protein: [],
      pantry: [],
    };

    groceries.forEach(g => {
      const cat = g.category as 'produce' | 'protein' | 'pantry';
      if (!byCategory[cat]) return;

      const existing = byCategory[cat].find(
        m => m.name.toLowerCase() === g.name.toLowerCase()
      );

      if (existing) {
        existing.count += 1;
        existing.ids.push(g.id);
        // Row is unchecked if any instance is unchecked
        if (!g.checked) existing.checked = false;
      } else {
        byCategory[cat].push({
          name: g.name,
          category: cat,
          count: 1,
          checked: g.checked,
          ids: [g.id],
        });
      }
    });

    return byCategory;
  }, [groceries]);

  const handleAddGrocery = () => {
    if (!newGroceryName.trim()) return;
    addCustomGrocery(newGroceryName.trim(), newGroceryCat);
    setNewGroceryName('');
  };

  const handleAddTask = () => {
    if (!newTaskText.trim()) return;
    addCustomTask(newTaskText.trim(), 'pantry');
    setNewTaskText('');
  };

  // Toggle all raw items sharing this merged row
  const handleToggleMerged = (merged: MergedGroceryItem) => {
    merged.ids.forEach(id => toggleGrocery(id));
  };

  // Minus: remove one instance at a time; row disappears when all instances gone
  const handleDecrementOrRemove = (merged: MergedGroceryItem) => {
    const idToRemove = merged.ids[merged.ids.length - 1];
    removeCustomGrocery(idToRemove);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F5F7FA' }]}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>Prep Mode</ThemedText>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'shop' && styles.activeTab,
              activeTab === 'shop' && { backgroundColor: isDark ? '#333' : '#FFF' },
            ]}
            onPress={() => setActiveTab('shop')}
          >
            <ThemedText style={[styles.tabText, activeTab === 'shop' && styles.activeTabText]}>
              Shop ({groceries.filter(g => !g.checked).length})
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'prep' && styles.activeTab,
              activeTab === 'prep' && { backgroundColor: isDark ? '#333' : '#FFF' },
            ]}
            onPress={() => setActiveTab('prep')}
          >
            <ThemedText style={[styles.tabText, activeTab === 'prep' && styles.activeTabText]}>
              Prep ({prepTasks.filter(t => !t.completed).length})
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeTab === 'shop' ? (
          <View>
            {/* Add custom grocery form */}
            <View style={[styles.addForm, { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }]}>
              <View style={styles.formCategoryRow}>
                {CATEGORIES.map(cat => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.catBadge,
                      newGroceryCat === cat.id && { backgroundColor: cat.color + '40', borderColor: cat.color },
                    ]}
                    onPress={() => setNewGroceryCat(cat.id as 'produce' | 'protein' | 'pantry')}
                  >
                    <ThemedText style={{ fontSize: 12, fontWeight: newGroceryCat === cat.id ? '700' : '400' }}>
                      {cat.name}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.formInputRow}>
                <TextInput
                  style={[styles.input, { color: isDark ? '#FFF' : '#000', backgroundColor: isDark ? '#222' : '#F5F5F5' }]}
                  placeholder="Add custom ingredient..."
                  placeholderTextColor={isDark ? '#888' : '#AAA'}
                  value={newGroceryName}
                  onChangeText={setNewGroceryName}
                  onSubmitEditing={handleAddGrocery}
                />
                <TouchableOpacity
                  style={[styles.addBtn, { backgroundColor: CATEGORIES.find(c => c.id === newGroceryCat)?.color }]}
                  onPress={handleAddGrocery}
                >
                  <IconSymbol name="plus" size={24} color="#000" />
                </TouchableOpacity>
              </View>
            </View>

            {groceries.length === 0 && (
              <ThemedText style={styles.emptyState}>
                No groceries yet. Add items above or from Weekly Plan!
              </ThemedText>
            )}

            {CATEGORIES.map(category => {
              const items = groupedGroceries[category.id] || [];
              if (items.length === 0) return null;

              return (
                <View key={category.id} style={styles.categorySection}>
                  <View style={styles.categoryHeader}>
                    <View style={[styles.categoryColor, { backgroundColor: category.color }]} />
                    <ThemedText style={styles.categoryTitle}>{category.name}</ThemedText>
                  </View>

                  <View style={[styles.card, { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }]}>
                    {items.map((item, index) => (
                      <TouchableOpacity
                        key={item.name}
                        style={[
                          styles.row,
                          index < items.length - 1 && {
                            borderBottomWidth: 1,
                            borderBottomColor: isDark ? '#333' : '#F0F0F0',
                          },
                        ]}
                        onPress={() => handleToggleMerged(item)}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            item.checked && { backgroundColor: category.color, borderColor: category.color },
                          ]}
                        >
                          {item.checked && <IconSymbol name="chevron.right" size={14} color="#000" />}
                        </View>

                        <ThemedText style={[styles.itemText, item.checked && styles.completedText]}>
                          {item.name}
                        </ThemedText>

                        {/* Count badge — only shown when multiple meals share this ingredient */}
                        {item.count > 1 && (
                          <View style={[styles.countBadge, { backgroundColor: category.color + 'CC' }]}>
                            <ThemedText style={styles.countBadgeText}>×{item.count}</ThemedText>
                          </View>
                        )}

                        {/* Minus: decrements count, removes row when count reaches 0 */}
                        <TouchableOpacity
                          style={styles.deleteBtn}
                          onPress={() => handleDecrementOrRemove(item)}
                        >
                          <IconSymbol name="minus" size={16} color="#FF6B6B" />
                        </TouchableOpacity>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.prepSection}>
            {/* Add custom prep task form */}
            <View style={[styles.addForm, { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }]}>
              <View style={styles.formInputRow}>
                <TextInput
                  style={[styles.input, { color: isDark ? '#FFF' : '#000', backgroundColor: isDark ? '#222' : '#F5F5F5' }]}
                  placeholder="Add custom prep task..."
                  placeholderTextColor={isDark ? '#888' : '#AAA'}
                  value={newTaskText}
                  onChangeText={setNewTaskText}
                  onSubmitEditing={handleAddTask}
                />
                <TouchableOpacity
                  style={[styles.addBtn, { backgroundColor: isDark ? '#444' : '#E0E0E0' }]}
                  onPress={handleAddTask}
                >
                  <IconSymbol name="plus" size={24} color={isDark ? '#FFF' : '#000'} />
                </TouchableOpacity>
              </View>
            </View>

            <ThemedText style={styles.sectionDescription}>
              Complete these tasks beforehand to save hours during the week!
            </ThemedText>

            {prepTasks.length === 0 && (
              <ThemedText style={styles.emptyState}>
                No prep tasks. Add meals to see what you can prepare!
              </ThemedText>
            )}

            {prepTasks.map(task => {
              const cat = CATEGORIES.find(c => c.id === task.categoryId);
              const color = cat?.color || '#AAA';

              return (
                <TouchableOpacity
                  key={task.id}
                  style={[
                    styles.taskCard,
                    { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF', borderLeftColor: color },
                  ]}
                  onPress={() => toggleTask(task.id)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.largeCheckbox,
                      task.completed && { backgroundColor: color, borderColor: color },
                    ]}
                  >
                    {task.completed && <IconSymbol name="chevron.right" size={18} color="#000" />}
                  </View>
                  <ThemedText style={[styles.taskText, task.completed && styles.completedText]}>
                    {task.text}
                  </ThemedText>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => removeCustomTask(task.id)}>
                    <IconSymbol name="minus" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}

            {prepTasks.length > 0 && (
              <TouchableOpacity
                style={[styles.planCompleteBtn, { backgroundColor: isDark ? '#4CAF50' : '#10B981' }]}
              >
                <ThemedText style={styles.planCompleteText}>Finish Prep Day</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, paddingTop: Platform.OS === 'android' ? 25 : 0 },
  header: { paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 24 },
  headerTitle: { fontSize: 28, fontWeight: '800', marginBottom: 20 },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(150,150,150,0.1)',
    borderRadius: 16,
    padding: 4,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  activeTab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: { fontWeight: '600', opacity: 0.6 },
  activeTabText: { opacity: 1, fontWeight: '700' },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },

  addForm: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  formCategoryRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  catBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: '#DDD' },
  formInputRow: { flexDirection: 'row', gap: 12 },
  input: { flex: 1, height: 44, borderRadius: 12, paddingHorizontal: 16, fontSize: 16 },
  addBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  emptyState: { textAlign: 'center', marginVertical: 30, fontSize: 16, opacity: 0.6, paddingHorizontal: 20 },
  categorySection: { marginBottom: 24 },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, marginLeft: 4, gap: 8 },
  categoryColor: { width: 14, height: 14, borderRadius: 7 },
  categoryTitle: { fontSize: 18, fontWeight: '700' },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CCC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: { fontSize: 16, fontWeight: '500', flex: 1 },
  completedText: { textDecorationLine: 'line-through', opacity: 0.5 },

  // Badge shown when count > 1
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: { fontSize: 12, fontWeight: '700', color: '#000' },

  prepSection: { marginTop: 8 },
  sectionDescription: { fontSize: 15, opacity: 0.7, marginBottom: 20, textAlign: 'center', paddingHorizontal: 10 },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 16,
  },
  largeCheckbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#CCC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskText: { fontSize: 16, fontWeight: '600', flex: 1, lineHeight: 22 },
  planCompleteBtn: { marginTop: 20, padding: 18, borderRadius: 16, alignItems: 'center' },
  planCompleteText: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  deleteBtn: { padding: 4, opacity: 0.8 },
});
