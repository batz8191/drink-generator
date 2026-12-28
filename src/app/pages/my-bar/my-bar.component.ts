import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  INGREDIENT_CATEGORIES,
  Ingredient,
  IngredientCategory,
} from '../../models/bar.models';
import { BarStateService } from '../../services/bar-state.service';

type StockFilter = 'all' | 'in-stock' | 'out-of-stock';

@Component({
  selector: 'app-my-bar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './my-bar.component.html',
  styleUrl: './my-bar.component.scss',
})
export class MyBarComponent {
  readonly bar = inject(BarStateService);
  readonly categories = INGREDIENT_CATEGORIES;

  readonly searchQuery = signal('');
  readonly stockFilter = signal<StockFilter>('all');
  readonly feedbackMessage = signal<string | null>(null);

  // Modal state for add/edit ingredient
  readonly modalOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly formName = signal('');
  readonly formCategory = signal<IngredientCategory>('base-spirit');
  readonly formAliases = signal('');
  readonly formPantryStaple = signal(false);
  readonly formAddToInventory = signal(true);
  readonly formError = signal<string | null>(null);

  readonly groupedIngredients = computed(() => {
    const query = this.searchQuery();
    const filter = this.stockFilter();
    const owned = this.bar.inventoryIdSet();
    const all = this.bar.ingredients();

    return this.categories.map((cat) => {
      const catItems = all.filter((i) => i.category === cat.id);
      const stockedCount = catItems.filter((i) => owned.has(i.id)).length;
      const visibleItems = catItems.filter((item) => {
        if (!this.bar.matchesIngredientQuery(item, query)) {
          return false;
        }
        if (filter === 'in-stock') {
          return owned.has(item.id);
        }
        if (filter === 'out-of-stock') {
          return !owned.has(item.id);
        }
        return true;
      });
      return {
        category: cat,
        totalCount: catItems.length,
        stockedCount,
        items: visibleItems,
      };
    });
  });

  readonly totalVisibleCount = computed(() =>
    this.groupedIngredients().reduce((sum, g) => sum + g.items.length, 0)
  );

  isOwned(ingredientId: string): boolean {
    return this.bar.inventoryIdSet().has(ingredientId);
  }

  toggleItem(ingredientId: string): void {
    this.bar.toggleInventory(ingredientId);
  }

  stockStaples(): void {
    this.bar.stockPantryStaples();
    this.showFeedback('Pantry staples added to your bar.');
  }

  clearAll(): void {
    if (
      this.bar.inventoryCount() > 0 &&
      window.confirm('Clear all stocked items from your bar inventory?')
    ) {
      this.bar.clearInventory();
      this.showFeedback('Cleared bar inventory.');
    }
  }

  openAddModal(defaultCategory: IngredientCategory = 'base-spirit'): void {
    this.editingId.set(null);
    this.formName.set('');
    this.formCategory.set(defaultCategory);
    this.formAliases.set('');
    this.formPantryStaple.set(false);
    this.formAddToInventory.set(true);
    this.formError.set(null);
    this.modalOpen.set(true);
  }

  openEditModal(ingredient: Ingredient, event: Event): void {
    event.stopPropagation();
    this.editingId.set(ingredient.id);
    this.formName.set(ingredient.name);
    this.formCategory.set(ingredient.category);
    this.formAliases.set(ingredient.aliases.join(', '));
    this.formPantryStaple.set(Boolean(ingredient.isPantryStaple));
    this.formAddToInventory.set(this.isOwned(ingredient.id));
    this.formError.set(null);
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  saveIngredient(): void {
    const name = this.formName().trim();
    if (!name) {
      this.formError.set('Please enter an ingredient name.');
      return;
    }

    const aliases = this.formAliases()
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const existingId = this.editingId();
    if (existingId) {
      this.bar.updateIngredient({
        id: existingId,
        name,
        category: this.formCategory(),
        aliases,
        isPantryStaple: this.formPantryStaple(),
      });
      this.bar.setInventoryState(existingId, this.formAddToInventory());
      this.showFeedback(`Updated "${name}".`);
    } else {
      this.bar.addIngredient({
        name,
        category: this.formCategory(),
        aliases,
        isPantryStaple: this.formPantryStaple(),
        addToInventory: this.formAddToInventory(),
      });
      this.showFeedback(`Added "${name}" to ingredients.`);
    }

    this.closeModal();
  }

  deleteEditingIngredient(): void {
    const id = this.editingId();
    if (!id) return;

    const result = this.bar.deleteIngredient(id);
    if (!result.deleted) {
      this.formError.set(
        `Cannot delete: used by ${result.usedByCount} recipe${
          result.usedByCount === 1 ? '' : 's'
        }. Remove it from those recipes first.`
      );
      return;
    }

    this.showFeedback('Ingredient deleted.');
    this.closeModal();
  }

  private showFeedback(message: string): void {
    this.feedbackMessage.set(message);
    setTimeout(() => {
      if (this.feedbackMessage() === message) {
        this.feedbackMessage.set(null);
      }
    }, 3500);
  }
}
