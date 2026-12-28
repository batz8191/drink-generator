import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BarStateService } from './services/bar-state.service';
import { GoogleDriveSyncService } from './services/google-drive-sync.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly bar = inject(BarStateService);
  readonly drive = inject(GoogleDriveSyncService);

  readonly backupModalOpen = signal(false);
  readonly backupStatus = signal<string | null>(null);
  readonly backupError = signal<string | null>(null);

  openBackupModal(): void {
    this.backupStatus.set(null);
    this.backupError.set(null);
    this.backupModalOpen.set(true);
  }

  closeBackupModal(): void {
    this.backupModalOpen.set(false);
  }

  exportJson(): void {
    const json = this.bar.exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `home-bar-backup-${dateStamp}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.backupError.set(null);
    this.backupStatus.set('Downloaded JSON backup file.');
  }

  onImportFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        const summary = this.bar.importBackupJson(text);
        this.backupError.set(null);
        this.backupStatus.set(
          `Restored ${summary.recipeCount} recipes, ${summary.ingredientCount} ingredients (${summary.inventoryCount} in stock).`
        );
      } catch (err) {
        this.backupStatus.set(null);
        this.backupError.set(
          err instanceof Error ? err.message : 'Could not import backup file.'
        );
      } finally {
        input.value = '';
      }
    };
    reader.readAsText(file);
  }

  mergeStarterCatalog(): void {
    const result = this.bar.mergeStarterCatalog();
    this.backupError.set(null);
    if (result.addedIngredients === 0 && result.addedRecipes === 0) {
      this.backupStatus.set('Your catalog already has all built-in ingredients and recipes.');
    } else {
      this.backupStatus.set(
        `Merged ${result.addedRecipes} new starter ${
          result.addedRecipes === 1 ? 'recipe' : 'recipes'
        } and ${result.addedIngredients} new ${
          result.addedIngredients === 1 ? 'ingredient' : 'ingredients'
        } (your inventory & edits were preserved).`
      );
    }
  }

  resetToStarter(): void {
    if (
      window.confirm(
        'Replace your current bar and recipes with the starter classic cocktail pack?'
      )
    ) {
      this.bar.resetToStarterPack();
      this.backupError.set(null);
      this.backupStatus.set('Restored starter pack.');
    }
  }

  startBlank(): void {
    if (
      window.confirm(
        'Clear all ingredients, inventory, and recipes to start from a completely blank slate?'
      )
    ) {
      this.bar.resetToBlank();
      this.backupError.set(null);
      this.backupStatus.set('Cleared all data to a blank slate.');
    }
  }
}
