import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  CocktailRecipe,
  EvaluatedRecipe,
  INGREDIENT_CATEGORIES,
  Ingredient,
  IngredientCategory,
  RecipeIngredient,
} from '../../models/bar.models';
import { BarStateService } from '../../services/bar-state.service';
import { StarRatingComponent } from '../../components/star-rating/star-rating.component';
import {
  ParsedIngredientLine,
  RecipeParserService,
} from '../../services/recipe-parser.service';

type AvailabilityMode = 'makeable' | 'all' | 'almost';
type IngredientMatchMode = 'all' | 'any';
type SortMode = 'default' | 'rating-desc' | 'name-asc';

interface EditableIngredientRow {
  ingredientId: string;
  amount: string;
  optional: boolean;
}

@Component({
  selector: 'app-cocktails',
  standalone: true,
  imports: [CommonModule, FormsModule, StarRatingComponent],
  templateUrl: './cocktails.component.html',
  styleUrl: './cocktails.component.scss',
})
export class CocktailsComponent {
  readonly bar = inject(BarStateService);
  private readonly parser = inject(RecipeParserService);
  private readonly route = inject(ActivatedRoute);
  readonly categories = INGREDIENT_CATEGORIES;

  // Filters
  readonly availabilityMode = signal<AvailabilityMode>('makeable');
  readonly sortMode = signal<SortMode>('default');
  readonly avoidRated = signal(false);
  readonly searchQuery = signal('');
  readonly selectedTag = signal('');
  readonly selectedIngredientIds = signal<string[]>([]);
  readonly ingredientMatchMode = signal<IngredientMatchMode>('all');
  readonly ingredientPickerQuery = signal('');
  readonly pickerOpen = signal(false);

  // Detail modal
  readonly activeRecipeId = signal<string | null>(null);

  // Editor modal
  readonly editorOpen = signal(false);
  readonly editingRecipeId = signal<string | null>(null);
  readonly formName = signal('');
  readonly formDescription = signal('');
  readonly formGlassware = signal('');
  readonly formMethod = signal('Shaken');
  readonly formTags = signal('');
  readonly formInstructions = signal('');
  readonly formNotes = signal('');
  readonly formRows = signal<EditableIngredientRow[]>([]);
  readonly formError = signal<string | null>(null);

  // Inline quick-add ingredient inside editor
  readonly quickAddOpen = signal(false);
  readonly quickAddName = signal('');
  readonly quickAddCategory = signal<IngredientCategory>('base-spirit');
  readonly quickAddAliases = signal('');
  readonly quickAddInStock = signal(true);

  // Paste-to-recipe importer modal
  readonly pasteModalOpen = signal(false);
  readonly pasteRawText = signal('');
  readonly pasteNewCategory = signal<IngredientCategory>('liqueur');

  readonly parsedDraft = computed(() => {
    const raw = this.pasteRawText().trim();
    if (!raw) return null;
    return this.parser.parse(raw, this.bar.ingredients());
  });

  readonly unmatchedParsedCount = computed(() => {
    const draft = this.parsedDraft();
    if (!draft) return 0;
    return draft.ingredients.filter((i) => !i.matchedIngredientId).length;
  });

  readonly duplicateEditorRecipe = computed(() =>
    this.bar.findRecipeByName(this.formName(), this.editingRecipeId())
  );

  readonly duplicatePasteRecipe = computed(() => {
    const draftName = this.parsedDraft()?.name ?? '';
    return draftName ? this.bar.findRecipeByName(draftName) : null;
  });

  readonly feedbackMessage = signal<string | null>(null);
  readonly recentlySavedId = signal<string | null>(null);

  readonly activeEvaluatedRecipe = computed(() => {
    const id = this.activeRecipeId();
    if (!id) return null;
    return this.bar.evaluatedRecipes().find((ev) => ev.recipe.id === id) ?? null;
  });

  readonly almostCount = computed(
    () =>
      this.bar
        .evaluatedRecipes()
        .filter((ev) => !ev.canMake && ev.missingRequiredIds.length === 1).length
  );

  readonly pickerSuggestions = computed(() => {
    const query = this.ingredientPickerQuery();
    const chosen = new Set(this.selectedIngredientIds());
    return this.bar
      .ingredients()
      .filter((ing) => !chosen.has(ing.id))
      .filter((ing) => this.bar.matchesIngredientQuery(ing, query))
      .slice(0, 10);
  });

