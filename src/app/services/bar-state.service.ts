import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  BarState,
  BottleRecommendation,
  CocktailRecipe,
  EvaluatedRecipe,
  Ingredient,
  IngredientCategory,
} from '../models/bar.models';
import {
  STARTER_INGREDIENTS,
  STARTER_RECIPES,
  createBlankBarState,
  createStarterBarState,
} from '../data/starter-data';
import { BarStorageService } from './bar-storage.service';

@Injectable({ providedIn: 'root' })
export class BarStateService {
  private readonly storage = inject(BarStorageService);

  private readonly state = signal<BarState>(
    this.storage.load() ?? createStarterBarState()
  );

  /** Incremented only on local user edits (not remote pulls) so auto-sync avoids loops */
  readonly localRevision = signal(0);

  readonly updatedAt = computed(() => this.state().updatedAt ?? null);

  readonly ingredients = computed(() =>
    [...this.state().ingredients].sort((a, b) => a.name.localeCompare(b.name))
  );

  readonly inventoryIdSet = computed(() => new Set(this.state().inventoryIds));

  readonly inventoryCount = computed(() => this.state().inventoryIds.length);

  readonly recipes = computed(() =>
    [...this.state().recipes].sort((a, b) => a.name.localeCompare(b.name))
  );

  readonly ingredientMap = computed(() => {
    const map = new Map<string, Ingredient>();
    for (const ingredient of this.state().ingredients) {
      map.set(ingredient.id, ingredient);
    }
    return map;
  });

  readonly ratings = computed<Record<string, number>>(
    () => this.state().ratings ?? {}
  );

  readonly evaluatedRecipes = computed<EvaluatedRecipe[]>(() => {
    const owned = this.inventoryIdSet();
    const ratingsMap = this.ratings();
    return this.recipes().map((recipe) => {
      const required = recipe.ingredients.filter((i) => !i.optional);
      const optional = recipe.ingredients.filter((i) => i.optional);

      const missingRequiredIds = required
        .filter((i) => !owned.has(i.ingredientId))
        .map((i) => i.ingredientId);

      const missingOptionalIds = optional
        .filter((i) => !owned.has(i.ingredientId))
        .map((i) => i.ingredientId);

      const matchedRequiredCount = required.length - missingRequiredIds.length;
      const rawRating = ratingsMap[recipe.id];
      const rating =
        typeof rawRating === 'number' && Number.isFinite(rawRating)
          ? rawRating
          : null;

      return {
        recipe,
        canMake: required.length > 0 && missingRequiredIds.length === 0,
        missingRequiredIds,
        missingOptionalIds,
        matchedRequiredCount,
        totalRequiredCount: required.length,
        rating,
      };
    });
  });

  readonly makeableRecipes = computed(() =>
    this.evaluatedRecipes().filter((item) => item.canMake)
  );

  readonly makeableCount = computed(() => this.makeableRecipes().length);

  readonly bottleRecommendations = computed<BottleRecommendation[]>(() => {
    const owned = this.inventoryIdSet();
    const unmakeable = this.evaluatedRecipes().filter((ev) => !ev.canMake);

    const immediateMap = new Map<string, CocktailRecipe[]>();
    const partialMap = new Map<string, CocktailRecipe[]>();

    for (const evaluated of unmakeable) {
      const missing = evaluated.missingRequiredIds;
      if (missing.length === 1) {
        const id = missing[0];
        const list = immediateMap.get(id) ?? [];
        list.push(evaluated.recipe);
        immediateMap.set(id, list);
      } else if (missing.length > 1) {
        for (const id of missing) {
          const list = partialMap.get(id) ?? [];
          list.push(evaluated.recipe);
          partialMap.set(id, list);
        }
      }
    }

    const recommendations: BottleRecommendation[] = [];

    for (const ingredient of this.ingredients()) {
      if (owned.has(ingredient.id)) {
        continue;
      }
      const immediateUnlocks = immediateMap.get(ingredient.id) ?? [];
      const partialProgressDrinks = partialMap.get(ingredient.id) ?? [];
      const totalRecipesUsing =
        immediateUnlocks.length + partialProgressDrinks.length;

      if (totalRecipesUsing > 0) {
        recommendations.push({
          ingredient,
          immediateUnlocks,
          partialProgressDrinks,
          totalRecipesUsing,
        });
      }
    }

    return recommendations.sort((a, b) => {
      if (b.immediateUnlocks.length !== a.immediateUnlocks.length) {
        return b.immediateUnlocks.length - a.immediateUnlocks.length;
      }
      if (b.totalRecipesUsing !== a.totalRecipesUsing) {
        return b.totalRecipesUsing - a.totalRecipesUsing;
      }
      return a.ingredient.name.localeCompare(b.ingredient.name);
    });
  });

