import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BottleRecommendation,
  INGREDIENT_CATEGORIES,
  IngredientCategory,
} from '../../models/bar.models';
import { BarStateService } from '../../services/bar-state.service';

type CategoryFilter = 'bottles' | 'all' | IngredientCategory;

@Component({
  selector: 'app-next-bottle',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './next-bottle.component.html',
  styleUrl: './next-bottle.component.scss',
})
export class NextBottleComponent {
  readonly bar = inject(BarStateService);
  readonly categories = INGREDIENT_CATEGORIES;

  readonly categoryFilter = signal<CategoryFilter>('bottles');
  readonly showPartialOnly = signal(true);
  readonly expandedIds = signal<Set<string>>(new Set());
  readonly recentlyAdded = signal<string | null>(null);

  readonly filteredRecommendations = computed<BottleRecommendation[]>(() => {
    const filter = this.categoryFilter();
    const includePartialOnly = this.showPartialOnly();

    return this.bar.bottleRecommendations().filter((rec) => {
      if (filter === 'bottles') {
        if (
          rec.ingredient.category !== 'base-spirit' &&
          rec.ingredient.category !== 'liqueur'
        ) {
          return false;
        }
      } else if (filter !== 'all' && rec.ingredient.category !== filter) {
        return false;
      }

      if (!includePartialOnly && rec.immediateUnlocks.length === 0) {
        return false;
      }

      return true;
    });
  });

  readonly totalUnmakeableCount = computed(
    () => this.bar.recipes().length - this.bar.makeableCount()
  );

  getCategoryLabel(category: IngredientCategory): string {
    return (
      this.categories.find((c) => c.id === category)?.shortLabel ?? category
    );
  }

  isExpanded(ingredientId: string): boolean {
    return this.expandedIds().has(ingredientId);
  }

  toggleExpand(ingredientId: string): void {
    this.expandedIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(ingredientId)) {
        next.delete(ingredientId);
      } else {
        next.add(ingredientId);
      }
      return next;
    });
  }

  addToMyBar(rec: BottleRecommendation): void {
    this.bar.setInventoryState(rec.ingredient.id, true);
    const unlockedCount = rec.immediateUnlocks.length;
    const msg =
      unlockedCount > 0
        ? `Added ${rec.ingredient.name} to My Bar — unlocked ${unlockedCount} new ${
            unlockedCount === 1 ? 'drink' : 'drinks'
          }!`
        : `Added ${rec.ingredient.name} to My Bar.`;
    this.recentlyAdded.set(msg);
    setTimeout(() => {
      if (this.recentlyAdded() === msg) {
        this.recentlyAdded.set(null);
      }
    }, 4000);
  }
}
