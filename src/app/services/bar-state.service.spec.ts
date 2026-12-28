import { TestBed } from '@angular/core/testing';
import { BarStateService } from './bar-state.service';

describe('BarStateService', () => {
  let service: BarStateService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(BarStateService);
    service.resetToStarterPack();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('loads expanded starter ingredients, inventory, and 450+ unique recipes with valid references', () => {
    expect(service.ingredients().length).toBeGreaterThan(120);
    expect(service.recipes().length).toBeGreaterThanOrEqual(450);
    expect(service.makeableCount()).toBeGreaterThan(0);

    const seenRecipeIds = new Set<string>();
    const validIds = service.ingredientMap();
    for (const recipe of service.recipes()) {
      expect(seenRecipeIds.has(recipe.id))
        .withContext(`Duplicate recipe id "${recipe.id}"`)
        .toBeFalse();
      seenRecipeIds.add(recipe.id);
      expect(recipe.ingredients.length).toBeGreaterThan(0);
      for (const ing of recipe.ingredients) {
        expect(validIds.has(ing.ingredientId))
          .withContext(`Missing ingredient "${ing.ingredientId}" in recipe "${recipe.name}"`)
          .toBeTrue();
      }
    }
  });

  it('splits distinct herbal liqueurs and agave spirits', () => {
    const map = service.ingredientMap();
    expect(map.has('green-chartreuse')).toBeTrue();
    expect(map.has('yellow-chartreuse')).toBeTrue();
    expect(map.has('benedictine')).toBeTrue();
    expect(map.has('genepy')).toBeTrue();
    expect(map.has('drambuie')).toBeTrue();
    expect(map.has('blanco-tequila')).toBeTrue();
    expect(map.has('reposado-tequila')).toBeTrue();
    expect(map.has('mezcal')).toBeTrue();
    expect(map.has('scotch')).toBeTrue();
    expect(map.has('absinthe')).toBeTrue();
    expect(map.has('claret-wine')).toBeTrue();
    expect(map.has('sake')).toBeTrue();
    expect(map.has('mead')).toBeTrue();
    expect(map.has('white-creme-de-cacao')).toBeTrue();
    expect(map.has('dark-creme-de-cacao')).toBeTrue();
  });

  it('evaluates makeable drinks ignoring optional garnishes', () => {
    service.clearInventory();
    service.setInventoryState('cognac', true);
    service.setInventoryState('orange-liqueur', true);
    service.setInventoryState('lemon-juice', true);

    const sidecar = service
      .evaluatedRecipes()
      .find((ev) => ev.recipe.id === 'sidecar');
    expect(sidecar?.canMake).toBeTrue();
    expect(sidecar?.missingRequiredIds.length).toBe(0);
  });

  it('matches ingredients by alias (e.g. Triple Sec -> Orange Liqueur, Midori -> Green Melon Liqueur)', () => {
    const orangeLiqueur = service.ingredientMap().get('orange-liqueur');
    expect(orangeLiqueur).toBeDefined();
    expect(
      service.matchesIngredientQuery(orangeLiqueur!, 'Triple Sec')
    ).toBeTrue();
    expect(
      service.matchesIngredientQuery(orangeLiqueur!, 'cointreau')
    ).toBeTrue();

    const melon = service.ingredientMap().get('green-melon-liqueur');
    expect(melon).toBeDefined();
    expect(service.matchesIngredientQuery(melon!, 'Midori')).toBeTrue();
  });

  it('ranks next bottle recommendations by immediate drink unlocks', () => {
    service.clearInventory();
    service.setInventoryState('cognac', true);
    service.setInventoryState('orange-liqueur', true);
    service.setInventoryState('lemon-juice', true);
    service.setInventoryState('lime-juice', true);
    service.setInventoryState('simple-syrup', true);

    const recs = service.bottleRecommendations();
    const whiteRumRec = recs.find((r) => r.ingredient.id === 'white-rum');
    expect(whiteRumRec).toBeDefined();
    const unlockedIds = whiteRumRec!.immediateUnlocks.map((d) => d.id);
    expect(unlockedIds).toContain('daiquiri');
    expect(unlockedIds).toContain('between-the-sheets');
  });

  it('migrates v1 JSON backups seamlessly to v2 while preserving inventory and recipes', () => {
    const v1Backup = JSON.stringify({
      version: 1,
      ingredients: [
        { id: 'tequila', name: 'Tequila', category: 'base-spirit', aliases: [] },
        { id: 'herbal-liqueur', name: 'Herbal Liqueur', category: 'liqueur', aliases: [] },
        { id: 'heavy-cream', name: 'Heavy Cream', category: 'mixer-garnish', aliases: [] },
        { id: 'lime-juice', name: 'Lime Juice', category: 'mixer-garnish', aliases: [] },
      ],
      inventoryIds: ['tequila', 'heavy-cream'],
      recipes: [
        {
          id: 'vieux-carre',
          name: 'Vieux Carré',
          tags: ['Classic'],
          ingredients: [{ ingredientId: 'herbal-liqueur', amount: '0.25 oz' }],
          instructions: 'Stir.',
        },
        {
          id: 'custom-tequila',
          name: 'Custom Tequila',
          tags: [],
          ingredients: [
            { ingredientId: 'tequila', amount: '2 oz' },
            { ingredientId: 'lime-juice', amount: '1 oz' },
          ],
          instructions: 'Shake.',
        },
      ],
    });

    const summary = service.importBackupJson(v1Backup);
    expect(summary.ingredientCount).toBeGreaterThan(90);
    expect(service.inventoryIdSet().has('blanco-tequila')).toBeTrue();
    expect(service.inventoryIdSet().has('whipping-cream')).toBeTrue();

    const vc = service.recipes().find((r) => r.id === 'vieux-carre');
    expect(vc?.ingredients[0].ingredientId).toBe('benedictine');

    const custom = service.recipes().find((r) => r.id === 'custom-tequila');
    expect(custom?.ingredients[0].ingredientId).toBe('blanco-tequila');
  });

  it('migrates v2 state if legacy herbal-liqueur or tequila IDs are still present', () => {
    const partialV2 = JSON.stringify({
      version: 2,
      ingredients: [
        { id: 'herbal-liqueur', name: 'Herbal Liqueur', category: 'liqueur', aliases: [] },
        { id: 'bourbon', name: 'Bourbon', category: 'base-spirit', aliases: [] },
      ],
      inventoryIds: ['bourbon', 'herbal-liqueur'],
      recipes: [],
    });

    service.importBackupJson(partialV2);
    expect(service.ingredientMap().has('herbal-liqueur')).toBeFalse();
    expect(service.ingredientMap().has('green-chartreuse')).toBeTrue();
    expect(service.ingredientMap().has('yellow-chartreuse')).toBeTrue();
    expect(service.ingredientMap().has('benedictine')).toBeTrue();
    expect(service.ingredientMap().has('genepy')).toBeTrue();
    expect(service.ingredientMap().has('drambuie')).toBeTrue();
    expect(service.inventoryIdSet().has('green-chartreuse')).toBeTrue();
  });

  it('supports adding custom recipes and exporting/importing JSON backups', () => {
    const created = service.saveRecipe({
      name: 'House Special',
      description: 'Test drink',
      glassware: 'Coupe',
      method: 'Shaken',
      tags: ['Custom'],
      ingredients: [
        { ingredientId: 'bourbon', amount: '2 oz' },
        { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      ],
      instructions: 'Shake and strain.',
    });

    const json = service.exportBackupJson();
    service.resetToBlank();
    expect(service.recipes().length).toBe(0);

    const restored = service.importBackupJson(json);
    expect(restored.recipeCount).toBeGreaterThan(450);
    expect(service.recipes().some((r) => r.id === created.id)).toBeTrue();
  });

  it('non-destructively merges missing starter recipes without losing custom recipes or inventory', () => {
    service.resetToBlank();
    const customIng = service.addIngredient({
      name: 'Bourbon',
      category: 'base-spirit',
      addToInventory: true,
    });
    const customRecipe = service.saveRecipe({
      name: 'My Secret Drink',
      tags: ['Custom'],
      ingredients: [{ ingredientId: customIng.id, amount: '2 oz' }],
      instructions: 'Pour neat.',
    });

    const merged = service.mergeStarterCatalog();
    expect(merged.addedRecipes).toBeGreaterThanOrEqual(450);
    expect(service.inventoryIdSet().has(customIng.id)).toBeTrue();
    expect(service.recipes().some((r) => r.id === customRecipe.id)).toBeTrue();
  });

  it('saves, clears, clamps, and persists 0-10 drink ratings through JSON backup', () => {
    expect(service.getRating('sidecar')).toBeNull();

    service.setRating('sidecar', 9);
    service.setRating('old-fashioned', 0);
    service.setRating('negroni', 15);
    expect(service.getRating('sidecar')).toBe(9);
    expect(service.getRating('old-fashioned')).toBe(0);
    expect(service.getRating('negroni')).toBe(10);

    const evaluatedSidecar = service
      .evaluatedRecipes()
      .find((ev) => ev.recipe.id === 'sidecar');
    expect(evaluatedSidecar?.rating).toBe(9);

    const backup = service.exportBackupJson();
    service.resetToBlank();
    expect(service.getRating('sidecar')).toBeNull();

    service.importBackupJson(backup);
    expect(service.getRating('sidecar')).toBe(9);
    expect(service.getRating('old-fashioned')).toBe(0);
    expect(service.getRating('negroni')).toBe(10);

    service.setRating('sidecar', null);
    expect(service.getRating('sidecar')).toBeNull();
  });
});