  readonly allTags = computed(() => {
    const tags = new Set<string>();
    for (const recipe of this.state().recipes) {
      for (const tag of recipe.tags) {
        tags.add(tag);
      }
    }
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  });

  constructor() {
    effect(() => {
      this.storage.save(this.state());
    });
  }

  getIngredientName(id: string): string {
    return this.ingredientMap().get(id)?.name ?? id;
  }

  matchesIngredientQuery(ingredient: Ingredient, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) {
      return true;
    }
    if (ingredient.name.toLowerCase().includes(q)) {
      return true;
    }
    return ingredient.aliases.some((alias) => alias.toLowerCase().includes(q));
  }

  private mutate(updater: (prev: BarState) => BarState): void {
    let changed = false;
    this.state.update((prev) => {
      const next = updater(prev);
      if (next === prev) {
        return prev;
      }
      changed = true;
      return {
        ...next,
        updatedAt: new Date().toISOString(),
      };
    });
    if (changed) {
      this.localRevision.update((v) => v + 1);
    }
  }

  toggleInventory(ingredientId: string): void {
    this.mutate((prev) => {
      const exists = prev.inventoryIds.includes(ingredientId);
      const inventoryIds = exists
        ? prev.inventoryIds.filter((id) => id !== ingredientId)
        : [...prev.inventoryIds, ingredientId];
      return { ...prev, inventoryIds };
    });
  }

  setInventoryState(ingredientId: string, inStock: boolean): void {
    this.mutate((prev) => {
      const exists = prev.inventoryIds.includes(ingredientId);
      if (inStock && !exists) {
        return { ...prev, inventoryIds: [...prev.inventoryIds, ingredientId] };
      }
      if (!inStock && exists) {
        return {
          ...prev,
          inventoryIds: prev.inventoryIds.filter((id) => id !== ingredientId),
        };
      }
      return prev;
    });
  }

  stockPantryStaples(): void {
    this.mutate((prev) => {
      const next = new Set(prev.inventoryIds);
      for (const ing of prev.ingredients) {
        if (ing.isPantryStaple) {
          next.add(ing.id);
        }
      }
      return { ...prev, inventoryIds: Array.from(next) };
    });
  }

  clearInventory(): void {
    this.mutate((prev) => ({ ...prev, inventoryIds: [] }));
  }

  addIngredient(input: {
    name: string;
    category: IngredientCategory;
    aliases?: string[];
    isPantryStaple?: boolean;
    addToInventory?: boolean;
  }): Ingredient {
    const trimmedName = input.name.trim();
    const baseSlug = this.slugify(trimmedName) || 'ingredient';
    const existingIds = new Set(this.state().ingredients.map((i) => i.id));
    let id = baseSlug;
    let counter = 2;
    while (existingIds.has(id)) {
      id = `${baseSlug}-${counter++}`;
    }

    const newIngredient: Ingredient = {
      id,
      name: trimmedName,
      category: input.category,
      aliases: (input.aliases ?? []).map((a) => a.trim()).filter(Boolean),
      isPantryStaple: Boolean(input.isPantryStaple),
    };

    this.mutate((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, newIngredient],
      inventoryIds: input.addToInventory
        ? [...prev.inventoryIds, newIngredient.id]
        : prev.inventoryIds,
    }));

    return newIngredient;
  }

  updateIngredient(updated: Ingredient): void {
    this.mutate((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing) =>
        ing.id === updated.id
          ? {
              ...updated,
              name: updated.name.trim(),
              aliases: updated.aliases.map((a) => a.trim()).filter(Boolean),
            }
          : ing
      ),
    }));
  }

  deleteIngredient(ingredientId: string): { deleted: boolean; usedByCount: number } {
    const usedBy = this.state().recipes.filter((r) =>
      r.ingredients.some((i) => i.ingredientId === ingredientId)
    );
    if (usedBy.length > 0) {
      return { deleted: false, usedByCount: usedBy.length };
    }
    this.mutate((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((i) => i.id !== ingredientId),
      inventoryIds: prev.inventoryIds.filter((id) => id !== ingredientId),
    }));
    return { deleted: true, usedByCount: 0 };
  }

  findRecipeByName(
    name: string,
    excludeId?: string | null
  ): CocktailRecipe | null {
    const normalizedTarget = this.normalizeCompare(name);
    if (!normalizedTarget) {
      return null;
    }
    return (
      this.state().recipes.find(
        (r) =>
          r.id !== excludeId &&
          this.normalizeCompare(r.name) === normalizedTarget
      ) ?? null
    );
  }

  saveRecipe(recipe: Omit<CocktailRecipe, 'id'> & { id?: string }): CocktailRecipe {
    const trimmedName = recipe.name.trim();
    const isEdit = Boolean(
      recipe.id && this.state().recipes.some((r) => r.id === recipe.id)
    );

    let id = recipe.id?.trim() ?? '';
    if (!isEdit) {
      const baseSlug = this.slugify(trimmedName) || 'cocktail';
      const existingIds = new Set(this.state().recipes.map((r) => r.id));
      id = baseSlug;
      let counter = 2;
      while (existingIds.has(id)) {
        id = `${baseSlug}-${counter++}`;
      }
    }

    const normalized: CocktailRecipe = {
      id,
      name: trimmedName,
      description: recipe.description?.trim() || undefined,
      glassware: recipe.glassware?.trim() || undefined,
      method: recipe.method?.trim() || undefined,
      tags: recipe.tags.map((t) => t.trim()).filter(Boolean),
      ingredients: recipe.ingredients.map((ing) => ({
        ingredientId: ing.ingredientId,
        amount: ing.amount.trim() || 'to taste',
        optional: Boolean(ing.optional),
      })),
      instructions: recipe.instructions.trim(),
      notes: recipe.notes?.trim() || undefined,
    };

    this.mutate((prev) => ({
      ...prev,
      recipes: isEdit
        ? prev.recipes.map((r) => (r.id === normalized.id ? normalized : r))
        : [...prev.recipes, normalized],
    }));

    return normalized;
  }

  setRating(recipeId: string, rating: number | null): void {
    this.mutate((prev) => {
      const nextRatings = { ...(prev.ratings ?? {}) };
      if (rating === null || !Number.isFinite(rating)) {
        delete nextRatings[recipeId];
      } else {
        nextRatings[recipeId] = Math.max(0, Math.min(10, Math.round(rating)));
      }
      return {
        ...prev,
        ratings: nextRatings,
      };
    });
  }

  getRating(recipeId: string): number | null {
    const val = this.ratings()[recipeId];
    return typeof val === 'number' && Number.isFinite(val) ? val : null;
  }

  deleteRecipe(recipeId: string): void {
    this.mutate((prev) => {
      const nextRatings = { ...(prev.ratings ?? {}) };
      delete nextRatings[recipeId];
      return {
        ...prev,
        recipes: prev.recipes.filter((r) => r.id !== recipeId),
        ratings: nextRatings,
      };
    });
  }

  getSnapshot(): BarState {
    return structuredClone(this.state());
  }

  applyRemoteState(remoteJson: string): {
    ingredientCount: number;
    recipeCount: number;
    inventoryCount: number;
    ratingCount: number;
  } {
    const parsed = this.storage.parseImport(remoteJson);
    this.state.set(parsed);
    return {
      ingredientCount: parsed.ingredients.length,
      recipeCount: parsed.recipes.length,
      inventoryCount: parsed.inventoryIds.length,
      ratingCount: Object.keys(parsed.ratings ?? {}).length,
    };
  }

  mergeRemoteState(remoteJson: string): {
    addedIngredients: number;
    addedRecipes: number;
    addedInventory: number;
    addedRatings: number;
  } {
    const remote = this.storage.parseImport(remoteJson);
    let addedIngredients = 0;
    let addedRecipes = 0;
    let addedInventory = 0;
    let addedRatings = 0;

    this.mutate((prev) => {
      const ingById = new Map(prev.ingredients.map((i) => [i.id, i]));
      for (const rIng of remote.ingredients) {
        if (!ingById.has(rIng.id)) {
          ingById.set(rIng.id, rIng);
          addedIngredients++;
        }
      }

      const invSet = new Set(prev.inventoryIds);
      for (const rInv of remote.inventoryIds) {
        if (ingById.has(rInv) && !invSet.has(rInv)) {
          invSet.add(rInv);
          addedInventory++;
        }
      }

      const recipeById = new Map(prev.recipes.map((r) => [r.id, r]));
      for (const rRec of remote.recipes) {
        if (!recipeById.has(rRec.id)) {
          recipeById.set(rRec.id, rRec);
          addedRecipes++;
        }
      }

      const nextRatings = { ...(prev.ratings ?? {}) };
      for (const [recipeId, score] of Object.entries(remote.ratings ?? {})) {
        if (recipeById.has(recipeId) && !(recipeId in nextRatings)) {
          nextRatings[recipeId] = score;
          addedRatings++;
        }
      }

      return {
        ...prev,
        ingredients: Array.from(ingById.values()),
        inventoryIds: Array.from(invSet),
        recipes: Array.from(recipeById.values()),
        ratings: nextRatings,
      };
    });

    return { addedIngredients, addedRecipes, addedInventory, addedRatings };
  }

  exportBackupJson(): string {
    return this.storage.serialize(this.state());
  }

  importBackupJson(jsonText: string): {
    ingredientCount: number;
    recipeCount: number;
    inventoryCount: number;
  } {
    const parsed = this.storage.parseImport(jsonText);
    this.state.set(parsed);
    this.localRevision.update((v) => v + 1);
    return {
      ingredientCount: parsed.ingredients.length,
      recipeCount: parsed.recipes.length,
      inventoryCount: parsed.inventoryIds.length,
    };
  }

  mergeStarterCatalog(): { addedIngredients: number; addedRecipes: number } {
    let addedIngredients = 0;
    let addedRecipes = 0;

    this.mutate((prev) => {
      const existingIngIds = new Set(prev.ingredients.map((i) => i.id));
      const nextIngredients = [...prev.ingredients];
      for (const starterIng of STARTER_INGREDIENTS) {
        if (!existingIngIds.has(starterIng.id)) {
          nextIngredients.push(structuredClone(starterIng));
          existingIngIds.add(starterIng.id);
          addedIngredients++;
        }
      }

      const existingRecipeIds = new Set(prev.recipes.map((r) => r.id));
      const nextRecipes = [...prev.recipes];
      for (const starterRecipe of STARTER_RECIPES) {
        if (
          !existingRecipeIds.has(starterRecipe.id) &&
          starterRecipe.ingredients.every((i) =>
            existingIngIds.has(i.ingredientId)
          )
        ) {
          nextRecipes.push(structuredClone(starterRecipe));
          existingRecipeIds.add(starterRecipe.id);
          addedRecipes++;
        }
      }

      return {
        ...prev,
        ingredients: nextIngredients,
        recipes: nextRecipes,
      };
    });

    return { addedIngredients, addedRecipes };
  }

  resetToStarterPack(): void {
    this.state.set(createStarterBarState());
  }

  resetToBlank(): void {
    this.state.set(createBlankBarState());
  }

  private normalizeCompare(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
