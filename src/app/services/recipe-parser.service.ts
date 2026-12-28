import { Injectable } from '@angular/core';
import { Ingredient } from '../models/bar.models';

export interface ParsedIngredientLine {
  rawLine: string;
  amount: string;
  rawName: string;
  matchedIngredientId: string | null;
  matchedIngredientName: string | null;
  optional: boolean;
}

export interface ParsedRecipeDraft {
  name: string;
  glassware: string;
  method: string;
  instructions: string;
  ingredients: ParsedIngredientLine[];
}

const UNICODE_FRACTIONS: Record<string, string> = {
  '¼': '1/4',
  '½': '1/2',
  '¾': '3/4',
  '⅐': '1/7',
  '⅑': '1/9',
  '⅒': '1/10',
  '⅓': '1/3',
  '⅔': '2/3',
  '⅕': '1/5',
  '⅖': '2/5',
  '⅗': '3/5',
  '⅘': '4/5',
  '⅙': '1/6',
  '⅚': '5/6',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
};

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
};

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

const UNIT_PATTERN =
  '(?:fl\\.?\\s*oz\\.?|ounces?|oz\\.?|milliliters?|ml\\.?|cl\\.?|dashes?|dash|drops?|drop|barspoons?|bar\\s*spoons?|bsp\\.?|teaspoons?|tsps?\\.?|tablespoons?|tbsps?\\.?|cups?|cup|parts?|part|shots?|shot|scoops?|scoop|leaves?|leaf|sprigs?|sprig|slices?|slice|wedges?|wedge|wheels?|wheel|twists?|twist|peels?|peel|rinses?|rinse|splashes?|splash|pinches?|pinch|berries|cherries|olives)';

const QUANTITY_UNIT_REGEX = new RegExp(
  `^(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?(?:\\s*[-–—]\\s*\\d+(?:\\.\\d+)?)?)\\s*(${UNIT_PATTERN})?\\b\\s*(?:of\\s+)?(.+)$`,
  'i'
);

const DESCRIPTIVE_AMOUNT_REGEX =
  /^(top\s+with|splash\s+of|rinse\s+of|float\s+of|pinch\s+of|dash\s+of|few\s+dashes\s+of)\s+(.+)$/i;

const GLASSWARE_KEYWORDS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bcoupe\b/i, label: 'Coupe' },
  { pattern: /\bnick\s*(?:&|and)\s*nora\b/i, label: 'Nick & Nora' },
  { pattern: /\b(?:double\s+)?rocks\b|\bold[- ]fashioned\s+glass\b|\blowball\b/i, label: 'Rocks' },
  { pattern: /\bcollins\b/i, label: 'Collins' },
  { pattern: /\bhighball\b|\btall\s+glass\b/i, label: 'Highball' },
  { pattern: /\bmartini\s+glass\b|\bcocktail\s+glass\b/i, label: 'Martini' },
  { pattern: /\bflute\b/i, label: 'Flute' },
  { pattern: /\bhurricane\b/i, label: 'Hurricane' },
  { pattern: /\bcopper\s+mug\b|\bmule\s+mug\b/i, label: 'Copper Mug' },
  { pattern: /\bwine\s+glass\b/i, label: 'Wine Glass' },
  { pattern: /\btiki\s+mug\b/i, label: 'Tiki Mug' },
  { pattern: /\bjulep\s+cup\b/i, label: 'Julep Cup' },
  { pattern: /\bsnifter\b/i, label: 'Snifter' },
  { pattern: /\bmug\b/i, label: 'Mug' },
];

const STOP_WORDS = new Set([
  'fresh',
  'freshly',
  'squeezed',
  'pressed',
  'chilled',
  'cold',
  'hot',
  'warm',
  'optional',
  'garnish',
  'to',
  'for',
  'with',
  'and',
  'or',
  'the',
  'a',
  'an',
  'of',
  'good',
  'quality',
  'quality',
  'fine',
  'strained',
  'homemade',
  'rich',
  'pure',
  'real',
  'such',
  'as',
  'like',
]);

