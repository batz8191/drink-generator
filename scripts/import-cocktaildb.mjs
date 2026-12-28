import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'src', 'app', 'data');
const recipesDir = path.join(dataDir, 'recipes');
const outputPath = path.join(recipesDir, 'cocktaildb-recipes.ts');

function readJsonAuto(filePath) {
  const buf = fs.readFileSync(filePath);
  let text;
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    text = buf.slice(2).toString('utf16le');
  } else if (
    buf.length >= 3 &&
    buf[0] === 0xef &&
    buf[1] === 0xbb &&
    buf[2] === 0xbf
  ) {
    text = buf.slice(3).toString('utf8');
  } else {
    text = buf.toString('utf8');
  }
  return JSON.parse(text);
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeKey(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`.]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Ingredients that should not be tracked as inventory items
const IGNORED_INGREDIENTS = new Set([
  'ice',
  'water',
  'hot water',
  'boiling water',
  'carbonated soft drink',
]);

// Explicit normalized CocktailDB ingredient name -> canonical BarState ingredient ID
const INGREDIENT_MAP = {
  // Base Spirits
  bourbon: 'bourbon',
  'wild turkey': 'bourbon',
  'jim beam': 'bourbon',
  'jack daniels': 'bourbon',
  'tennessee whiskey': 'bourbon',
  'rye whiskey': 'rye-whiskey',
  scotch: 'scotch',
  'blended scotch': 'scotch',
  'johnnie walker': 'scotch',
  'islay single malt scotch': 'islay-scotch',
  'irish whiskey': 'irish-whiskey',
  'blended whiskey': 'blended-whiskey',
  'crown royal': 'blended-whiskey',
  whiskey: 'blended-whiskey',
  whisky: 'blended-whiskey',
  'yukon jack': 'blended-whiskey',
  gin: 'gin',
  'old tom gin': 'old-tom-gin',
  vodka: 'vodka',
  'absolut vodka': 'vodka',
  'absolut citron': 'citrus-vodka',
  'lime vodka': 'citrus-vodka',
  'vanilla vodka': 'flavored-vodka',
  'peach vodka': 'flavored-vodka',
  'raspberry vodka': 'flavored-vodka',
  'cranberry vodka': 'flavored-vodka',
  'absolut kurant': 'flavored-vodka',
  'absolut peppar': 'flavored-vodka',
  'light rum': 'white-rum',
  'white rum': 'white-rum',
  rum: 'white-rum',
  'bacardi limon': 'white-rum',
  'dark rum': 'dark-rum',
  'anejo rum': 'dark-rum',
  'blackstrap rum': 'dark-rum',
  'gold rum': 'dark-rum',
  'spiced rum': 'spiced-rum',
  'malibu rum': 'coconut-rum',
  'coconut liqueur': 'coconut-rum',
  '151 proof rum': 'overproof-rum',
  cachaca: 'cachaca',
  tequila: 'blanco-tequila',
  mezcal: 'mezcal',
  cognac: 'cognac',
  brandy: 'cognac',
  applejack: 'apple-brandy',
  'apple brandy': 'apple-brandy',
  pisco: 'pisco',
  absinthe: 'absinthe',
  pernod: 'absinthe',
  ricard: 'absinthe',
  anis: 'absinthe',
  everclear: 'everclear',
  'grain alcohol': 'everclear',

  // Liqueurs, Wines & Fortifieds
  'triple sec': 'orange-liqueur',
  cointreau: 'orange-liqueur',
  'grand marnier': 'orange-liqueur',
  'orange curacao': 'orange-liqueur',
  'blue curacao': 'blue-curacao',
  'green chartreuse': 'green-chartreuse',
  'yellow chartreuse': 'yellow-chartreuse',
  benedictine: 'benedictine',
  drambuie: 'drambuie',
  campari: 'campari',
  aperol: 'aperol',
  'amaro montenegro': 'amaro-averna',
  'sweet vermouth': 'sweet-vermouth',
  'rosso vermouth': 'sweet-vermouth',
  vermouth: 'sweet-vermouth',
  'dry vermouth': 'dry-vermouth',
  'lillet blanc': 'lillet-blanc',
  lillet: 'lillet-blanc',
  'dubonnet rouge': 'dubonnet',
  'st germain': 'elderflower-liqueur',
  'elderflower cordial': 'elderflower-liqueur',
  'maraschino liqueur': 'maraschino-liqueur',
  'cherry brandy': 'cherry-brandy',
  'cherry heering': 'cherry-brandy',
  'cherry liqueur': 'cherry-brandy',
  'apricot brandy': 'apricot-liqueur',
  'peach schnapps': 'peach-schnapps',
  'peachtree schnapps': 'peach-schnapps',
  'peach brandy': 'peach-schnapps',
  'chambord raspberry liqueur': 'raspberry-liqueur',
  'raspberry liqueur': 'raspberry-liqueur',
  'blackberry brandy': 'blackberry-liqueur',
  'creme de mure': 'blackberry-liqueur',
  'strawberry liqueur': 'strawberry-liqueur',
  'strawberry schnapps': 'strawberry-liqueur',
  'creme de cassis': 'creme-de-cassis',
  'blackcurrant cordial': 'creme-de-cassis',
  'midori melon liqueur': 'green-melon-liqueur',
  'melon liqueur': 'green-melon-liqueur',
  'banana liqueur': 'banana-liqueur',
  'creme de banane': 'banana-liqueur',
  'pisang ambon': 'banana-liqueur',
  'white creme de menthe': 'peppermint-schnapps',
  'green creme de menthe': 'peppermint-schnapps',
  'rumple minze': 'peppermint-schnapps',
  'white creme de cacao': 'white-creme-de-cacao',
  'dark creme de cacao': 'dark-creme-de-cacao',
  'creme de cacao': 'dark-creme-de-cacao',
  'chocolate liqueur': 'chocolate-liqueur',
  'godiva liqueur': 'chocolate-liqueur',
  kahlua: 'coffee-liqueur',
  'coffee liqueur': 'coffee-liqueur',
  'tia maria': 'coffee-liqueur',
  'coffee brandy': 'coffee-liqueur',
  amaretto: 'amaretto',
  frangelico: 'hazelnut-liqueur',
  'baileys irish cream': 'irish-cream',
  'irish cream': 'irish-cream',
  falernum: 'velvet-falernum',
  sambuca: 'sambuca',
  'black sambuca': 'sambuca',
  anisette: 'sambuca',
  ouzo: 'sambuca',
  galliano: 'galliano',
  jagermeister: 'jagermeister',
  'southern comfort': 'southern-comfort',
  'sloe gin': 'sloe-gin',
  goldschlager: 'cinnamon-schnapps',
  'hot damn': 'cinnamon-schnapps',
  firewater: 'cinnamon-schnapps',
  'butterscotch schnapps': 'butterscotch-schnapps',
  passoa: 'passionfruit-liqueur',
  champagne: 'prosecco',
  prosecco: 'prosecco',
  'red wine': 'claret-wine',
  'white wine': 'dry-white-wine',
  wine: 'dry-white-wine',
  port: 'port-wine',
  'ruby port': 'port-wine',
  sherry: 'sherry',
  beer: 'beer',
  lager: 'beer',
  corona: 'beer',
  'guinness stout': 'beer',

  // Bitters, Syrups & Extracts
  bitters: 'angostura-bitters',
  'angostura bitters': 'angostura-bitters',
  'orange bitters': 'orange-bitters',
  'peychaud bitters': 'peychauds-bitters',
  'peach bitters': 'peach-bitters',
  sugar: 'simple-syrup',
  'powdered sugar': 'simple-syrup',
  'sugar syrup': 'simple-syrup',
  'corn syrup': 'simple-syrup',
  'brown sugar': 'demerara-syrup',
  'demerara sugar': 'demerara-syrup',
  honey: 'honey-syrup',
  'honey syrup': 'honey-syrup',
  'maple syrup': 'maple-syrup',
  'agave syrup': 'agave-syrup',
  'orgeat syrup': 'orgeat',
  grenadine: 'grenadine',
  'passion fruit syrup': 'passionfruit-syrup',
  'passion fruit juice': 'passionfruit-syrup',
  'ginger syrup': 'ginger-syrup',
  'raspberry syrup': 'raspberry-syrup',
  'vanilla extract': 'vanilla-extract',
  vanilla: 'vanilla-extract',
  'vanilla syrup': 'vanilla-extract',
  'chocolate syrup': 'chocolate-syrup',
  chocolate: 'chocolate-syrup',
  'cocoa powder': 'chocolate-syrup',
  'hot chocolate': 'chocolate-syrup',

  // Mixers, Dairy, Fruit & Garnishes
  'lemon juice': 'lemon-juice',
  'fresh lemon juice': 'lemon-juice',
  lemon: 'lemon-juice',
  'lime juice': 'lime-juice',
  'fresh lime juice': 'lime-juice',
  'roses sweetened lime juice': 'lime-juice',
  lime: 'lime-juice',
  'orange juice': 'orange-juice',
  'grapefruit juice': 'grapefruit-juice',
  fresca: 'grapefruit-soda',
  'cranberry juice': 'cranberry-juice',
  'pineapple juice': 'pineapple-juice',
  'pineapple syrup': 'pineapple-juice',
  'apple juice': 'apple-juice',
  cider: 'apple-juice',
  'tomato juice': 'tomato-juice',
  'soda water': 'club-soda',
  'carbonated water': 'club-soda',
  'club soda': 'club-soda',
  'tonic water': 'tonic-water',
  'bitter lemon': 'tonic-water',
  'ginger beer': 'ginger-beer',
  'ginger ale': 'ginger-ale',
  'coca-cola': 'cola',
  'pepsi cola': 'cola',
  '7-up': 'lemon-lime-soda',
  sprite: 'lemon-lime-soda',
  'lemon-lime soda': 'lemon-lime-soda',
  'sweet and sour': 'sweet-and-sour',
  'sour mix': 'sweet-and-sour',
  lemonade: 'lemonade',
  'pink lemonade': 'lemonade',
  limeade: 'lemonade',
  'root beer': 'root-beer',
  sarsaparilla: 'root-beer',
  tea: 'tea',
  'iced tea': 'tea',
  espresso: 'espresso',
  coffee: 'hot-filter-coffee',
  milk: 'milk',
  'half-and-half': 'milk',
  'condensed milk': 'milk',
  'light cream': 'whipping-cream',
  cream: 'whipping-cream',
  'heavy cream': 'whipping-cream',
  'whipping cream': 'whipping-cream',
  'whipped cream': 'whipping-cream',
  'vanilla ice-cream': 'ice-cream',
  'cream of coconut': 'coconut-cream',
  'coconut milk': 'coconut-cream',
  'coconut syrup': 'coconut-cream',
  banana: 'banana',
  apple: 'apple',
  blackberries: 'blackberries',
  cherries: 'fresh-cherries',
  strawberries: 'strawberries',
  pineapple: 'pineapple',
  orange: 'orange-fruit',
  'blood orange': 'orange-fruit',
  mango: 'mango',
  kiwi: 'kiwi',
  cucumber: 'cucumber',
  mint: 'fresh-mint',
  'mint syrup': 'fresh-mint',
  rosemary: 'rosemary',
  'rosemary syrup': 'rosemary',
  ginger: 'fresh-ginger',
  'worcestershire sauce': 'worcestershire-sauce',
  'tabasco sauce': 'hot-sauce',
  'hot sauce': 'hot-sauce',
  'olive brine': 'olive-brine',
  'egg white': 'egg-white',
  egg: 'egg-yolk',
  'egg yolk': 'egg-yolk',
  'lemon peel': 'citrus-twist',
  'orange peel': 'citrus-twist',
  'orange spiral': 'citrus-twist',
  'lime peel': 'citrus-twist',
  'maraschino cherry': 'cocktail-cherry',
  cherry: 'cocktail-cherry',
  olive: 'olives',
  nutmeg: 'nutmeg',
  cinnamon: 'nutmeg',
  cloves: 'cloves',
  allspice: 'cloves',
  cardamom: 'cloves',
  salt: 'salt',
  'celery salt': 'salt',
};

const ALWAYS_OPTIONAL_IDS = new Set([
  'citrus-twist',
  'cocktail-cherry',
  'olives',
  'nutmeg',
  'salt',
]);

function inferMethod(instructions, category) {
  const text = (instructions || '').toLowerCase();
  if (/\bblend(?:ed|ing|er)?\b/.test(text)) return 'Blended';
  if (/\blayer(?:ed|ing)?\b/.test(text) || (category === 'Shot' && /\bfloat\b/.test(text))) {
    return 'Layered';
  }
  if (/\bshake(?:n|ing|r)?\b/.test(text)) return 'Shaken';
  if (/\bstir(?:red|ring)?\b|\bmixing\s+glass\b/.test(text)) return 'Stirred';
  return 'Built';
}

function normalizeGlass(strGlass) {
  if (!strGlass) return undefined;
  const g = strGlass.trim();
  const map = {
    'cocktail glass': 'Coupe',
    'old-fashioned glass': 'Rocks',
    'highball glass': 'Highball',
    'collins glass': 'Collins',
    'shot glass': 'Shot Glass',
    'champagne flute': 'Flute',
    'hurricane glass': 'Hurricane',
    'whiskey sour glass': 'Coupe',
    'martini glass': 'Martini',
    'wine glass': 'Wine Glass',
    'white wine glass': 'Wine Glass',
    'coffee mug': 'Mug',
    'irish coffee cup': 'Irish Coffee Mug',
    'copper mug': 'Copper Mug',
    'punch bowl': 'Punch Glass',
    'beer mug': 'Beer Mug',
    'beer pilsner': 'Pilsner',
    'pint glass': 'Pint Glass',
    'brandy snifter': 'Snifter',
    'margarita glass': 'Margarita',
    'nick and nora glass': 'Nick & Nora',
  };
  return map[g.toLowerCase()] ?? g;
}

function isGarnishMeasure(measure) {
  if (!measure) return false;
  return /\b(garnish|slice|wedge|wheel|twist|peel|sprig|rim|pinch|dust|top\b)/i.test(
    measure
  );
}

// 1. Collect existing curated recipe IDs & normalized names
const existingRecipeFiles = fs
  .readdirSync(recipesDir)
  .filter((f) => f.endsWith('.ts') && f !== 'cocktaildb-recipes.ts');

const existingSlugs = new Set();
const existingIds = new Set();

for (const file of existingRecipeFiles) {
  const content = fs.readFileSync(path.join(recipesDir, file), 'utf8');
  for (const m of content.matchAll(/^\s*id:\s*(['"])(.*?)\1,/gm)) {
    existingIds.add(m[2]);
  }
  for (const m of content.matchAll(/^\s*name:\s*(['"])(.*?)\1,/gm)) {
    existingSlugs.add(slugify(m[2]));
  }
}

// 2. Collect valid canonical ingredient IDs from starter-data.ts
const starterDataText = fs.readFileSync(
  path.join(dataDir, 'starter-data.ts'),
  'utf8'
);
const validIngredientIds = new Set();
for (const m of starterDataText.matchAll(/^\s*id:\s*(['"])(.*?)\1,/gm)) {
  validIngredientIds.add(m[2]);
}

// Verify every target in INGREDIENT_MAP exists in starter-data.ts
for (const [raw, target] of Object.entries(INGREDIENT_MAP)) {
  if (!validIngredientIds.has(target)) {
    throw new Error(
      `INGREDIENT_MAP maps "${raw}" -> "${target}", which does not exist in starter-data.ts!`
    );
  }
}

// 3. Process CocktailDB JSON files
const jsonFiles = fs
  .readdirSync(dataDir)
  .filter((f) => f.endsWith('.json'))
  .sort();

const importedRecipes = [];
const skippedReasons = {
  duplicate: [],
  nonAlcoholic: [],
  homemadeLiqueur: [],
  unmappedIngredient: [],
  noRequiredIngredients: [],
};
const unmappedCounts = new Map();

for (const file of jsonFiles) {
  const json = readJsonAuto(path.join(dataDir, file));
  const drinks = json?.drinks || [];

  for (const drink of drinks) {
    const name = String(drink.strDrink || '').trim();
    if (!name) continue;

    const nameSlug = slugify(name);
    if (existingSlugs.has(nameSlug)) {
      skippedReasons.duplicate.push(name);
      continue;
    }

    if (drink.strAlcoholic !== 'Alcoholic') {
      skippedReasons.nonAlcoholic.push(name);
      continue;
    }

    if (drink.strCategory === 'Homemade Liqueur') {
      skippedReasons.homemadeLiqueur.push(name);
      continue;
    }

    // Parse up to 15 ingredient/measure slots
    const mappedIngredients = [];
    const seenInDrink = new Set();
    const unmappedForDrink = [];

    for (let i = 1; i <= 15; i++) {
      const rawIng = drink[`strIngredient${i}`];
      if (!rawIng || !String(rawIng).trim()) continue;

      const rawKey = normalizeKey(String(rawIng));
      if (!rawKey || IGNORED_INGREDIENTS.has(rawKey)) continue;

      const rawMeasure = drink[`strMeasure${i}`]
        ? String(drink[`strMeasure${i}`]).replace(/\s+/g, ' ').trim()
        : '';

      let targetId = INGREDIENT_MAP[rawKey];
      let optional = false;

      // Handle lemon/lime wedges/slices/twists as optional garnish rather than juice
      if (
        (rawKey === 'lemon' || rawKey === 'lime' || rawKey === 'orange') &&
        isGarnishMeasure(rawMeasure)
      ) {
        targetId = 'citrus-twist';
        optional = true;
      }

      if (!targetId) {
        unmappedForDrink.push(rawKey);
        continue;
      }

      if (ALWAYS_OPTIONAL_IDS.has(targetId) || isGarnishMeasure(rawMeasure)) {
        optional = true;
      }

      if (seenInDrink.has(targetId)) {
        continue;
      }
      seenInDrink.add(targetId);

      mappedIngredients.push({
        ingredientId: targetId,
        amount: rawMeasure || (optional ? 'garnish' : 'to taste'),
        ...(optional ? { optional: true } : {}),
      });
    }

    if (unmappedForDrink.length > 0) {
      for (const u of unmappedForDrink) {
        unmappedCounts.set(u, (unmappedCounts.get(u) || 0) + 1);
      }
      skippedReasons.unmappedIngredient.push({
        name,
        missing: unmappedForDrink,
      });
      continue;
    }

    const requiredCount = mappedIngredients.filter((x) => !x.optional).length;
    if (requiredCount === 0) {
      skippedReasons.noRequiredIngredients.push(name);
      continue;
    }

    // Build tags cleanly
    const tagSet = new Set();
    if (drink.strIBA) {
      tagSet.add('IBA');
    }
    if (drink.strCategory === 'Shot') {
      tagSet.add('Shot');
    } else if (drink.strCategory === 'Punch / Party Drink') {
      tagSet.add('Punch');
    } else if (drink.strCategory === 'Coffee / Tea') {
      tagSet.add('Coffee & Tea');
    } else if (drink.strCategory === 'Beer') {
      tagSet.add('Beer');
    } else if (drink.strCategory === 'Shake') {
      tagSet.add('Creamy');
    }

    if (drink.strTags) {
      for (const rawTag of String(drink.strTags).split(',')) {
        const cleaned = rawTag.trim();
        if (cleaned && cleaned.toLowerCase() !== 'iba') {
          tagSet.add(cleaned);
        }
      }
    }

    // Generate unique recipe ID
    let id = nameSlug || `cdb-${drink.idDrink}`;
    if (existingIds.has(id)) {
      id = `${id}-cdb`;
    }
    existingIds.add(id);
    existingSlugs.add(nameSlug);

    const instructions = String(drink.strInstructions || '')
      .replace(/\r\n/g, '\n')
      .replace(/\n+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    importedRecipes.push({
      id,
      name,
      glassware: normalizeGlass(drink.strGlass),
      method: inferMethod(instructions, drink.strCategory),
      tags: Array.from(tagSet),
      ingredients: mappedIngredients,
      instructions:
        instructions || 'Combine ingredients with ice, mix well, and serve.',
    });
  }
}

importedRecipes.sort((a, b) => a.name.localeCompare(b.name));

// 4. Write generated TypeScript file
const fileContent = `// Auto-generated by scripts/import-cocktaildb.mjs from src/app/data/*.json
// Re-run with: node scripts/import-cocktaildb.mjs
import { CocktailRecipe } from '../../models/bar.models';

export const COCKTAILDB_RECIPES: CocktailRecipe[] = ${JSON.stringify(
  importedRecipes,
  null,
  2
)};
`;

fs.writeFileSync(outputPath, fileContent, 'utf8');

console.log('=== CocktailDB Import Summary ===');
console.log('Imported net-new recipes:', importedRecipes.length);
console.log('Skipped duplicates (kept curated):', skippedReasons.duplicate.length);
console.log('Skipped non-alcoholic:', skippedReasons.nonAlcoholic.length);
console.log('Skipped homemade liqueurs:', skippedReasons.homemadeLiqueur.length);
console.log(
  'Skipped due to unmapped novelty ingredients:',
  skippedReasons.unmappedIngredient.length
);
console.log(
  'Skipped (no required ingredients):',
  skippedReasons.noRequiredIngredients.length
);

if (unmappedCounts.size > 0) {
  console.log('\nUnmapped ingredients (frequency):');
  const sorted = Array.from(unmappedCounts.entries()).sort((a, b) => b[1] - a[1]);
  for (const [ing, count] of sorted) {
    console.log(`  ${String(count).padStart(3)}  ${ing}`);
  }
}