  readonly selectedIngredients = computed(() => {
    const map = this.bar.ingredientMap();
    return this.selectedIngredientIds()
      .map((id) => map.get(id))
      .filter((item): item is Ingredient => Boolean(item));
  });

  readonly filteredRecipes = computed<EvaluatedRecipe[]>(() => {
    const mode = this.availabilityMode();
    const avoidRated = this.avoidRated();
    const query = this.searchQuery().trim().toLowerCase();
    const tag = this.selectedTag();
    const requiredIngs = this.selectedIngredientIds();
    const matchMode = this.ingredientMatchMode();

    const list = this.bar.evaluatedRecipes().filter((ev) => {
      if (mode === 'makeable' && !ev.canMake) {
        return false;
      }
      if (
        mode === 'almost' &&
        (ev.canMake || ev.missingRequiredIds.length !== 1)
      ) {
        return false;
      }
      if (avoidRated && ev.rating !== null) {
        return false;
      }

      if (tag && !ev.recipe.tags.includes(tag)) {
        return false;
      }

      if (requiredIngs.length > 0) {
        const recipeIngIds = new Set(
          ev.recipe.ingredients.map((i) => i.ingredientId)
        );
        const matches =
          matchMode === 'all'
            ? requiredIngs.every((id) => recipeIngIds.has(id))
            : requiredIngs.some((id) => recipeIngIds.has(id));
        if (!matches) {
          return false;
        }
      }

      if (query) {
        const haystack = [
          ev.recipe.name,
          ev.recipe.description ?? '',
          ev.recipe.glassware ?? '',
          ev.recipe.method ?? '',
          ...ev.recipe.tags,
          ...ev.recipe.ingredients.flatMap((ri) => {
            const ing = this.bar.ingredientMap().get(ri.ingredientId);
            return ing ? [ing.name, ...ing.aliases] : [];
          }),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });

    const sort = this.sortMode();

    return list.sort((a, b) => {
      if (sort === 'rating-desc') {
        const aRating = a.rating ?? -1;
        const bRating = b.rating ?? -1;
        if (bRating !== aRating) {
          return bRating - aRating;
        }
        return a.recipe.name.localeCompare(b.recipe.name);
      }
      if (sort === 'name-asc') {
        return a.recipe.name.localeCompare(b.recipe.name);
      }
      if (a.canMake !== b.canMake) {
        return a.canMake ? -1 : 1;
      }
      if (a.missingRequiredIds.length !== b.missingRequiredIds.length) {
        return a.missingRequiredIds.length - b.missingRequiredIds.length;
      }
      return a.recipe.name.localeCompare(b.recipe.name);
    });
  });

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const mode = params.get('mode');
      if (mode === 'all' || mode === 'makeable' || mode === 'almost') {
        this.availabilityMode.set(mode);
      }
      const ingredient = params.get('ingredient');
      if (ingredient && this.bar.ingredientMap().has(ingredient)) {
        this.selectedIngredientIds.set([ingredient]);
      }
      const recipeId = params.get('recipe');
      if (recipeId) {
        this.activeRecipeId.set(recipeId);
      }
    });
  }

  addIngredientFilter(ingredientId: string): void {
    this.selectedIngredientIds.update((prev) =>
      prev.includes(ingredientId) ? prev : [...prev, ingredientId]
    );
    this.ingredientPickerQuery.set('');
    this.pickerOpen.set(false);
  }

  removeIngredientFilter(ingredientId: string): void {
    this.selectedIngredientIds.update((prev) =>
      prev.filter((id) => id !== ingredientId)
    );
  }

  clearAllFilters(): void {
    this.searchQuery.set('');
    this.selectedTag.set('');
    this.avoidRated.set(false);
    this.selectedIngredientIds.set([]);
    this.ingredientPickerQuery.set('');
  }

  isOwned(ingredientId: string): boolean {
    return this.bar.inventoryIdSet().has(ingredientId);
  }

  formatMeta(recipe: CocktailRecipe): string {
    return [recipe.method, recipe.glassware].filter(Boolean).join(' · ');
  }

  openRecipeDetail(recipeId: string): void {
    this.activeRecipeId.set(recipeId);
  }

  closeRecipeDetail(): void {
    this.activeRecipeId.set(null);
  }

  openPasteModal(): void {
    this.pasteRawText.set('');
    this.pasteNewCategory.set('liqueur');
    this.pasteModalOpen.set(true);
  }

  closePasteModal(): void {
    this.pasteModalOpen.set(false);
  }

  createIngredientFromParsed(line: ParsedIngredientLine): void {
    const cleanName = line.rawName.trim();
    if (!cleanName) return;
    const displayName = cleanName
      .split(/\s+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');
    this.bar.addIngredient({
      name: displayName,
      category: this.pasteNewCategory(),
      aliases: [],
      addToInventory: false,
    });
  }

  applyParsedDraftToEditor(): void {
    const draft = this.parsedDraft();
    if (!draft) return;

    const matchedRows: EditableIngredientRow[] = draft.ingredients
      .filter((item): item is ParsedIngredientLine & { matchedIngredientId: string } =>
        Boolean(item.matchedIngredientId)
      )
      .map((item) => ({
        ingredientId: item.matchedIngredientId,
        amount: item.amount,
        optional: item.optional,
      }));

    const unmatchedNames = draft.ingredients
      .filter((i) => !i.matchedIngredientId)
      .map((i) => `${i.amount} ${i.rawName}`);

    const fallbackIngId = this.bar.ingredients()[0]?.id ?? '';

    this.editingRecipeId.set(null);
    this.formName.set(draft.name);
    this.formDescription.set('');
    this.formGlassware.set(draft.glassware || 'Coupe');
    this.formMethod.set(draft.method || 'Shaken');
    this.formTags.set('');
    this.formInstructions.set(draft.instructions);
    this.formNotes.set(
      unmatchedNames.length > 0
        ? `Unmatched from paste: ${unmatchedNames.join('; ')}`
        : ''
    );
    this.formRows.set(
      matchedRows.length > 0
        ? matchedRows
        : fallbackIngId
          ? [{ ingredientId: fallbackIngId, amount: '2 oz', optional: false }]
          : []
    );
    this.formError.set(
      unmatchedNames.length > 0
        ? `${unmatchedNames.length} pasted ${
            unmatchedNames.length === 1 ? 'ingredient was' : 'ingredients were'
          } unmatched (${unmatchedNames.join(', ')}). Use "+ New Bottle" or "+ Add Row" to include them.`
        : null
    );
    this.quickAddOpen.set(false);
    this.pasteModalOpen.set(false);
    this.editorOpen.set(true);
  }

  openNewRecipeEditor(): void {
    const firstIngredientId = this.bar.ingredients()[0]?.id ?? '';
    this.editingRecipeId.set(null);
    this.formName.set('');
    this.formDescription.set('');
    this.formGlassware.set('Coupe');
    this.formMethod.set('Shaken');
    this.formTags.set('');
    this.formInstructions.set('');
    this.formNotes.set('');
    this.formRows.set(
      firstIngredientId
        ? [{ ingredientId: firstIngredientId, amount: '2 oz', optional: false }]
        : []
    );
    this.formError.set(null);
    this.quickAddOpen.set(false);
    this.editorOpen.set(true);
  }

  openEditRecipeEditor(recipe: CocktailRecipe): void {
    this.activeRecipeId.set(null);
    this.editingRecipeId.set(recipe.id);
    this.formName.set(recipe.name);
    this.formDescription.set(recipe.description ?? '');
    this.formGlassware.set(recipe.glassware ?? '');
    this.formMethod.set(recipe.method ?? 'Shaken');
    this.formTags.set(recipe.tags.join(', '));
    this.formInstructions.set(recipe.instructions);
    this.formNotes.set(recipe.notes ?? '');
    this.formRows.set(
      recipe.ingredients.map((ing) => ({
        ingredientId: ing.ingredientId,
        amount: ing.amount,
        optional: Boolean(ing.optional),
      }))
    );
    this.formError.set(null);
    this.quickAddOpen.set(false);
    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
  }

  addIngredientRow(): void {
    const all = this.bar.ingredients();
    const used = new Set(this.formRows().map((r) => r.ingredientId));
    const next = all.find((i) => !used.has(i.id)) ?? all[0];
    if (!next) {
      this.quickAddOpen.set(true);
      return;
    }
    this.formRows.update((rows) => [
      ...rows,
      { ingredientId: next.id, amount: '0.75 oz', optional: false },
    ]);
  }

  updateRow(index: number, patch: Partial<EditableIngredientRow>): void {
    this.formRows.update((rows) =>
      rows.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    );
  }

  removeIngredientRow(index: number): void {
    this.formRows.update((rows) => rows.filter((_, idx) => idx !== index));
  }

  createQuickIngredient(): void {
    const name = this.quickAddName().trim();
    if (!name) return;

    const aliases = this.quickAddAliases()
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = this.bar.addIngredient({
      name,
      category: this.quickAddCategory(),
      aliases,
      addToInventory: this.quickAddInStock(),
    });

    this.formRows.update((rows) => [
      ...rows,
      { ingredientId: created.id, amount: '1 oz', optional: false },
    ]);

    this.quickAddName.set('');
    this.quickAddAliases.set('');
    this.quickAddOpen.set(false);
  }

  saveRecipe(): void {
    const name = this.formName().trim();
    if (!name) {
      this.formError.set('Please enter a cocktail name.');
      return;
    }

    const existingDuplicate = this.duplicateEditorRecipe();
    if (existingDuplicate) {
      const proceed = window.confirm(
        `A cocktail named "${existingDuplicate.name}" already exists in your list. Save this as a separate duplicate anyway?`
      );
      if (!proceed) {
        return;
      }
    }

    const validRows: RecipeIngredient[] = this.formRows()
      .filter((r) => r.ingredientId.trim().length > 0)
      .map((r) => ({
        ingredientId: r.ingredientId,
        amount: r.amount.trim() || 'to taste',
        optional: r.optional,
      }));

    if (validRows.length === 0) {
      this.formError.set('Add at least one ingredient to the recipe.');
      return;
    }

    const requiredCount = validRows.filter((r) => !r.optional).length;
    if (requiredCount === 0) {
      this.formError.set('At least one ingredient must be required (non-optional).');
      return;
    }

    const tags = this.formTags()
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const wasEdit = Boolean(this.editingRecipeId());
    const saved = this.bar.saveRecipe({
      id: this.editingRecipeId() ?? undefined,
      name,
      description: this.formDescription(),
      glassware: this.formGlassware(),
      method: this.formMethod(),
      tags,
      ingredients: validRows,
      instructions:
        this.formInstructions().trim() ||
        'Combine ingredients with ice, mix thoroughly, and serve.',
      notes: this.formNotes(),
    });

    this.editorOpen.set(false);
    this.recentlySavedId.set(saved.id);

    let filterNote = '';
    if (!wasEdit) {
      const savedEv = this.bar
        .evaluatedRecipes()
        .find((ev) => ev.recipe.id === saved.id);
      if (
        (this.availabilityMode() === 'makeable' && !savedEv?.canMake) ||
        (this.availabilityMode() === 'almost' &&
          (savedEv?.canMake || savedEv?.missingRequiredIds.length !== 1))
      ) {
        this.availabilityMode.set('all');
        filterNote = ' (switched to All Drinks so you can see it)';
      }

      if (!this.filteredRecipes().some((ev) => ev.recipe.id === saved.id)) {
        this.clearAllFilters();
        filterNote = ' (cleared active filters so you can see it)';
      }
    }

    this.showFeedback(
      wasEdit
        ? `Updated "${saved.name}".`
        : `Added "${saved.name}" to your recipes${filterNote}.`
    );

    // Smoothly scroll the newly added/updated card into view
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => {
        const el = document.querySelector(
          `[data-recipe-id="${saved.id}"]`
        );
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    setTimeout(() => {
      if (this.recentlySavedId() === saved.id) {
        this.recentlySavedId.set(null);
      }
    }, 6000);
  }

  openExistingFromWarning(recipe: CocktailRecipe): void {
    this.pasteModalOpen.set(false);
    this.editorOpen.set(false);
    this.openRecipeDetail(recipe.id);
  }

  deleteRecipe(recipe: CocktailRecipe): void {
    if (window.confirm(`Delete "${recipe.name}" from your cocktail list?`)) {
      this.bar.deleteRecipe(recipe.id);
      this.activeRecipeId.set(null);
      this.editorOpen.set(false);
      this.showFeedback(`Deleted "${recipe.name}".`);
    }
  }

  onPickerBlur(): void {
    setTimeout(() => this.pickerOpen.set(false), 160);
  }

  private showFeedback(message: string): void {
    this.feedbackMessage.set(message);
    setTimeout(() => {
      if (this.feedbackMessage() === message) {
        this.feedbackMessage.set(null);
      }
    }, 6000);
  }
}