@Injectable({ providedIn: 'root' })
export class RecipeParserService {
  parse(rawText: string, catalog: Ingredient[]): ParsedRecipeDraft {
    const normalizedText = this.replaceUnicodeFractions(rawText);
    const lines = normalizedText
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*[-*•·▪︎▸]\s*/, '').trim())
      .filter((line) => line.length > 0);

    let name = '';
    let glassware = '';
    let explicitMethod = '';
    const ingredientLines: ParsedIngredientLine[] = [];
    const instructionLines: string[] = [];

    let section: 'header' | 'ingredients' | 'instructions' = 'header';

    for (const line of lines) {
      // Section headings
      if (/^ingredients\s*:?\s*$/i.test(line)) {
        section = 'ingredients';
        continue;
      }
      if (/^(?:instructions?|directions?|method|preparation|steps?|how\s+to\s+make)\s*:?\s*$/i.test(line)) {
        section = 'instructions';
        continue;
      }

      // Inline labeled metadata
      const glassMatch = line.match(/^glass(?:ware)?\s*:\s*(.+)$/i);
      if (glassMatch) {
        glassware = glassMatch[1].trim();
        continue;
      }

      const methodMatch = line.match(/^method\s*:\s*(shaken|stirred|built|blended|layered)\b/i);
      if (methodMatch) {
        explicitMethod = this.capitalize(methodMatch[1]);
        continue;
      }

      const garnishMatch = line.match(/^garnish\s*:\s*(.+)$/i);
      if (garnishMatch) {
        const garnishItems = garnishMatch[1]
          .split(/\s*(?:,|and|or)\s+/i)
          .map((s) => s.trim())
          .filter(Boolean);
        for (const item of garnishItems) {
          ingredientLines.push(this.parseIngredientLine(item, catalog, true));
        }
        continue;
      }

      const inlineInstructions = line.match(
        /^(?:instructions?|directions?|method|preparation)\s*:\s*(.+)$/i
      );
      if (inlineInstructions) {
        section = 'instructions';
        instructionLines.push(inlineInstructions[1].trim());
        continue;
      }

      // First non-measurement short line is likely the cocktail title
      if (
        section === 'header' &&
        !name &&
        !this.looksLikeHeaderIngredient(line, catalog) &&
        !this.looksLikeInstructionSentence(line) &&
        line.length <= 70
      ) {
        name = line.replace(/^#+\s*/, '').replace(/:$/, '').trim();
        continue;
      }

      if (section === 'instructions') {
        instructionLines.push(line.replace(/^\d+[.)]\s*/, '').trim());
        continue;
      }

      if (this.looksLikeIngredientLine(line)) {
        section = 'ingredients';
        ingredientLines.push(this.parseIngredientLine(line, catalog, false));
        continue;
      }

      if (section === 'ingredients' && !this.looksLikeInstructionSentence(line) && line.length <= 45) {
        ingredientLines.push(this.parseIngredientLine(line, catalog, false));
        continue;
      }

      // Otherwise treat as instructions
      section = 'instructions';
      instructionLines.push(line.replace(/^\d+[.)]\s*/, '').trim());
    }

    const instructions = instructionLines.join(' ').trim();
    const detectedMethod = explicitMethod || this.detectMethod(instructions);
    const detectedGlass = glassware || this.detectGlassware(instructions);

    return {
      name,
      glassware: detectedGlass,
      method: detectedMethod,
      instructions,
      ingredients: ingredientLines,
    };
  }

  matchIngredient(rawName: string, catalog: Ingredient[]): Ingredient | null {
    const cleaned = this.normalizeText(rawName);
    if (!cleaned) return null;

    // Strip common trailing garnish descriptors for matching
    const withoutParen = this.normalizeText(rawName.replace(/\([^)]*\)/g, ' '));
    const parenMatches = Array.from(rawName.matchAll(/\(([^)]+)\)/g)).map((m) =>
      this.normalizeText(m[1])
    );

    const candidatesToTest = [cleaned, withoutParen, ...parenMatches].filter(Boolean);

    // 1. Exact match on canonical name or alias
    for (const candidateText of candidatesToTest) {
      for (const ing of catalog) {
        const names = [ing.name, ...ing.aliases].map((n) => this.normalizeText(n));
        if (names.includes(candidateText)) {
          return ing;
        }
      }
    }

    // 2. Whole-word phrase containment (prefer longest matching alias/name)
    let bestPhraseMatch: { ingredient: Ingredient; score: number } | null = null;
    for (const candidateText of candidatesToTest) {
      for (const ing of catalog) {
        const terms = [ing.name, ...ing.aliases]
          .map((n) => this.normalizeText(n))
          .filter((t) => t.length >= 3);

        for (const term of terms) {
          const escaped = this.escapeRegex(term);
          const regex = new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`);
          if (regex.test(candidateText)) {
            const score = term.length * 10 + (term === this.normalizeText(ing.name) ? 2 : 0);
            if (!bestPhraseMatch || score > bestPhraseMatch.score) {
              bestPhraseMatch = { ingredient: ing, score };
            }
          }
        }
      }
    }
    if (bestPhraseMatch) {
      return bestPhraseMatch.ingredient;
    }

    // 3. Token overlap scoring (ignoring filler words like "fresh", "chilled")
    const inputTokens = this.tokenize(withoutParen || cleaned);
    if (inputTokens.length === 0) return null;

    let bestTokenMatch: { ingredient: Ingredient; score: number } | null = null;
    for (const ing of catalog) {
      const termLists = [ing.name, ...ing.aliases].map((t) => this.tokenize(this.normalizeText(t)));
      for (const termTokens of termLists) {
        if (termTokens.length === 0) continue;
        const overlap = termTokens.filter((t) => inputTokens.includes(t)).length;
        const coverage = overlap / termTokens.length;
        if (overlap > 0 && coverage >= 0.75) {
          const score = overlap * 10 + coverage * 5 - Math.abs(inputTokens.length - termTokens.length);
          if (!bestTokenMatch || score > bestTokenMatch.score) {
            bestTokenMatch = { ingredient: ing, score };
          }
        }
      }
    }

    return bestTokenMatch?.ingredient ?? null;
  }

  private parseIngredientLine(
    rawLine: string,
    catalog: Ingredient[],
    forcedOptional: boolean
  ): ParsedIngredientLine {
    const line = rawLine.trim();
    const optional =
      forcedOptional ||
      /\b(?:optional|opt\.?|garnish|for\s+rim|to\s+garnish|for\s+garnish)\b/i.test(line);

    let amount = '';
    let namePart = line;

    const descMatch = line.match(DESCRIPTIVE_AMOUNT_REGEX);
    if (descMatch) {
      amount = this.normalizeAmountLabel(descMatch[1]);
      namePart = descMatch[2].trim();
    } else {
      const qtyMatch = line.match(QUANTITY_UNIT_REGEX);
      if (qtyMatch) {
        const qty = this.formatQuantity(qtyMatch[1]);
        const unit = qtyMatch[2] ? this.normalizeUnit(qtyMatch[2]) : '';
        amount = unit ? `${qty} ${unit}` : qty;
        namePart = qtyMatch[3].trim();
      }
    }

    // Clean garnish/optional suffixes for display & matching
    const cleanDisplayName = namePart
      .replace(/,?\s*\b(?:optional|for\s+garnish|to\s+garnish|for\s+rim)\b/gi, '')
      .replace(/\(\s*optional\s*\)/gi, '')
      .replace(/^garnish(?:\s+with)?\s*:\s*/i, '')
      .replace(/,\s*$/, '')
      .trim();

    const matched = this.matchIngredient(cleanDisplayName || namePart, catalog);

    return {
      rawLine: line,
      amount: amount || (optional ? 'garnish' : 'to taste'),
      rawName: cleanDisplayName || namePart,
      matchedIngredientId: matched?.id ?? null,
      matchedIngredientName: matched?.name ?? null,
      optional,
    };
  }

  private looksLikeHeaderIngredient(line: string, catalog: Ingredient[]): boolean {
    if (DESCRIPTIVE_AMOUNT_REGEX.test(line)) {
      return true;
    }
    const qtyMatch = line.match(QUANTITY_UNIT_REGEX);
    if (!qtyMatch) {
      return false;
    }
    // Avoid mistaking numbered steps like "1. Shake with ice."
    if (/^\d+[.)]\s+[A-Z]?[a-z]+\s+.*\./.test(line)) {
      return false;
    }
    // If there is an explicit measurement unit (oz, ml, dashes, etc.), it's definitely an ingredient
    if (qtyMatch[2]) {
      return true;
    }
    // Bare number on the very first line (e.g. "100 Year Old Cigar" vs "1 banana"):
    // only treat as an ingredient if the number is a small count and the remainder matches a known ingredient
    const numericVal = Number(this.formatQuantity(qtyMatch[1]));
    const remainder = qtyMatch[3].trim();
    if (
      Number.isFinite(numericVal) &&
      numericVal > 0 &&
      numericVal <= 12 &&
      Boolean(this.matchIngredient(remainder, catalog))
    ) {
      return true;
    }
    return false;
  }

  private looksLikeIngredientLine(line: string): boolean {
    if (QUANTITY_UNIT_REGEX.test(line)) {
      // Avoid mistaking numbered steps like "1. Shake with ice."
      if (/^\d+[.)]\s+[A-Z]?[a-z]+\s+.*\./.test(line)) {
        return false;
      }
      return true;
    }
    if (DESCRIPTIVE_AMOUNT_REGEX.test(line)) {
      return true;
    }
    return false;
  }

  private looksLikeInstructionSentence(line: string): boolean {
    return (
      /\b(shake|stir|strain|pour|serve|combine|muddle|build|blend|garnish\s+with|add\s+all|fill\s+a|rim\s+a)\b/i.test(
        line
      ) && line.split(/\s+/).length >= 5
    );
  }

  private detectMethod(instructions: string): string {
    if (!instructions) return 'Shaken';
    if (/\bblend(?:ed|ing)?\b/i.test(instructions)) return 'Blended';
    if (/\bshake(?:n|ing)?\b|\bshaker\b/i.test(instructions)) return 'Shaken';
    if (/\bstir(?:red|ring)?\b|\bmixing\s+glass\b/i.test(instructions)) return 'Stirred';
    if (/\blayer(?:ed|ing)?\b|\bfloat\b/i.test(instructions)) return 'Layered';
    if (/\bbuild\b|\bpour\b|\btop\s+with\b/i.test(instructions)) return 'Built';
    return 'Shaken';
  }

  private detectGlassware(instructions: string): string {
    for (const entry of GLASSWARE_KEYWORDS) {
      if (entry.pattern.test(instructions)) {
        return entry.label;
      }
    }
    return '';
  }

  private replaceUnicodeFractions(text: string): string {
    // Normalize non-breaking, thin, hair, and figure spaces into standard spaces
    let result = text.replace(/[\u00A0\u2007\u2009\u200A\u202F]/g, ' ');

    const decodeDigits = (str: string): string =>
      str.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (ch) =>
        SUPERSCRIPT_DIGITS[ch] ?? SUBSCRIPT_DIGITS[ch] ?? ch
      );

    // Handle superscript/subscript fractions like "1¹⁄₂", "³⁄₄", "¹/₄", "1 ³⁄₄"
    result = result.replace(
      /(\d)?([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\s*[/\u2044\u2215]\s*([₀₁₂₃₄₅₆₇₈₉0-9]+)/g,
      (_, whole: string | undefined, num: string, den: string) => {
        const frac = `${decodeDigits(num)}/${decodeDigits(den)}`;
        return whole ? `${whole} ${frac}` : frac;
      }
    );

    // Handle ASCII numerator with fraction slash (U+2044 ⁄) or division slash (U+2215 ∕), e.g. "1⁄2", "1 3⁄4", "1⁄₂"
    result = result.replace(
      /(\d+)\s*[\u2044\u2215]\s*([₀₁₂₃₄₅₆₇₈₉0-9]+)/g,
      (_, num: string, den: string) => `${num}/${decodeDigits(den)}`
    );

    // Handle precomposed Unicode vulgar fractions like "½", "1½", "¾"
    for (const [glyph, ascii] of Object.entries(UNICODE_FRACTIONS)) {
      result = result.replace(new RegExp(`(\\d)${glyph}`, 'g'), `$1 ${ascii}`);
      result = result.replace(new RegExp(glyph, 'g'), ascii);
    }

    return result;
  }

  private formatQuantity(rawQty: string): string {
    const trimmed = rawQty.trim();
    // Mixed fraction: "1 1/2" -> "1.5"
    const mixed = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (mixed) {
      const val = Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
      return this.roundNicely(val);
    }
    // Simple fraction: "3/4" -> "0.75"
    const frac = trimmed.match(/^(\d+)\/(\d+)$/);
    if (frac) {
      const val = Number(frac[1]) / Number(frac[2]);
      return this.roundNicely(val);
    }
    return trimmed;
  }

  private roundNicely(num: number): string {
    return Number(num.toFixed(2)).toString();
  }

  private normalizeUnit(unit: string): string {
    const lower = unit.toLowerCase().replace(/\.$/, '').trim();
    if (/^(?:fl\s*oz|ounces?|oz)$/.test(lower)) return 'oz';
    if (/^(?:milliliters?|ml)$/.test(lower)) return 'ml';
    if (/^(?:teaspoons?|tsps?)$/.test(lower)) return 'tsp';
    if (/^(?:tablespoons?|tbsps?)$/.test(lower)) return 'tbsp';
    if (/^(?:bar\s*spoons?|bsp)$/.test(lower)) return 'barspoon';
    return lower;
  }

  private normalizeAmountLabel(label: string): string {
    const lower = label.toLowerCase().trim();
    if (lower.startsWith('top')) return 'to top';
    if (lower.startsWith('splash')) return '1 splash';
    if (lower.startsWith('rinse')) return '1 rinse';
    if (lower.startsWith('float')) return '1 float';
    if (lower.startsWith('pinch')) return '1 pinch';
    if (lower.startsWith('few dashes')) return '3 dashes';
    if (lower.startsWith('dash')) return '1 dash';
    return lower;
  }

  private normalizeText(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’`]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  private tokenize(normalized: string): string[] {
    return normalized
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  }

  private escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private capitalize(text: string): string {
    return text ? text[0].toUpperCase() + text.slice(1).toLowerCase() : '';
  }
}
