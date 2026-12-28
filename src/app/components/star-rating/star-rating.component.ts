import { CommonModule } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="rating-control"
      role="group"
      aria-label="Rate cocktail from 0 to 10"
      (mouseleave)="hovered.set(null)"
    >
      <button
        type="button"
        class="zero-btn"
        [class.active]="displayScore() === 0"
        title="Rate 0 / 10"
        aria-label="Rate 0 out of 10"
        (mouseenter)="hovered.set(0)"
        (click)="selectRating(0)"
      >
        0
      </button>

      <div class="stars-row">
        @for (star of stars; track star) {
          <button
            type="button"
            class="star-btn"
            [class.filled]="isFilled(star)"
            [attr.title]="'Rate ' + star + ' / 10'"
            [attr.aria-label]="'Rate ' + star + ' out of 10'"
            (mouseenter)="hovered.set(star)"
            (click)="selectRating(star)"
          >
            ★
          </button>
        }
      </div>

      <span class="score-readout" [class.has-score]="displayScore() !== null">
        @if (displayScore() !== null) {
          {{ displayScore() }} / 10
        } @else {
          Unrated
        }
      </span>

      @if (rating() !== null) {
        <button
          type="button"
          class="clear-btn"
          title="Clear rating"
          (click)="selectRating(null)"
        >
          Clear
        </button>
      }
    </div>
  `,
  styles: `
    .rating-control {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.55rem;
    }

    .zero-btn {
      width: 26px;
      height: 26px;
      border-radius: 6px;
      border: 1px solid var(--border-strong);
      background: var(--surface-base);
      color: var(--text-muted);
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.14s ease;

      &:hover {
        border-color: var(--accent-coral);
        color: var(--accent-coral);
      }

      &.active {
        background: rgba(224, 123, 100, 0.2);
        border-color: var(--accent-coral);
        color: #f3b5a7;
      }
    }

    .stars-row {
      display: inline-flex;
      align-items: center;
      gap: 0.08rem;
    }

    .star-btn {
      background: none;
      border: none;
      padding: 0.1rem 0.14rem;
      font-size: 1.35rem;
      line-height: 1;
      color: rgba(244, 239, 230, 0.2);
      cursor: pointer;
      transition: color 0.12s ease, transform 0.12s ease;

      &:hover {
        transform: scale(1.14);
      }

      &.filled {
        color: var(--accent-gold-light);
        text-shadow: 0 0 10px rgba(212, 155, 75, 0.35);
      }
    }

    .score-readout {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--text-muted);
      min-width: 56px;

      &.has-score {
        color: var(--accent-gold-light);
      }
    }

    .clear-btn {
      background: none;
      border: 1px solid var(--border-subtle);
      border-radius: 999px;
      color: var(--text-muted);
      font-size: 0.74rem;
      padding: 0.16rem 0.55rem;
      cursor: pointer;

      &:hover {
        border-color: var(--border-strong);
        color: var(--text-primary);
      }
    }
  `,
})
export class StarRatingComponent {
  readonly rating = input<number | null>(null);
  readonly ratingChange = output<number | null>();

  readonly stars = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  readonly hovered = signal<number | null>(null);

  readonly displayScore = computed(() =>
    this.hovered() !== null ? this.hovered() : this.rating()
  );

  isFilled(star: number): boolean {
    const score = this.displayScore();
    return score !== null && star <= score;
  }

  selectRating(value: number | null): void {
    this.ratingChange.emit(value);
  }
}
