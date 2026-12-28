import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EvaluatedRecipe, Ingredient } from '../../models/bar.models';
import { BarStateService } from '../../services/bar-state.service';
import { StarRatingComponent } from '../../components/star-rating/star-rating.component';

@Component({
  selector: 'app-dealers-choice',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StarRatingComponent],
  templateUrl: './dealers-choice.component.html',
  styleUrl: './dealers-choice.component.scss',
})
export class DealersChoiceComponent {
  readonly bar = inject(BarStateService);

  readonly mustIncludeIngredientId = signal('');
  readonly mustIncludeTag = signal('');
  readonly avoidRated = signal(false);
  readonly currentPickId = signal<string | null>(null);
  readonly skippedIds = signal<string[]>([]);
  readonly rolling = signal(false);

  readonly makeableIngredients = computed<Ingredient[]>(() => {
    const ids = new Set<string>();
    for (const ev of this.bar.makeableRecipes()) {
      for (const ing of ev.recipe.ingredients) {
        ids.add(ing.ingredientId);
      }
    }
    const map = this.bar.ingredientMap();
    return Array.from(ids)
      .map((id) => map.get(id))
      .filter((i): i is Ingredient => Boolean(i))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  readonly makeableTags = computed<string[]>(() => {
    const tags = new Set<string>();
    for (const ev of this.bar.makeableRecipes()) {
      for (const tag of ev.recipe.tags) {
        tags.add(tag);
      }
    }
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  });

  readonly candidatePool = computed<EvaluatedRecipe[]>(() => {
    const ingId = this.mustIncludeIngredientId();
    const tag = this.mustIncludeTag();
    const avoidRated = this.avoidRated();

    return this.bar.makeableRecipes().filter((ev) => {
      if (avoidRated && ev.rating !== null) {
        return false;
      }
      if (
        ingId &&
        !ev.recipe.ingredients.some((i) => i.ingredientId === ingId)
      ) {
        return false;
      }
      if (tag && !ev.recipe.tags.includes(tag)) {
        return false;
      }
      return true;
    });
  });

  readonly remainingPool = computed(() => {
    const skipped = new Set(this.skippedIds());
    return this.candidatePool().filter((ev) => !skipped.has(ev.recipe.id));
  });

  readonly currentPick = computed<EvaluatedRecipe | null>(() => {
    const id = this.currentPickId();
    if (!id) return null;
    return this.bar.makeableRecipes().find((ev) => ev.recipe.id === id) ?? null;
  });

  readonly canReroll = computed(() => {
    const currentId = this.currentPickId();
    return this.candidatePool().some((ev) => ev.recipe.id !== currentId);
  });

  constructor() {
    effect(() => {
      // Keep selection valid if inventory changes so a drink is no longer makeable
      const makeable = this.bar.makeableRecipes();
      const current = this.currentPickId();
      if (current && !makeable.some((ev) => ev.recipe.id === current)) {
        this.currentPickId.set(null);
      }
    });
  }

  onFilterChange(): void {
    this.skippedIds.set([]);
    this.currentPickId.set(null);
  }

  pickRandom(skipCurrent = false): void {
    const pool = this.candidatePool();
    if (pool.length === 0) {
      this.currentPickId.set(null);
      return;
    }

    const currentId = this.currentPickId();
    if (skipCurrent && currentId) {
      this.skippedIds.update((prev) =>
        prev.includes(currentId) ? prev : [...prev, currentId]
      );
    }

    let eligible = this.remainingPool().filter(
      (ev) => ev.recipe.id !== currentId
    );

    if (eligible.length === 0) {
      // Reset cycle when user has seen all candidates
      this.skippedIds.set([]);
      eligible = pool.filter((ev) => ev.recipe.id !== currentId);
      if (eligible.length === 0) {
        eligible = pool;
      }
    }

    const chosen = eligible[Math.floor(Math.random() * eligible.length)];
    this.rolling.set(true);
    setTimeout(() => {
      this.currentPickId.set(chosen.recipe.id);
      this.rolling.set(false);
    }, 180);
  }

  resetSkipped(): void {
    this.skippedIds.set([]);
  }

  isOwned(ingredientId: string): boolean {
    return this.bar.inventoryIdSet().has(ingredientId);
  }
}
