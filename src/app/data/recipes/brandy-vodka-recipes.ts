import { CocktailRecipe } from '../../models/bar.models';

export const BRANDY_VODKA_RECIPES: CocktailRecipe[] = [
  // =========================================================================
  // COGNAC, APPLE BRANDY & PISCO
  // =========================================================================
  {
    id: 'sidecar',
    name: 'Sidecar',
    description: 'Crisp, balanced cognac sour brightened with orange liqueur and lemon.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'IBA', 'Sour', 'Citrus'],
    ingredients: [
      { ingredientId: 'cognac', amount: '2 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.75 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'citrus-twist', amount: '1 orange twist', optional: true },
    ],
    instructions:
      'Optionally rim a chilled coupe with sugar. Add cognac, orange liqueur, and lemon juice to a shaker with ice. Shake hard for 12–15 seconds and double strain into the coupe. Garnish with an orange twist.',
  },
  {
    id: 'between-the-sheets',
    name: 'Between the Sheets',
    description: 'A bolder, split-base sibling to the Sidecar pairing cognac and white rum.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'IBA', 'Sour', 'Split-Base'],
    ingredients: [
      { ingredientId: 'cognac', amount: '1 oz' },
      { ingredientId: 'white-rum', amount: '1 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.75 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'citrus-twist', amount: '1 lemon twist', optional: true },
    ],
    instructions:
      'Combine cognac, white rum, orange liqueur, and lemon juice in a shaker with ice. Shake vigorously until well chilled and strain into a chilled coupe. Express a lemon twist over the top.',
  },
  {
    id: 'brandy-alexander',
    name: 'Brandy Alexander',
    description: 'Velvety dessert classic uniting cognac, dark crème de cacao, and cream.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'IBA', 'Creamy', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'cognac', amount: '1.5 oz' },
      { ingredientId: 'dark-creme-de-cacao', amount: '1 oz' },
      { ingredientId: 'whipping-cream', amount: '1 oz' },
      { ingredientId: 'nutmeg', amount: 'freshly grated', optional: true },
    ],
    instructions:
      'Shake cognac, dark crème de cacao, and whipping cream hard with plenty of ice until frothy and chilled. Strain into a chilled coupe and grate fresh nutmeg over the top.',
  },
  {
    id: 'stinger',
    name: 'Stinger',
    description: 'Brisk, minty two-ingredient digestif pairing cognac with crème de menthe.',
    glassware: 'Rocks',
    method: 'Stirred',
    tags: ['Classic', 'IBA', 'After-Dinner', 'Spirit-Forward'],
    ingredients: [
      { ingredientId: 'cognac', amount: '2 oz' },
      { ingredientId: 'peppermint-schnapps', amount: '0.75 oz' },
      { ingredientId: 'fresh-mint', amount: '1 sprig', optional: true },
    ],
    instructions:
      'Stir cognac and white crème de menthe / peppermint schnapps over ice until frigid. Strain over crushed ice in a rocks glass or neat into a coupe.',
  },
  {
    id: 'champs-elysees',
    name: 'Champs-Élysées',
    description: 'Opulent Parisian Sidecar variation replacing orange liqueur with Green Chartreuse.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'Herbal', 'Sour'],
    ingredients: [
      { ingredientId: 'cognac', amount: '2 oz' },
      { ingredientId: 'green-chartreuse', amount: '0.5 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'simple-syrup', amount: '0.5 oz' },
      { ingredientId: 'angostura-bitters', amount: '2 dashes' },
    ],
    instructions:
      'Shake cognac, Green Chartreuse, fresh lemon juice, simple syrup, and bitters vigorously with ice. Double strain into a chilled coupe.',
  },
  {
    id: 'japanese-cocktail',
    name: 'Japanese Cocktail',
    description: 'Jerry Thomas’s 1862 gem combining cognac, nutty orgeat, and aromatic bitters.',
    glassware: 'Coupe',
    method: 'Stirred',
    tags: ['Classic', 'Spirit-Forward'],
    ingredients: [
      { ingredientId: 'cognac', amount: '2 oz' },
      { ingredientId: 'orgeat', amount: '0.5 oz' },
      { ingredientId: 'angostura-bitters', amount: '2 dashes' },
      { ingredientId: 'citrus-twist', amount: '1 lemon twist', optional: true },
    ],
    instructions:
      'Stir cognac, orgeat, and Angostura bitters over ice until well chilled. Strain into a chilled coupe and express a lemon twist.',
  },
  {
    id: 'horses-neck',
    name: "Horse's Neck",
    description: 'Tall, refreshing classic of cognac, crisp ginger ale, and aromatic bitters.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Highball', 'Refreshing'],
    ingredients: [
      { ingredientId: 'cognac', amount: '2 oz' },
      { ingredientId: 'ginger-ale', amount: '4 oz' },
      { ingredientId: 'angostura-bitters', amount: '2 dashes' },
      { ingredientId: 'citrus-twist', amount: '1 long lemon spiral', optional: true },
    ],
    instructions:
      'Drape a long spiral of lemon peel inside a highball glass, fill with ice, add cognac and ginger ale, and finish with Angostura bitters.',
  },
  {
    id: 'corpse-reviver-1',
    name: 'Corpse Reviver No. 1',
    description: 'Autumnal stirred classic marrying cognac, apple brandy, and sweet vermouth.',
    glassware: 'Coupe',
    method: 'Stirred',
    tags: ['Classic', 'Spirit-Forward', 'Split-Base'],
    ingredients: [
      { ingredientId: 'cognac', amount: '1.5 oz' },
      { ingredientId: 'apple-brandy', amount: '0.75 oz' },
      { ingredientId: 'sweet-vermouth', amount: '0.75 oz' },
    ],
    instructions:
      'Stir cognac, apple brandy (Calvados), and sweet vermouth over ice until well chilled. Strain into a chilled coupe.',
  },
  {
    id: 'b-and-b',
    name: 'B&B (Bénédictine & Brandy)',
    description: 'Classic fireside digestif pairing cognac with honeyed herbal Bénédictine.',
    glassware: 'Snifter',
    method: 'Stirred',
    tags: ['Classic', 'After-Dinner', 'Spirit-Forward', 'Herbal'],
    ingredients: [
      { ingredientId: 'cognac', amount: '1.5 oz' },
      { ingredientId: 'benedictine', amount: '1 oz' },
    ],
    instructions:
      'Pour cognac and Bénédictine into a snifter neat or over a single large ice cube in a rocks glass and swirl gently.',
  },
  {
    id: 'brandy-crusta',
    name: 'Brandy Crusta',
    description: '1850s New Orleans predecessor to the Sidecar layered with maraschino and bitters.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'IBA', 'Sour', 'Citrus'],
    ingredients: [
      { ingredientId: 'cognac', amount: '2 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.5 oz' },
      { ingredientId: 'maraschino-liqueur', amount: '0.25 oz' },
      { ingredientId: 'lemon-juice', amount: '0.5 oz' },
      { ingredientId: 'angostura-bitters', amount: '2 dashes' },
      { ingredientId: 'citrus-twist', amount: '1 wide lemon peel', optional: true },
    ],
    instructions:
      'Shake cognac, orange liqueur, maraschino liqueur, lemon juice, and bitters with ice. Strain into a sugar-rimmed glass lined with a wide strip of lemon peel.',
  },
  {
    id: 'jack-rose',
    name: 'Jack Rose',
    description: 'Crisp orchard classic of apple brandy, fresh lemon or lime, and ruby grenadine.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'Sour', 'Fruity'],
    ingredients: [
      { ingredientId: 'apple-brandy', amount: '2 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'grenadine', amount: '0.5 oz' },
      { ingredientId: 'apple', amount: '1 thin apple fan', optional: true },
    ],
    instructions:
      'Shake apple brandy, fresh lemon juice, and grenadine vigorously with ice. Double strain into a chilled coupe and garnish with a thin apple slice.',
  },
  {
    id: 'autumn-apple-cider-sour',
    name: 'Orchard Apple Brandy Sour',
    description: 'Crisp harvest cocktail blending apple brandy, fresh apple cider, maple, and lemon.',
    glassware: 'Rocks',
    method: 'Shaken',
    tags: ['Fruity', 'Sour'],
    ingredients: [
      { ingredientId: 'apple-brandy', amount: '1.5 oz' },
      { ingredientId: 'apple-juice', amount: '2 oz' },
      { ingredientId: 'lemon-juice', amount: '0.5 oz' },
      { ingredientId: 'maple-syrup', amount: '0.5 oz' },
      { ingredientId: 'apple', amount: '2 apple slices', optional: true },
      { ingredientId: 'nutmeg', amount: 'pinch of cinnamon', optional: true },
    ],
    instructions:
      'Shake apple brandy, apple cider, lemon juice, and maple syrup with ice. Strain over fresh ice in a rocks glass and garnish with crisp apple slices.',
  },
  {
    id: 'pisco-sour',
    name: 'Pisco Sour',
    description: 'South America’s iconic frothy grape-brandy sour dotted with aromatic bitters.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Classic', 'IBA', 'Sour'],
    ingredients: [
      { ingredientId: 'pisco', amount: '2 oz' },
      { ingredientId: 'lime-juice', amount: '1 oz' },
      { ingredientId: 'simple-syrup', amount: '0.75 oz' },
      { ingredientId: 'egg-white', amount: '0.75 oz' },
      { ingredientId: 'angostura-bitters', amount: '3 drops' },
    ],
    instructions:
      'Dry shake pisco, fresh lime juice, simple syrup, and egg white for 15 seconds. Add ice, shake hard, double strain into a chilled coupe, and dot the foam with Angostura bitters.',
  },

  // =========================================================================
  // VODKA
  // =========================================================================
  {
    id: 'cosmopolitan',
    name: 'Cosmopolitan',
    description: 'Tart, jewel-toned vodka cocktail with orange liqueur, cranberry, and lime.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Modern Classic', 'IBA', 'Citrus', 'Fruity'],
    ingredients: [
      { ingredientId: 'vodka', amount: '1.5 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.75 oz' },
      { ingredientId: 'cranberry-juice', amount: '1 oz' },
      { ingredientId: 'lime-juice', amount: '0.5 oz' },
      { ingredientId: 'citrus-twist', amount: '1 orange twist', optional: true },
    ],
    instructions:
      'Combine vodka, orange liqueur, cranberry juice, and fresh lime juice in a shaker with ice. Shake until icy cold, strain into a chilled coupe, and garnish with an orange twist.',
  },
  {
    id: 'french-martini',
    name: 'French Martini',
    description: 'Silky, fruity vodka cocktail blending raspberry liqueur and pineapple juice.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Modern Classic', 'IBA', 'Fruity'],
    ingredients: [
      { ingredientId: 'vodka', amount: '1.5 oz' },
      { ingredientId: 'raspberry-liqueur', amount: '0.5 oz' },
      { ingredientId: 'pineapple-juice', amount: '1.5 oz' },
    ],
    instructions:
      'Shake vodka, raspberry liqueur, and pineapple juice vigorously with ice for 15 seconds to build a frothy crown. Strain into a chilled coupe.',
  },
  {
    id: 'moscow-mule',
    name: 'Moscow Mule',
    description: 'Zesty, icy-cold highball of vodka, fresh lime, and fiery ginger beer.',
    glassware: 'Copper Mug',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Refreshing', 'Highball'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'lime-juice', amount: '0.5 oz' },
      { ingredientId: 'ginger-beer', amount: '4 oz' },
      { ingredientId: 'fresh-mint', amount: '1 sprig', optional: true },
    ],
    instructions:
      'Fill a copper mug or highball glass with ice. Add vodka and fresh lime juice, top with ginger beer, stir gently, and garnish with lime or mint.',
  },
  {
    id: 'bloody-mary',
    name: 'Bloody Mary',
    description: 'Savory, spiced brunch staple of vodka, tomato juice, lemon, and Worcestershire.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Savory', 'Brunch'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'tomato-juice', amount: '4 oz' },
      { ingredientId: 'lemon-juice', amount: '0.5 oz' },
      { ingredientId: 'worcestershire-sauce', amount: '3 dashes' },
      { ingredientId: 'hot-sauce', amount: '2–3 dashes' },
      { ingredientId: 'celery-bitters', amount: '2 dashes', optional: true },
      { ingredientId: 'salt', amount: '1 pinch', optional: true },
      { ingredientId: 'olives', amount: '2 olives', optional: true },
    ],
    instructions:
      'Roll all ingredients gently back and forth with ice between two tins (avoid vigorous shaking) and pour into a tall ice-filled glass. Garnish with olives or lemon.',
  },
  {
    id: 'espresso-martini',
    name: 'Espresso Martini',
    description: 'Rich, frothy late-night pick-me-up of vodka, coffee liqueur, and espresso.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Modern Classic', 'IBA', 'Coffee', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'coffee-liqueur', amount: '0.5 oz' },
      { ingredientId: 'espresso', amount: '1 oz' },
      { ingredientId: 'simple-syrup', amount: '0.25 oz', optional: true },
    ],
    instructions:
      'Add vodka, coffee liqueur, chilled espresso, and optional simple syrup to a shaker with ice. Shake vigorously for 15 seconds to build a silky crema, then double strain into a chilled coupe.',
  },
  {
    id: 'white-russian',
    name: 'White Russian',
    description: 'Decadent, creamy coffee cocktail built right over ice.',
    glassware: 'Rocks',
    method: 'Built',
    tags: ['Classic', 'Creamy', 'Coffee', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'coffee-liqueur', amount: '1 oz' },
      { ingredientId: 'whipping-cream', amount: '1 oz' },
    ],
    instructions:
      'Pour vodka and coffee liqueur into a rocks glass filled with ice. Slowly float whipping cream over the top and stir gently if desired.',
  },
  {
    id: 'black-russian',
    name: 'Black Russian',
    description: 'Bold two-ingredient coffee nightcap of vodka and coffee liqueur over ice.',
    glassware: 'Rocks',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Coffee', 'After-Dinner'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'coffee-liqueur', amount: '1 oz' },
    ],
    instructions:
      'Pour vodka and coffee liqueur over ice in a rocks glass and stir gently until chilled.',
  },
  {
    id: 'lemon-drop',
    name: 'Lemon Drop Martini',
    description: 'Crisp, sweet-tart vodka sour with orange liqueur and bright lemon.',
    glassware: 'Martini',
    method: 'Shaken',
    tags: ['Modern Classic', 'IBA', 'Sour', 'Citrus'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'orange-liqueur', amount: '0.5 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'simple-syrup', amount: '0.5 oz' },
    ],
    instructions:
      'Optionally rim a chilled martini glass with sugar. Shake vodka, orange liqueur, fresh lemon juice, and simple syrup hard with ice and double strain.',
  },
  {
    id: 'vodka-martini',
    name: 'Vodka Martini',
    description: 'Ultra-clean, crisp Martini showcasing icy vodka and dry vermouth.',
    glassware: 'Martini',
    method: 'Stirred',
    tags: ['Classic', 'Spirit-Forward'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2.5 oz' },
      { ingredientId: 'dry-vermouth', amount: '0.5 oz' },
      { ingredientId: 'olives', amount: '2 olives', optional: true },
      { ingredientId: 'citrus-twist', amount: '1 lemon twist', optional: true },
    ],
    instructions:
      'Stir vodka and dry vermouth over plenty of ice for 30 seconds until frigid. Strain into a chilled martini glass and garnish with olives or a lemon twist.',
  },
  {
    id: 'sea-breeze',
    name: 'Sea Breeze',
    description: 'Refreshing coastal cooler pairing vodka with tart cranberry and ruby grapefruit.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Refreshing', 'Fruity'],
    ingredients: [
      { ingredientId: 'vodka', amount: '1.5 oz' },
      { ingredientId: 'cranberry-juice', amount: '3 oz' },
      { ingredientId: 'grapefruit-juice', amount: '1.5 oz' },
      { ingredientId: 'citrus-twist', amount: '1 lime wedge', optional: true },
    ],
    instructions:
      'Build vodka, cranberry juice, and grapefruit juice over ice in a highball glass, stir gently, and garnish with lime.',
  },
  {
    id: 'salty-dog',
    name: 'Salty Dog',
    description: 'Bright vodka-and-grapefruit highball lifted by a savory salted rim.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'Refreshing', 'Citrus'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'grapefruit-juice', amount: '4 oz' },
      { ingredientId: 'salt', amount: 'for rim' },
    ],
    instructions:
      'Rim a highball glass with kosher salt, fill with ice, pour in vodka and fresh grapefruit juice, and stir.',
  },
  {
    id: 'screwdriver',
    name: 'Screwdriver',
    description: 'Effortless brunch classic of chilled vodka and fresh-squeezed orange juice.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'Brunch', 'Citrus'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'orange-juice', amount: '4 oz' },
    ],
    instructions:
      'Fill a highball glass with ice, add vodka, top with chilled orange juice, and stir gently.',
  },
  {
    id: 'sex-on-the-beach',
    name: 'Sex on the Beach',
    description: 'Juicy peach, orange, and cranberry vodka cooler built for summer.',
    glassware: 'Highball',
    method: 'Built',
    tags: ['Classic', 'IBA', 'Fruity', 'Refreshing'],
    ingredients: [
      { ingredientId: 'vodka', amount: '1.5 oz' },
      { ingredientId: 'peach-schnapps', amount: '0.75 oz' },
      { ingredientId: 'orange-juice', amount: '2 oz' },
      { ingredientId: 'cranberry-juice', amount: '2 oz' },
    ],
    instructions:
      'Combine vodka, peach schnapps, orange juice, and cranberry juice over ice in a highball glass and stir gently.',
  },
  {
    id: 'blue-lagoon',
    name: 'Blue Lagoon',
    description: 'Electric-blue citrus refresher of vodka, Blue Curaçao, lemon, and club soda.',
    glassware: 'Hurricane',
    method: 'Shaken',
    tags: ['Classic', 'Citrus', 'Refreshing'],
    ingredients: [
      { ingredientId: 'vodka', amount: '1.5 oz' },
      { ingredientId: 'blue-curacao', amount: '1 oz' },
      { ingredientId: 'lemon-juice', amount: '0.75 oz' },
      { ingredientId: 'simple-syrup', amount: '0.5 oz' },
      { ingredientId: 'club-soda', amount: '2 oz' },
      { ingredientId: 'cocktail-cherry', amount: '1 cherry', optional: true },
    ],
    instructions:
      'Shake vodka, Blue Curaçao, lemon juice, and simple syrup with ice. Strain over fresh ice, top with club soda, and garnish with a cherry.',
  },
  {
    id: 'pornstar-martini',
    name: 'Pornstar Martini',
    description: 'Lush modern favorite of vanilla-accented vodka, passion fruit, lime, and bubbly.',
    glassware: 'Coupe',
    method: 'Shaken',
    tags: ['Modern Classic', 'IBA', 'Fruity', 'Sparkling'],
    ingredients: [
      { ingredientId: 'vodka', amount: '2 oz' },
      { ingredientId: 'passionfruit-syrup', amount: '1 oz' },
      { ingredientId: 'lime-juice', amount: '0.5 oz' },
      { ingredientId: 'vanilla-extract', amount: '2 drops' },
      { ingredientId: 'prosecco', amount: '2 oz' },
    ],
    instructions:
      'Shake vodka, passion fruit syrup, lime juice, and a couple drops of vanilla extract hard with ice. Double strain into a chilled coupe and serve with chilled sparkling wine on the side (or floated on top).',
  },
];
