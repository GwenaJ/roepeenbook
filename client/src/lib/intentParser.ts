export interface ParsedIntent {
  type: 'search' | 'order' | 'inventory' | 'unknown';
  title?: string;
  author?: string;
  quantity?: number;
  rawCommand: string;
}

const dutchNumbers: { [key: string]: number } = {
  'een': 1, 'één': 1, 'eén': 1,
  'twee': 2,
  'drie': 3,
  'vier': 4,
  'vijf': 5,
  'zes': 6,
  'zeven': 7,
  'acht': 8,
  'negen': 9,
  'tien': 10,
  'elf': 11,
  'twaalf': 12,
  'dertien': 13,
  'veertien': 14,
  'vijftien': 15,
  'zestien': 16,
  'zeventien': 17,
  'achttien': 18,
  'negentien': 19,
  'twintig': 20,
};

function parseQuantity(quantityText: string): number {
  const cleaned = quantityText.toLowerCase().trim();
  
  // Try to parse as number first
  const asNumber = parseInt(cleaned);
  if (!isNaN(asNumber)) {
    return asNumber;
  }
  
  // Try Dutch number words
  if (dutchNumbers[cleaned]) {
    return dutchNumbers[cleaned];
  }
  
  return 1; // default
}

function removeFillerWords(text: string): string {
  // Only remove meta-language phrases, NOT articles that are part of titles
  const fillerWords = [
    'voor mij', 'voor me', 'voor', 'mij', 'me', 
    'even', 'eens', 'graag', 'alsjeblieft', 'aub',
    'de titel', 'het boek', 'de auteur',
    'keer', 'x'
  ];
  
  let cleaned = text.trim();
  
  // Remove filler words from the start only
  for (const filler of fillerWords) {
    const regex = new RegExp(`^${filler}\\s+`, 'i');
    cleaned = cleaned.replace(regex, '');
  }
  
  return cleaned.trim();
}

export function parseIntent(transcript: string): ParsedIntent {
  const normalizedText = transcript.toLowerCase().trim();
  const originalText = transcript.trim();
  
  const searchPatterns = [
    /^(?:zoek|search|vind|find)\s+(?:titel\s+)?(.+?)(?:\s+van\s+(?:auteur\s+)?(.+))?$/i,
    /^(?:zoek|search)\s+(.+)/i,
  ];
  
  const dutchNumberPattern = '(?:een|één|eén|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|dertien|veertien|vijftien|zestien|zeventien|achttien|negentien|twintig|\\d+)';
  
  const orderPatterns = [
    new RegExp(`^(?:bestel|order)\\s+(${dutchNumberPattern})(?:\\s*(?:keer|×|x))?\\s*(?:titel\\s+)?(.+?)(?:\\s+van\\s+(?:auteur\\s+)?(.+))?$`, 'i'),
    new RegExp(`^(?:bestel|order)\\s+(?:titel\\s+)?(.+?)(?:\\s+van\\s+(?:auteur\\s+)?(.+))?\\s+(${dutchNumberPattern})(?:\\s*(?:keer|×|x|stuks))?`, 'i'),
  ];
  
  const inventoryPatterns = [
    // Quantity first with "op voorraad": "3 stuks op voorraad van Zelf doen van Nina Weijers"
    new RegExp(`^(${dutchNumberPattern})(?:\\s+(?:stuks|boeken|exemplaren|pieces|items))?\\s+op voorraad\\s+van\\s+(.+?)(?:\\s+van\\s+(?:auteur\\s+)?(.+))?$`, 'i'),
    // Quantity first: "inventaris 3 Zelf doen van Nina Weijers" or "tel 3 stuks van Zelf doen van Nina Weijers"
    new RegExp(`^(?:inventaris|inventarisatie|inventariseer|voorraad|inventory|tel|count)\\s+(${dutchNumberPattern})(?:\\s+(?:stuks|boeken|exemplaren|pieces|items))?(?:\\s+van)?\\s+(.+?)(?:\\s+van\\s+(?:auteur\\s+)?(.+))?$`, 'i'),
    // Title first: "inventaris Zelf doen van Nina Weijers 3"
    new RegExp(`^(?:inventaris|inventarisatie|inventariseer|voorraad|inventory|tel|count)\\s+(.+?)(?:\\s+van\\s+(?:auteur\\s+)?(.+))?\\s+(${dutchNumberPattern})(?:\\s+(?:stuks|boeken|exemplaren|pieces|items))?$`, 'i'),
  ];

  // Test patterns on normalized text, but extract from original
  for (const pattern of searchPatterns) {
    if (pattern.test(normalizedText)) {
      const match = originalText.match(pattern);
      if (match) {
        return {
          type: 'search',
          title: match[1] ? removeFillerWords(match[1]) : undefined,
          author: match[2] ? removeFillerWords(match[2]) : undefined,
          rawCommand: transcript,
        };
      }
    }
  }

  for (const pattern of orderPatterns) {
    if (pattern.test(normalizedText)) {
      const match = originalText.match(pattern);
      if (match) {
        const isQuantityFirst = new RegExp(`^(?:bestel|order)\\s+(${dutchNumberPattern})`, 'i').test(normalizedText);
        if (isQuantityFirst) {
          return {
            type: 'order',
            quantity: parseQuantity(match[1]),
            title: match[2] ? removeFillerWords(match[2]) : undefined,
            author: match[3] ? removeFillerWords(match[3]) : undefined,
            rawCommand: transcript,
          };
        } else {
          return {
            type: 'order',
            title: match[1] ? removeFillerWords(match[1]) : undefined,
            author: match[2] ? removeFillerWords(match[2]) : undefined,
            quantity: match[3] ? parseQuantity(match[3]) : 1,
            rawCommand: transcript,
          };
        }
      }
    }
  }

  for (let i = 0; i < inventoryPatterns.length; i++) {
    const pattern = inventoryPatterns[i];
    if (pattern.test(normalizedText)) {
      const match = originalText.match(pattern);
      if (match) {
        // First pattern: "3 stuks op voorraad van Zelf doen van Nina Weijers"
        if (i === 0) {
          return {
            type: 'inventory',
            quantity: parseQuantity(match[1]),
            title: match[2] ? removeFillerWords(match[2]) : undefined,
            author: match[3] ? removeFillerWords(match[3]) : undefined,
            rawCommand: transcript,
          };
        }
        
        // Second and third patterns: check if quantity comes first or title comes first
        const isQuantityFirst = new RegExp(`^(?:inventaris|inventarisatie|inventariseer|voorraad|inventory|tel|count)\\s+(${dutchNumberPattern})`, 'i').test(normalizedText);
        if (isQuantityFirst) {
          return {
            type: 'inventory',
            quantity: parseQuantity(match[1]),
            title: match[2] ? removeFillerWords(match[2]) : undefined,
            author: match[3] ? removeFillerWords(match[3]) : undefined,
            rawCommand: transcript,
          };
        } else {
          return {
            type: 'inventory',
            title: match[1] ? removeFillerWords(match[1]) : undefined,
            author: match[2] ? removeFillerWords(match[2]) : undefined,
            quantity: match[3] ? parseQuantity(match[3]) : 1,
            rawCommand: transcript,
          };
        }
      }
    }
  }

  return {
    type: 'unknown',
    rawCommand: transcript,
  };
}
