import { Injectable } from '@angular/core';
import {
  BarState,
  CocktailRecipe,
  Ingredient,
  IngredientCategory,
} from '../models/bar.models';
import {
  CURRENT_SCHEMA_VERSION,
  STARTER_INGREDIENTS,
  STARTER_RECIPES,
} from '../data/starter-data';

const STORAGE_KEY = 'home_bar_manager_state_v1';
const VALID_CATEGORIES = new Set<IngredientCategory>([
  'base-spirit',
  'liqueur',
  'bitters-syrup',
  'mixer-garnish',
]);

const V1_TO_V2_ID_MAP: Record<string, string> = {
  tequila: 'blanco-tequila',
  'herbal-liqueur': 'green-chartreuse',
  'heavy-cream': 'whipping-cream',
};

@Injectable({ providedIn: 'root' })
export class BarStorageService {
  load(): BarState | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw);
      return this.validateAndNormalize(parsed, true);
    } catch {
      return null;
    }
  }

  save(state: BarState): void {
    try {
      const payload: BarState = {
        ...state,
        version: CURRENT_SCHEMA_VERSION,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.error('Failed to save bar state to localStorage:', error);
    }
  }

  serialize(state: BarState): string {
    return JSON.stringify(
      {
        ...state,
        version: CURRENT_SCHEMA_VERSION,
      },
      null,
      2
    );
  }

  parseImport(jsonText: string): BarState {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new Error('The selected file is not valid JSON.');
    }
    const normalized = this.validateAndNormalize(parsed, false);
    if (!normalized) {
      throw new Error(
        'JSON does not match the expected bar backup structure (ingredients, inventoryIds, recipes).'
      );
    }
    return normalized;
  }

  private validateAndNormalize(
    data: unknown,
    autoMergeNewStarterRecipes: boolean
  ): BarState | null {
    if (!data || typeof data !== 'object') {
      return null;
    }
    const candidate = data as Partial<BarState>;
    if (
      !Array.isArray(candidate.ingredients) ||
      !Array.isArray(candidate.inventoryIds) ||
      !Array.isArray(candidate.recipes)
    ) {
      return null;
    }

    const sourceVersion =
      typeof candidate.version === 'number' ? candidate.version : 1;
    const hasLegacyIds = candidate.ingredients.some(
      (item) =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        item.id.trim() in V1_TO_V2_ID_MAP
    );
    const shouldMigrateV1 = sourceVersion < 3 || hasLegacyIds;
    const shouldMergeStarterUpdates =
      autoMergeNewStarterRecipes && sourceVersion < CURRENT_SCHEMA_VERSION;

    const mapId = (id: string): string =>
      shouldMigrateV1 ? (V1_TO_V2_ID_MAP[id] ?? id) : id;

    const ingredientById = new Map<string, Ingredient>();
    for (const item of candidate.ingredients) {
      if (
        !item ||
        typeof item.id !== 'string' ||
        item.id.trim().length === 0 ||
        typeof item.name !== 'string' ||
        item.name.trim().length === 0 ||
        !VALID_CATEGORIES.has(item.category)
      ) {
        continue;
      }

      const rawId = item.id.trim();
      const mappedId = mapId(rawId);

      if (shouldMigrateV1 && rawId !== mappedId) {
        const starterMatch = STARTER_INGREDIENTS.find((s) => s.id === mappedId);
        if (starterMatch) {
          ingredientById.set(mappedId, structuredClone(starterMatch));
          continue;
        }
      }

      ingredientById.set(mappedId, {
        id: mappedId,
        name: item.name.trim(),
        category:
          shouldMigrateV1 && mappedId === 'prosecco'
            ? 'liqueur'
            : item.category,
        aliases: Array.isArray(item.aliases)
          ? item.aliases.map((a) => String(a).trim()).filter(Boolean)
          : [],
        isPantryStaple: Boolean(item.isPantryStaple),
      });
    }

    // Merge newly added starter ingredients when upgrading an existing non-blank bar
    if ((shouldMigrateV1 || shouldMergeStarterUpdates) && ingredientById.size > 0) {
      for (const starterIng of STARTER_INGREDIENTS) {
        if (!ingredientById.has(starterIng.id)) {
          ingredientById.set(starterIng.id, structuredClone(starterIng));
        }
      }
    }

    const ingredients = Array.from(ingredientById.values());
    const validIngredientIds = new Set(ingredients.map((i) => i.id));

    const inventoryIds = Array.from(
      new Set(
        candidate.inventoryIds
          .filter((id): id is string => typeof id === 'string')
          .map((id) => mapId(id))
          .filter((id) => validIngredientIds.has(id))
      )
    );

    const recipes: CocktailRecipe[] = candidate.recipes
      .filter(
        (recipe): recipe is CocktailRecipe =>
          Boolean(recipe) &&
          typeof recipe.id === 'string' &&
          recipe.id.trim().length > 0 &&
          typeof recipe.name === 'string' &&
          recipe.name.trim().length > 0 &&
          Array.isArray(recipe.ingredients)
      )
      .map((recipe) => {
        const recipeId = recipe.id.trim();
        return {
          id: recipeId,
          name: recipe.name.trim(),
          description: recipe.description?.trim() || undefined,
          glassware: recipe.glassware?.trim() || undefined,
          method: recipe.method?.trim() || undefined,
          tags: Array.isArray(recipe.tags)
            ? recipe.tags.map((t) => String(t).trim()).filter(Boolean)
            : [],
          ingredients: recipe.ingredients
            .filter((ing) => Boolean(ing) && typeof ing.ingredientId === 'string')
            .map((ing) => {
              const rawIngId = ing.ingredientId.trim();
              const migratedId =
                shouldMigrateV1 &&
                recipeId === 'vieux-carre' &&
                rawIngId === 'herbal-liqueur'
                  ? 'benedictine'
                  : mapId(rawIngId);
              return {
                ingredientId: migratedId,
                amount: String(ing.amount ?? '').trim() || 'to taste',
                optional: Boolean(ing.optional),
              };
            })
            .filter((ing) => validIngredientIds.has(ing.ingredientId)),
          instructions: String(recipe.instructions ?? '').trim(),
          notes: recipe.notes?.trim() || undefined,
        };
      });

    // Non-destructively add newly curated starter recipes on schema upgrades
    if (shouldMergeStarterUpdates && recipes.length > 0) {
      const existingIds = new Set(recipes.map((r) => r.id));
      for (const starterRecipe of STARTER_RECIPES) {
        if (
          !existingIds.has(starterRecipe.id) &&
          starterRecipe.ingredients.every((i) =>
            validIngredientIds.has(i.ingredientId)
          )
        ) {
          recipes.push(structuredClone(starterRecipe));
        }
      }
    }

    const validRecipeIds = new Set(recipes.map((r) => r.id));
    const ratings: Record<string, number> = {};
    if (
      candidate.ratings &&
      typeof candidate.ratings === 'object' &&
      !Array.isArray(candidate.ratings)
    ) {
      for (const [recipeId, rawScore] of Object.entries(candidate.ratings)) {
        if (!validRecipeIds.has(recipeId)) continue;
        const num = Number(rawScore);
        if (Number.isFinite(num)) {
          ratings[recipeId] = Math.max(0, Math.min(10, Math.round(num)));
        }
      }
    }

    const updatedAt =
      typeof candidate.updatedAt === 'string' &&
      !Number.isNaN(Date.parse(candidate.updatedAt))
        ? candidate.updatedAt
        : undefined;

    return {
      version: CURRENT_SCHEMA_VERSION,
      ingredients,
      inventoryIds,
      recipes,
      ratings,
      updatedAt,
    };
  }
}
