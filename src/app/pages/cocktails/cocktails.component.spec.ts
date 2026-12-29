import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CocktailsComponent } from './cocktails.component';
import { BarStateService } from '../../services/bar-state.service';

describe('CocktailsComponent', () => {
  let bar: BarStateService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CocktailsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    bar = TestBed.inject(BarStateService);
    bar.resetToStarterPack();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('updates the DOM immediately when adding a new cocktail, even if missing an ingredient while on Can Make Now', () => {
    const fixture = TestBed.createComponent(CocktailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.availabilityMode()).toBe('makeable');

    component.openNewRecipeEditor();
    component.formName.set('Midnight Smoke Test');
    component.formRows.set([
      { ingredientId: 'mezcal', amount: '2 oz', optional: false }, // not in starter inventory
      { ingredientId: 'lime-juice', amount: '0.75 oz', optional: false },
    ]);
    component.formInstructions.set('Shake and strain.');
    component.saveRecipe();
    fixture.detectChanges();

    expect(component.editorOpen()).toBeFalse();
    expect(component.availabilityMode()).toBe('all');

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Midnight Smoke Test');
  });

  it('detects duplicate cocktail names case- and accent-insensitively in editor and paste modals', () => {
    const fixture = TestBed.createComponent(CocktailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.openNewRecipeEditor();
    component.formName.set('vieux carre');
    expect(component.duplicateEditorRecipe()?.id).toBe('vieux-carre');

    // Editing the existing recipe should not flag itself as a duplicate
    const existing = bar.recipes().find((r) => r.id === 'vieux-carre')!;
    component.openEditRecipeEditor(existing);
    expect(component.duplicateEditorRecipe()).toBeNull();

    // Paste modal duplicate detection
    component.openPasteModal();
    component.pasteRawText.set('Sidecar\n2 oz cognac\n3/4 oz Cointreau\n3/4 oz lemon juice');
    expect(component.duplicatePasteRecipe()?.id).toBe('sidecar');
  });
});
