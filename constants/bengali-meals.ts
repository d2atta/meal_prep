export type MealIngredient = {
  id: string;
  name: string;
  category: 'produce' | 'protein' | 'pantry';
};

export type PrepTask = {
  id: string;
  text: string;
  categoryId?: string; // e.g. produce, protein
};

export type MealRecipe = {
  id: string;
  name: string;
  category: 'breakfast' | 'lunch' | 'dinner';
  ingredients: MealIngredient[];
  prepTasks: PrepTask[];
};

export const BENGALI_MEALS: MealRecipe[] = [
  {
    id: 'm1',
    name: 'Aloo Posto',
    category: 'lunch',
    ingredients: [
      { id: 'i1_1', name: 'potatoes', category: 'produce' },
      { id: 'i1_2', name: 'poppy seeds', category: 'pantry' },
      { id: 'i1_3', name: 'green chillies', category: 'produce' },
      { id: 'i1_4', name: 'mustard oil', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt1_1', text: 'Peel and cube potatoes', categoryId: 'produce' },
      { id: 'pt1_2', text: 'Dry grind poppy seeds', categoryId: 'pantry' },
    ],
  },
  {
    id: 'm2',
    name: 'Macher Jhol',
    category: 'lunch',
    ingredients: [
      { id: 'i2_1', name: 'ruhi fish', category: 'protein' },
      { id: 'i2_2', name: 'potatoes', category: 'produce' },
      { id: 'i2_3', name: 'turmeric powder', category: 'pantry' },
      { id: 'i2_4', name: 'cumin powder', category: 'pantry' },
      { id: 'i2_5', name: 'mustard oil', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt2_1', text: 'Clean and marinate fish with turmeric and salt', categoryId: 'protein' },
    ],
  },
  {
    id: 'm3',
    name: 'Cholar Dal',
    category: 'breakfast',
    ingredients: [
      { id: 'i3_1', name: 'chana dal', category: 'pantry' },
      { id: 'i3_2', name: 'coconut', category: 'produce' },
      { id: 'i3_3', name: 'ginger', category: 'produce' },
      { id: 'i3_4', name: 'ghee', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt3_1', text: 'Soak chana dal overnight', categoryId: 'pantry' },
      { id: 'pt3_2', text: 'Slice and fry coconut pieces', categoryId: 'produce' },
    ],
  },
  {
    id: 'm4',
    name: 'Shorshe Ilish',
    category: 'lunch',
    ingredients: [
      { id: 'i4_1', name: 'hilsa fish', category: 'protein' },
      { id: 'i4_2', name: 'mustard seeds', category: 'pantry' },
      { id: 'i4_3', name: 'green chillies', category: 'produce' },
      { id: 'i4_4', name: 'mustard oil', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt4_1', text: 'Soak and grind mustard seeds', categoryId: 'pantry' },
      { id: 'pt4_2', text: 'Clean and marinate hilsa fish', categoryId: 'protein' },
    ],
  },
  {
    id: 'm5',
    name: 'Luchi & Alur Dom',
    category: 'breakfast',
    ingredients: [
      { id: 'i5_1', name: 'maida flour', category: 'pantry' },
      { id: 'i5_2', name: 'potatoes', category: 'produce' },
      { id: 'i5_3', name: 'tomatoes', category: 'produce' },
      { id: 'i5_4', name: 'ginger paste', category: 'pantry' },
      { id: 'i5_5', name: 'refined oil', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt5_1', text: 'Boil baby potatoes', categoryId: 'produce' },
      { id: 'pt5_2', text: 'Knead dough for luchi', categoryId: 'pantry' },
    ],
  },
  {
    id: 'm6',
    name: 'Doi Maach',
    category: 'dinner',
    ingredients: [
      { id: 'i6_1', name: 'rohu fish', category: 'protein' },
      { id: 'i6_2', name: 'yogurt', category: 'produce' },
      { id: 'i6_3', name: 'onions', category: 'produce' },
      { id: 'i6_4', name: 'garam masala', category: 'pantry' },
      { id: 'i6_5', name: 'mustard oil', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt6_1', text: 'Marinate fish in yogurt', categoryId: 'protein' },
      { id: 'pt6_2', text: 'Make onion paste for gravy', categoryId: 'produce' },
    ],
  },
  {
    id: 'm7',
    name: 'Mutton Kosha',
    category: 'dinner',
    ingredients: [
      { id: 'i7_1', name: 'mutton', category: 'protein' },
      { id: 'i7_2', name: 'onions', category: 'produce' },
      { id: 'i7_3', name: 'potatoes', category: 'produce' },
      { id: 'i7_4', name: 'ginger-garlic paste', category: 'pantry' },
      { id: 'i7_5', name: 'mustard oil', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt7_1', text: 'Marinate mutton overnight with yogurt and spices', categoryId: 'protein' },
      { id: 'pt7_2', text: 'Slice onions in bulk', categoryId: 'produce' },
    ],
  },
  {
    id: 'm8',
    name: 'Mixed Veg Ghonto',
    category: 'dinner',
    ingredients: [
      { id: 'i8_1', name: 'pumpkin', category: 'produce' },
      { id: 'i8_2', name: 'eggplant', category: 'produce' },
      { id: 'i8_3', name: 'ridge gourd', category: 'produce' },
      { id: 'i8_4', name: 'panch phoron', category: 'pantry' },
      { id: 'i8_5', name: 'mustard oil', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt8_1', text: 'Chop all vegetables', categoryId: 'produce' },
    ],
  },
  {
    id: 'm9',
    name: 'Muesli with Milk',
    category: 'breakfast',
    ingredients: [
      { id: 'i9_1', name: 'muesli', category: 'pantry' },
      { id: 'i9_2', name: 'milk', category: 'protein' },
      { id: 'i9_3', name: 'almonds', category: 'pantry' },
    ],
    prepTasks: [],
  },
  {
    id: 'm10',
    name: 'Dosa',
    category: 'breakfast',
    ingredients: [
      { id: 'i10_1', name: 'dosa batter', category: 'pantry' },
      { id: 'i10_2', name: 'ghee', category: 'pantry' },
      { id: 'i10_3', name: 'coconut', category: 'produce' },
    ],
    prepTasks: [
      { id: 'pt10_1', text: 'Ferment dosa batter overnight', categoryId: 'pantry' },
    ],
  },
  {
    id: 'm11',
    name: 'Idli',
    category: 'breakfast',
    ingredients: [
      { id: 'i11_1', name: 'idli batter', category: 'pantry' },
      { id: 'i11_2', name: 'toor dal', category: 'pantry' },
      { id: 'i11_3', name: 'sambar masala', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt11_1', text: 'Ferment idli batter overnight', categoryId: 'pantry' },
    ],
  },
  {
    id: 'm12',
    name: 'Uthapam',
    category: 'breakfast',
    ingredients: [
      { id: 'i12_1', name: 'dosa batter', category: 'pantry' },
      { id: 'i12_2', name: 'onions', category: 'produce' },
      { id: 'i12_3', name: 'tomatoes', category: 'produce' },
      { id: 'i12_4', name: 'green chillies', category: 'produce' },
    ],
    prepTasks: [
      { id: 'pt12_1', text: 'Finely chop onions and tomatoes for topping', categoryId: 'produce' },
    ],
  },
  {
    id: 'm13',
    name: 'Chicken Nuggets',
    category: 'breakfast',
    ingredients: [
      { id: 'i13_1', name: 'chicken nuggets', category: 'protein' },
      { id: 'i13_2', name: 'cooking oil', category: 'pantry' },
      { id: 'i13_3', name: 'ketchup', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt13_1', text: 'Defrost nuggets if necessary', categoryId: 'protein' },
    ],
  },
  {
    id: 'm14',
    name: 'Bread and Jam',
    category: 'breakfast',
    ingredients: [
      { id: 'i14_1', name: 'bread', category: 'pantry' },
      { id: 'i14_2', name: 'jam', category: 'pantry' },
      { id: 'i14_3', name: 'butter', category: 'pantry' },
    ],
    prepTasks: [],
  },
  {
    id: 'm15',
    name: 'Poha',
    category: 'breakfast',
    ingredients: [
      { id: 'i15_1', name: 'poha', category: 'pantry' },
      { id: 'i15_2', name: 'peanuts', category: 'pantry' },
      { id: 'i15_3', name: 'onions', category: 'produce' },
      { id: 'i15_4', name: 'curry leaves', category: 'produce' },
      { id: 'i15_5', name: 'mustard seeds', category: 'pantry' },
    ],
    prepTasks: [
      { id: 'pt15_1', text: 'Roast peanuts', categoryId: 'pantry' },
    ],
  },
  {
    id: 'm16',
    name: 'Maggi Noodles',
    category: 'breakfast',
    ingredients: [
      { id: 'i16_1', name: 'maggi noodles', category: 'pantry' },
      { id: 'i16_2', name: 'mixed vegetables', category: 'produce' },
    ],
    prepTasks: [],
  },
  {
    id: 'm17',
    name: 'Pancakes',
    category: 'breakfast',
    ingredients: [
      { id: 'i17_1', name: 'flour', category: 'pantry' },
      { id: 'i17_2', name: 'milk', category: 'protein' },
      { id: 'i17_3', name: 'eggs', category: 'protein' },
      { id: 'i17_4', name: 'maple syrup', category: 'pantry' },
      { id: 'i17_5', name: 'butter', category: 'pantry' },
    ],
    prepTasks: [],
  },
];
