import { TestBed } from '@angular/core/testing';
import { STARTER_INGREDIENTS } from '../data/starter-data';
import { RecipeParserService } from './recipe-parser.service';

describe('RecipeParserService', () => {
  let parser: RecipeParserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    parser = TestBed.inject(RecipeParserService);
  });

  it('parses a standard cocktail recipe with fractions, aliases, garnish, glassware, and method', () => {
    const sample = `
      Sidecar
      Ingredients:
      - 2 oz VSOP Cognac
      - 3/4 oz Cointreau
      - ¾ oz freshly squeezed lemon juice
      Garnish: orange twist

      Directions:
      Add all ingredients to a shaker with ice and shake hard. Double strain into a chilled coupe.
    `;

    const draft = parser.parse(sample, STARTER_INGREDIENTS);

    expect(draft.name).toBe('Sidecar');
    expect(draft.method).toBe('Shaken');
    expect(draft.glassware).toBe('Coupe');
    expect(draft.instructions).toContain('shaker with ice');
    expect(draft.ingredients.length).toBe(4);

    expect(draft.ingredients[0].matchedIngredientId).toBe('cognac');
    expect(draft.ingredients[0].amount).toBe('2 oz');

    expect(draft.ingredients[1].matchedIngredientId).toBe('orange-liqueur');
    expect(draft.ingredients[1].amount).toBe('0.75 oz');

    expect(draft.ingredients[2].matchedIngredientId).toBe('lemon-juice');
    expect(draft.ingredients[2].amount).toBe('0.75 oz');

    expect(draft.ingredients[3].matchedIngredientId).toBe('citrus-twist');
    expect(draft.ingredients[3].optional).toBeTrue();
  });

  it('parses mixed Unicode fractions, ml units, stirred method, and specific herbal liqueurs', () => {
    const sample = `
      Vieux Carré Variant
      1½ ounces rye whiskey
      22.5 ml Carpano Antica sweet vermouth
      0.5 oz DOM Bénédictine
      2 dashes Peychaud's bitters
      Stir all ingredients in a mixing glass with ice and strain into a rocks glass.
    `;

    const draft = parser.parse(sample, STARTER_INGREDIENTS);

    expect(draft.name).toBe('Vieux Carré Variant');
    expect(draft.method).toBe('Stirred');
    expect(draft.glassware).toBe('Rocks');
    expect(draft.ingredients[0].amount).toBe('1.5 oz');
    expect(draft.ingredients[0].matchedIngredientId).toBe('rye-whiskey');
    expect(draft.ingredients[1].amount).toBe('22.5 ml');
    expect(draft.ingredients[1].matchedIngredientId).toBe('sweet-vermouth');
    expect(draft.ingredients[2].matchedIngredientId).toBe('benedictine');
    expect(draft.ingredients[3].matchedIngredientId).toBe('peychauds-bitters');
  });

  it('flags unknown ingredients cleanly without dropping them', () => {
    const sample = `
      Yuzu Spritz
      2 oz St-Germain
      1 oz fresh yuzu juice
      Top with Prosecco
    `;

    const draft = parser.parse(sample, STARTER_INGREDIENTS);

    expect(draft.ingredients.length).toBe(3);
    expect(draft.ingredients[0].matchedIngredientId).toBe('elderflower-liqueur');
    expect(draft.ingredients[1].matchedIngredientId).toBeNull();
    expect(draft.ingredients[1].rawName).toBe('fresh yuzu juice');
    expect(draft.ingredients[2].matchedIngredientId).toBe('prosecco');
    expect(draft.ingredients[2].amount).toBe('to top');
  });

  it('parses fraction slash (1⁄2), superscript/subscript (¹⁄₂, 1³⁄₄), and vulgar Unicode fractions', () => {
    const sample = `
      Fraction Showcase
      1¹⁄₂ oz bourbon
      1⁄2 oz Cointreau
      ³⁄₄ oz fresh lemon juice
      1 1⁄4 oz club soda
      ¹/₄ oz simple syrup
      ½ oz lime juice
      Shake and strain into a coupe.
    `;

    const draft = parser.parse(sample, STARTER_INGREDIENTS);

    expect(draft.ingredients.length).toBe(6);
    expect(draft.ingredients[0].amount).toBe('1.5 oz');
    expect(draft.ingredients[0].matchedIngredientId).toBe('bourbon');

    expect(draft.ingredients[1].amount).toBe('0.5 oz');
    expect(draft.ingredients[1].matchedIngredientId).toBe('orange-liqueur');

    expect(draft.ingredients[2].amount).toBe('0.75 oz');
    expect(draft.ingredients[2].matchedIngredientId).toBe('lemon-juice');

    expect(draft.ingredients[3].amount).toBe('1.25 oz');
    expect(draft.ingredients[3].matchedIngredientId).toBe('club-soda');

    expect(draft.ingredients[4].amount).toBe('0.25 oz');
    expect(draft.ingredients[4].matchedIngredientId).toBe('simple-syrup');

    expect(draft.ingredients[5].amount).toBe('0.5 oz');
    expect(draft.ingredients[5].matchedIngredientId).toBe('lime-juice');
  });

  it('recognizes cocktail names that start with a number (e.g. 100 Year Old Cigar, 50/50 Martini)', () => {
    const cigar = `
      100 Year Old Cigar
      1 3/4 oz aged rum
      1/2 oz Bénédictine
      1/2 oz peated Scotch
      1/4 oz Cynar
      1 dash Angostura bitters
      Stir all ingredients with ice and strain into a rocks glass.
    `;

    const draft = parser.parse(cigar, STARTER_INGREDIENTS);
    expect(draft.name).toBe('100 Year Old Cigar');
    expect(draft.method).toBe('Stirred');
    expect(draft.glassware).toBe('Rocks');
    expect(draft.ingredients.length).toBe(5);
    expect(draft.ingredients[0].matchedIngredientId).toBe('dark-rum');
    expect(draft.ingredients[0].amount).toBe('1.75 oz');

    const fiftyFifty = `
      50/50 Martini
      1.5 oz gin
      1.5 oz dry vermouth
      1 dash orange bitters
      Stir with ice and strain into a martini glass.
    `;
    const draft2 = parser.parse(fiftyFifty, STARTER_INGREDIENTS);
    expect(draft2.name).toBe('50/50 Martini');
    expect(draft2.ingredients.length).toBe(3);
  });

  it('does not mistake a title-less ingredient list starting with a measurement for a title', () => {
    const noTitle = `
      2 oz bourbon
      3/4 oz lemon juice
      3/4 oz simple syrup
    `;
    const draft = parser.parse(noTitle, STARTER_INGREDIENTS);
    expect(draft.name).toBe('');
    expect(draft.ingredients.length).toBe(3);
  });
});
