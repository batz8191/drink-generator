import { CocktailRecipe } from '../../models/bar.models';

export const LIQUEUR_WINE_DESSERT_RECIPES: CocktailRecipe[] = [
  // =========================================================================
  // APERITIFS, SPRITZES & FORTIFIED WINES
  // =========================================================================
  {
    id: 'aperol-spritz',
    name: 'Aperol Spritz',
    description: 'Sunlit Italian sparkling aperitif with bittersweet citrus notes.',
    glassware: 'Wine Glass',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Sparkling', 'Aperitif', 'Refreshing'],
    ingredients: [
      { ingredientId: 'prosecco', amount: '3 oz' },
      { ingredientId: 'aperol', amount: '2 oz' },
      { ingredientId: 'club-soda', amount: '1 oz' },
      { ingredientId: 'citrus-twist', amount: '1 orange slice', optional: true },
    ],
    instructions:
      'Fill a large wine glass with ice. Pour sparkling wine first, then Aperol, then a splash of club soda. Give one gentle stir and garnish with an orange slice.',
  },
  {
    id: 'hugo-spritz',
    name: 'Hugo Spritz',
    description: 'Delicate floral spritz of elderflower liqueur, sparkling wine, soda, and mint.',
    glassware: 'Wine Glass',
    method: 'Built',
    tags: ['Modern Classic', 'Sparkling', 'Floral', 'Refreshing'],
    ingredients: [
      { ingredientId: 'elderflower-liqueur', amount: '1.5 oz' },
      { ingredientId: 'prosecco', amount: '3 oz' },
      { ingredientId: 'club-soda', amount: '1 oz' },
      { ingredientId: 'fresh-mint', amount: '6–8 leaves' },
      { ingredientId: 'citrus-twist', amount: '1 lime wheel', optional: true },
    ],
    instructions:
      'Add mint leaves and elderflower liqueur to a large wine glass, fill with ice, top with sparkling wine and club soda, and stir gently.',
  },
  {
    id: 'americano',
    name: 'Americano',
    description: 'Low-ABV Italian classic of Campari, sweet vermouth, and crisp club soda.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Aperitif', 'Bitter', 'Low-ABV'],
    ingredients: [
      { ingredientId: 'campari', amount: '1.5 oz' },
      { ingredientId: 'sweet-vermouth', amount: '1.5 oz' },
      { ingredientId: 'club-soda', amount: '3 oz' },
      { ingredientId: 'citrus-twist', amount: '1 orange slice', optional: true },
    ],
    instructions:
      'Build Campari and sweet vermouth over plenty of ice in a highball glass, top with cold club soda, and garnish with an orange slice.',
  },
  {
    id: 'negroni-sbagliato',
    name: 'Negroni Sbagliato',
    description: 'Milan’s "mistaken" Negroni swapping gin for lively sparkling wine.',
    glassware: 'Rocks',
    method: 'Built',
    tags: ['Classic', 'Sparkling', 'Aperitif', 'Bitter'],
    ingredients: [
      { ingredientId: 'campari', amount: '1 oz' },
      { ingredientId: 'sweet-vermouth', amount: '1 oz' },
      { ingredientId: 'prosecco', amount: '1.5 oz' },
      { ingredientId: 'citrus-twist', amount: '1 orange slice', optional: true },
    ],
    instructions:
      'Pour Campari and sweet vermouth over a large ice cube in a rocks glass, top with chilled sparkling wine, and give one gentle lift.',
  },
  {
    id: 'kir-royale',
    name: 'Kir Royale',
    description: 'Effortlessly chic French aperitif of crème de cassis topped with chilled bubbly.',
    glassware: 'Flute',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Sparkling', 'Aperitif'],
    ingredients: [
      { ingredientId: 'creme-de-cassis', amount: '0.5 oz' },
      { ingredientId: 'prosecco', amount: '4 oz' },
    ],
    instructions:
      'Pour crème de cassis into the bottom of a chilled champagne flute and slowly top with cold sparkling wine.',
  },
  {
    id: 'kir',
    name: 'Kir',
    description: 'Burgundian aperitif combining crisp dry white wine with blackcurrant crème de cassis.',
    glassware: 'Wine Glass',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Aperitif', 'Low-ABV'],
    ingredients: [
      { ingredientId: 'dry-white-wine', amount: '4 oz' },
      { ingredientId: 'creme-de-cassis', amount: '0.5 oz' },
    ],
    instructions:
      'Pour crème de cassis into a chilled white wine glass and top with crisp dry white wine.',
  },
  {
    id: 'bamboo',
    name: 'Bamboo',
    description: 'Crisp, low-ABV 1890s Yokohama classic uniting dry sherry and dry vermouth.',
    glassware: 'Coupe',
    method: 'Stirred',
    tags: ['Classic', 'Low-ABV', 'Aperitif'],
    ingredients: [
      { ingredientId: 'sherry', amount: '1.5 oz' },
      { ingredientId: 'dry-vermouth', amount: '1.5 oz' },
      { ingredientId: 'orange-bitters', amount: '2 dashes' },
      { ingredientId: 'angostura-bitters', amount: '1 dash' },
      { ingredientId: 'citrus-twist', amount: '1 lemon twist', optional: true },
    ],
    instructions:
      'Stir dry sherry, dry vermouth, and bitters over ice until frigid. Strain into a chilled coupe and express a lemon twist.',
  },
  {
    id: 'adonis',
    name: 'Adonis',
    description: 'Silky, nutty low-ABV aperitif pairing sherry with sweet vermouth and orange bitters.',
    glassware: 'Coupe',
    method: 'Stirred',
    tags: ['Classic', 'Low-ABV', 'Aperitif'],
    ingredients: [
      { ingredientId: 'sherry', amount: '1.5 oz' },
      { ingredientId: 'sweet-vermouth', amount: '1.5 oz' },
      { ingredientId: 'orange-bitters', amount: '2 dashes' },
      { ingredientId: 'citrus-twist', amount: '1 orange twist', optional: true },
    ],
    instructions:
      'Stir sherry, sweet vermouth, and orange bitters over ice for 25 seconds. Strain into a chilled coupe and garnish with an orange twist.',
  },
  {
    id: 'sherry-cobbler',
    name: 'Sherry Cobbler',
    description: '19th-century crushed-ice refresher of sherry, orange liqueur, and fresh berries.',
    glassware: 'Goblet',
    method: 'Shaken',
    tags: ['Classic', 'Low-ABV', 'Fruity', 'Refreshing'],
    ingredients: [
      { ingredientId: 'sherry', amount: '3 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.5 oz' },
      { ingredientId: 'simple-syrup', amount: '0.5 oz' },
      { ingredientId: 'blackberries', amount: '3 berries', optional: true },
      { ingredientId: 'fresh-mint', amount: '1 sprig', optional: true },
    ],
    instructions:
      'Shake sherry, orange liqueur, and simple syrup with ice. Strain over a glass mounded with crushed ice and crown with berries and mint.',
  },
  {
    id: 'claret-sangria',
    name: 'Classic Claret Sangria',
    description: 'Juicy Spanish-inspired red wine punch enriched with cognac, orange liqueur, and fruit.',
    glassware: 'Wine Glass',
    method: 'Built',
    tags: ['Classic', 'Fruity', 'Refreshing'],
    ingredients: [
      { ingredientId: 'claret-wine', amount: '4 oz' },
      { ingredientId: 'cognac', amount: '0.75 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.5 oz' },
      { ingredientId: 'orange-juice', amount: '1 oz' },
      { ingredientId: 'apple', amount: '3 diced pieces' },
      { ingredientId: 'fresh-cherries', amount: '3 pitted cherries', optional: true },
    ],
    instructions:
      'Combine claret / dry red wine, cognac, orange liqueur, orange juice, and diced apple (plus optional fresh cherries) in a large ice-filled wine glass and stir gently.',
  },
  {
    id: 'port-tonic',
    name: 'Port & Tonic',
    description: 'Crisp Portuguese afternoon refresher pairing rich Port wine with tonic and citrus.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'Low-ABV', 'Refreshing', 'Aperitif'],
    ingredients: [
      { ingredientId: 'port-wine', amount: '2 oz' },
      { ingredientId: 'tonic-water', amount: '4 oz' },
      { ingredientId: 'citrus-twist', amount: '1 lemon wheel', optional: true },
      { ingredientId: 'fresh-mint', amount: '1 sprig', optional: true },
    ],
    instructions:
      'Fill a highball or wine glass with ice, pour in chilled Port wine, top with tonic water, stir lightly, and garnish with lemon and mint.',
  },

  // =========================================================================
  // HERBAL, SAKE, MEAD & FRUIT LIQUEUR STARS
  // =========================================================================
  {
    id: 'alpine-genepy-sour',
    name: 'Alpine Génépy Sour',
    description: 'Bright mountain-herb sour showcasing floral Génépy, lemon, and honey.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Modern Classic', 'Herbal', 'Sour'],
    ingredients: [
      { ingredientId: 'genepy', amount: '1.5 oz' },
      { ingredientId: 'gin', amount: '0.75 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'honey-syrup', amount: '0.5 oz' },
      { ingredientId: 'egg-white', amount: '0.5 oz', optional: true },
    ],
    instructions:
      'Dry shake all ingredients if using egg white, then shake hard with ice for 15 seconds. Double strain into a chilled coupe.',
  },
  {
    id: 'genepy-spritz',
    name: 'Génépy Spritz',
    description: 'Breezy French-Alps aperitif pairing herbal Génépy with sparkling wine and soda.',
    glassware: 'Wine Glass',
    method: 'Built',
    tags: ['Herbal', 'Sparkling', 'Aperitif', 'Refreshing'],
    ingredients: [
      { ingredientId: 'genepy', amount: '1.5 oz' },
      { ingredientId: 'prosecco', amount: '3 oz' },
      { ingredientId: 'club-soda', amount: '1 oz' },
      { ingredientId: 'citrus-twist', amount: '1 lemon twist', optional: true },
    ],
    instructions:
      'Build Génépy, chilled sparkling wine, and club soda over plenty of ice in a wine glass, stir gently, and garnish with a lemon twist.',
  },
  {
    id: 'saketini',
    name: 'Saketini',
    description: 'Silky, floral Martini riff substituting clean Japanese sake for dry vermouth.',
    glassware: 'Martini',
    method: 'Stirred',
    tags: ['Modern Classic', 'Spirit-Forward'],
    ingredients: [
      { ingredientId: 'gin', amount: '2 oz' },
      { ingredientId: 'sake', amount: '1 oz' },
      { ingredientId: 'cucumber', amount: '1 thin ribbon', optional: true },
    ],
    instructions:
      'Stir gin and chilled sake over ice for 25–30 seconds until icy cold. Strain into a chilled martini glass and garnish with a cucumber ribbon.',
  },
  {
    id: 'sake-elderflower-fizz',
    name: 'Sake Blossom Fizz',
    description: 'Delicate, aromatic cooler uniting sake, elderflower liqueur, lemon, and club soda.',
    glassware: 'Highball',
    method: 'Shaken',
    tags: ['Floral', 'Refreshing', 'Low-ABV'],
    ingredients: [
      { ingredientId: 'sake', amount: '2.5 oz' },
      { ingredientId: 'elderflower-liqueur', amount: '0.75 oz' },
      { ingredientId: 'lemon-juice', amount: '0.5 oz' },
      { ingredientId: 'club-soda', amount: '2 oz' },
      { ingredientId: 'cucumber', amount: '2 slices', optional: true },
    ],
    instructions:
      'Shake sake, elderflower liqueur, and fresh lemon juice briefly with ice. Strain into an ice-filled highball glass and top with club soda.',
  },
  {
    id: 'mead-spritz',
    name: 'Honeyed Mead Spritz',
    description: 'Golden, gently floral highball lifting chilled mead with lemon, bitters, and soda.',
    glassware: 'Wine Glass',
    method: 'Built',
    tags: ['Refreshing', 'Low-ABV', 'Aperitif'],
    ingredients: [
      { ingredientId: 'mead', amount: '3.5 oz' },
      { ingredientId: 'lemon-juice', amount: '0.5 oz' },
      { ingredientId: 'club-soda', amount: '2 oz' },
      { ingredientId: 'orange-bitters', amount: '2 dashes' },
      { ingredientId: 'citrus-twist', amount: '1 lemon wheel', optional: true },
    ],
    instructions:
      'Fill a wine glass with ice, pour in chilled mead, fresh lemon juice, and orange bitters, top with club soda, and stir lightly.',
  },
  {
    id: 'vikings-knees',
    name: "Viking's Knees",
    description: 'Nordic riff on the Bee’s Knees swapping honey syrup for aromatic mead.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Modern Classic', 'Sour'],
    ingredients: [
      { ingredientId: 'gin', amount: '1.5 oz' },
      { ingredientId: 'mead', amount: '1.5 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'citrus-twist', amount: '1 lemon twist', optional: true },
    ],
    instructions:
      'Shake gin, mead, and fresh lemon juice hard with ice. Double strain into a chilled coupe and express a lemon twist.',
  },
  {
    id: 'amaretto-sour',
    name: 'Amaretto Sour',
    description: 'Toasted almond sweetness sharpened with bright lemon and a touch of bourbon.',
    glassware: 'Rocks',
    method: 'Shaken',
    tags: ['Classic', 'Sour'],
    ingredients: [
      { ingredientId: 'amaretto', amount: '1.5 oz' },
      { ingredientId: 'bourbon', amount: '0.75 oz' },
      { ingredientId: 'lemon-juice', amount: '1 oz' },
      { ingredientId: 'simple-syrup', amount: '0.25 oz' },
      { ingredientId: 'egg-white', amount: '0.5 oz', optional: true },
      { ingredientId: 'cocktail-cherry', amount: '1 cherry', optional: true },
    ],
    instructions:
      'Dry shake all ingredients if using egg white, then shake hard with ice for 15 seconds. Strain into a rocks glass over fresh ice and garnish with a cherry.',
  },
  {
    id: 'midori-sour',
    name: 'Midori Sour',
    description: 'Bright, sweet-tart melon cooler topped with crisp club soda.',
    glassware: 'Rocks',
    method: 'Shaken',
    tags: ['Classic', 'Fruity', 'Refreshing'],
    ingredients: [
      { ingredientId: 'green-melon-liqueur', amount: '2 oz' },
      { ingredientId: 'lemon-juice', amount: '0.5 oz' },
      { ingredientId: 'lime-juice', amount: '0.5 oz' },
      { ingredientId: 'club-soda', amount: '2 oz' },
    ],
    instructions:
      'Shake green melon liqueur, lemon juice, and lime juice with ice. Strain over fresh ice in a rocks glass and top with club soda.',
  },
  {
    id: 'apricot-lady',
    name: 'Apricot Lady',
    description: 'Velvety, sun-ripened cocktail pairing apricot liqueur, white rum, and citrus.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'Fruity', 'Sour'],
    ingredients: [
      { ingredientId: 'white-rum', amount: '1.5 oz' },
      { ingredientId: 'apricot-liqueur', amount: '0.75 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.5 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'egg-white', amount: '0.5 oz', optional: true },
    ],
    instructions:
      'Dry shake all ingredients if using egg white, then shake vigorously with ice. Double strain into a chilled coupe.',
  },
  {
    id: 'cherry-heering-sour',
    name: 'Cherry Heering Sour',
    description: 'Deep ruby sour balancing rich cherry brandy, bourbon, fresh cherries, and lemon.',
    glassware: 'Rocks',
    method: 'Shaken',
    tags: ['Fruity', 'Sour'],
    ingredients: [
      { ingredientId: 'cherry-brandy', amount: '1 oz' },
      { ingredientId: 'bourbon', amount: '1 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'simple-syrup', amount: '0.25 oz' },
      { ingredientId: 'fresh-cherries', amount: '2–3 fresh cherries', optional: true },
    ],
    instructions:
      'Shake cherry brandy, bourbon, fresh lemon juice, and simple syrup hard with ice. Strain over fresh ice and garnish with fresh cherries.',
  },

  // =========================================================================
  // CREAM, MILK, ICE CREAM & AFTER-DINNER DESSERTS
  // =========================================================================
  {
    id: 'grasshopper',
    name: 'Grasshopper',
    description: 'Mint-chocolate after-dinner dessert drink with crème de menthe and white crème de cacao.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'IBA', 'Creamy', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'peppermint-schnapps', amount: '1 oz' },
      { ingredientId: 'white-creme-de-cacao', amount: '1 oz' },
      { ingredientId: 'whipping-cream', amount: '1 oz' },
    ],
    instructions:
      'Combine equal parts green crème de menthe / peppermint schnapps, white crème de cacao, and whipping cream in a shaker with ice. Shake hard and strain into a chilled coupe.',
  },
  {
    id: 'brandy-milk-punch',
    name: 'New Orleans Brandy Milk Punch',
    description: 'Silky brunch & nightcap staple of cognac, milk, vanilla extract, and nutmeg.',
    glassware: 'Rocks',
    method: 'Shaken',
    tags: ['Classic', 'Creamy', 'Brunch'],
    ingredients: [
      { ingredientId: 'cognac', amount: '1.5 oz' },
      { ingredientId: 'milk', amount: '3 oz' },
      { ingredientId: 'simple-syrup', amount: '0.5 oz' },
      { ingredientId: 'vanilla-extract', amount: '0.25 tsp' },
      { ingredientId: 'nutmeg', amount: 'freshly grated', optional: true },
    ],
    instructions:
      'Shake cognac, cold milk, simple syrup, and vanilla extract hard with ice until frothy. Strain over fresh ice in a rocks glass and dust with freshly grated nutmeg.',
  },
  {
    id: 'bourbon-milk-punch',
    name: 'Bourbon Milk Punch',
    description: 'Velvety Southern brunch classic with bourbon, cold milk, cream, and vanilla.',
    glassware: 'Rocks',
    method: 'Shaken',
    tags: ['Classic', 'Creamy', 'Brunch'],
    ingredients: [
      { ingredientId: 'bourbon', amount: '2 oz' },
      { ingredientId: 'milk', amount: '2 oz' },
      { ingredientId: 'whipping-cream', amount: '1 oz' },
      { ingredientId: 'simple-syrup', amount: '0.5 oz' },
      { ingredientId: 'vanilla-extract', amount: '0.25 tsp' },
      { ingredientId: 'nutmeg', amount: 'freshly grated', optional: true },
    ],
    instructions:
      'Shake bourbon, milk, whipping cream, simple syrup, and vanilla extract vigorously with ice until frothy. Strain over fresh ice and grate nutmeg on top.',
  },
  {
    id: 'hummer',
    name: 'The Hummer',
    description: 'Detroit’s iconic boozy milkshake blending white rum, coffee liqueur, and ice cream.',
    glassware: 'Hurricane',
    method: 'Blended',
    tags: ['Classic', 'Creamy', 'Coffee', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'white-rum', amount: '1.5 oz' },
      { ingredientId: 'coffee-liqueur', amount: '1.5 oz' },
      { ingredientId: 'ice-cream', amount: '2 scoops' },
    ],
    instructions:
      'Blend white rum, coffee liqueur, and vanilla ice cream with a few ice cubes until thick and smooth. Pour into a chilled glass.',
  },
  {
    id: 'mudslide',
    name: 'Frozen Mudslide',
    description: 'Indulgent chocolate-coffee dessert shake with vodka, coffee liqueur, Irish cream, and ice cream.',
    glassware: 'Hurricane',
    method: 'Blended',
    tags: ['Modern Classic', 'Creamy', 'Coffee', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'vodka', amount: '1 oz' },
      { ingredientId: 'coffee-liqueur', amount: '1 oz' },
      { ingredientId: 'irish-cream', amount: '1 oz' },
      { ingredientId: 'ice-cream', amount: '2 scoops' },
    ],
    instructions:
      'Blend vodka, coffee liqueur, Irish cream, and vanilla ice cream until thick and velvety. Serve in a chilled hurricane or coupe glass.',
  },
  {
    id: 'banana-banshee',
    name: 'Banana Banshee',
    description: 'Retro creamy dessert cocktail marrying banana liqueur, white crème de cacao, and cream.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'Creamy', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'banana-liqueur', amount: '1.5 oz' },
      { ingredientId: 'white-creme-de-cacao', amount: '0.75 oz' },
      { ingredientId: 'whipping-cream', amount: '1.5 oz' },
    ],
    instructions:
      'Shake banana liqueur, white crème de cacao, and whipping cream hard with ice until frothy. Strain into a chilled coupe.',
  },
  {
    id: 'toasted-almond',
    name: 'Toasted Almond',
    description: 'Nutty, creamy dessert sipper of amaretto, coffee liqueur, and milk or cream.',
    glassware: 'Rocks',
    method: 'Built',
    tags: ['Classic', 'Creamy', 'Coffee', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'amaretto', amount: '1 oz' },
      { ingredientId: 'coffee-liqueur', amount: '1 oz' },
      { ingredientId: 'milk', amount: '2 oz' },
      { ingredientId: 'whipping-cream', amount: '0.5 oz', optional: true },
    ],
    instructions:
      'Pour amaretto, coffee liqueur, and cold milk over ice in a rocks glass and stir gently until creamy.',
  },
  {
    id: 'nutty-irishman',
    name: 'Nutty Irishman',
    description: 'Cozy hot-or-iced hazelnut and Irish cream treat with freshly brewed coffee.',
    glassware: 'Mug',
    method: 'Built',
    tags: ['Creamy', 'Coffee', 'Warm', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'irish-cream', amount: '1 oz' },
      { ingredientId: 'hazelnut-liqueur', amount: '1 oz' },
      { ingredientId: 'hot-filter-coffee', amount: '4 oz' },
      { ingredientId: 'whipping-cream', amount: '1 oz', optional: true },
    ],
    instructions:
      'Pour Irish cream and hazelnut liqueur into a warmed mug, top with hot filter coffee, stir gently, and optionally float lightly whipped cream on top.',
  },
];
