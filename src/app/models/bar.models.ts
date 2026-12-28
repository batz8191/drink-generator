export type IngredientCategory =
  | 'base-spirit'
  | 'liqueur'
  | 'bitters-syrup'
  | 'mixer-garnish';

export interface CategoryMeta {
  id: IngredientCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const INGREDIENT_CATEGORIES: CategoryMeta[] = [
  {
    id: 'base-spirit',
    label: 'Base Spirits',
    shortLabel: 'Spirits',
    description:
      'Whiskey, scotch, gin, rum, blanco & reposado tequila, mezcal, vodka, cognac, and absinthe',
  },
  {
    id: 'liqueur',
    label: 'Liqueurs, Wines & Fortifieds',
    shortLabel: 'Liqueurs & Wines',
    description:
      'Chartreuse, Bénédictine, Drambuie, amari, fruit & cocoa liqueurs, vermouth, claret, sake, and mead',
  },
  {
    id: 'bitters-syrup',
    label: 'Bitters, Syrups & Extracts',
    shortLabel: 'Bitters & Syrups',
    description:
      'Aromatic & orange bitters, simple, agave, honey, orgeat, grenadine, and vanilla extract',
  },
  {
    id: 'mixer-garnish',
    label: 'Mixers, Dairy, Fruit & Garnishes',
    shortLabel: 'Mixers & Pantry',
    description:
      'Fresh citrus, juices, sodas, coffee, milk, cream, ice cream, fruit, savory sauces, and garnishes',
  },
];

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategory;
  aliases: string[];
  isPantryStaple?: boolean;
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: string;
  optional?: boolean;
}

export interface CocktailRecipe {
  id: string;
  name: string;
  description?: string;
  glassware?: string;
  method?: string;
  tags: string[];
  ingredients: RecipeIngredient[];
  instructions: string;
  notes?: string;
}

export interface BarState {
  version: number;
  ingredients: Ingredient[];
  inventoryIds: string[];
  recipes: CocktailRecipe[];
  ratings?: Record<string, number>;
  updatedAt?: string;
}

export interface EvaluatedRecipe {
  recipe: CocktailRecipe;
  canMake: boolean;
  missingRequiredIds: string[];
  missingOptionalIds: string[];
  matchedRequiredCount: number;
  totalRequiredCount: number;
  rating: number | null;
}

export interface BottleRecommendation {
  ingredient: Ingredient;
  immediateUnlocks: CocktailRecipe[];
  partialProgressDrinks: CocktailRecipe[];
  totalRecipesUsing: number;
}
