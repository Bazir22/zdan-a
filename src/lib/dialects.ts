export const dialectIds = ["kastamonu", "siirt", "karadeniz", "ege"] as const;

export type DialectId = (typeof dialectIds)[number];

export interface Dialect {
  id: DialectId;
  name: string;
  note: string;
  replacements: Record<string, string>;
}

export interface DialectTranslation {
  text: string;
  note: string;
  output: string;
}

export const dialects: Record<DialectId, Dialect> = {
  kastamonu: {
    id: "kastamonu",
    name: "Kastamonu",
    note: "Yöre notu: ‘Gardaşım’ ve ‘epey’ gibi Kastamonu söyleyişlerinden esinlenen kelimeler eklendi.",
    replacements: {
      "ne yapıyorsun": "n'apıyon",
      arkadaşım: "gardaşım",
      nasılsın: "nasılsın be ya",
      şimdi: "indi",
      çok: "epey",
      evet: "he",
    },
  },
  siirt: {
    id: "siirt",
    name: "Siirt",
    note: "Yöre notu: Siirt’in çok dilli kültüründen ‘heval’, ‘silav’ ve ‘xweş’ gibi sözcükler eklendi.",
    replacements: {
      merhaba: "silav",
      arkadaşım: "heval",
      teşekkürler: "spas",
      güzel: "xweş",
      çok: "gelek",
    },
  },
  karadeniz: {
    id: "karadeniz",
    name: "Karadeniz",
    note: "Yöre notu: Karadeniz’in ‘da’ ekleri ve ‘nasılsun’ gibi söyleyişlerinden esinlenildi.",
    replacements: {
      "ne yapıyorsun": "ne ediyorsun da",
      nasılsın: "nasılsun",
      şimdi: "hemen",
      çok: "fena",
      evet: "he",
    },
  },
  ege: {
    id: "ege",
    name: "Ege",
    note: "Yöre notu: Ege’den ‘gari’ ve ‘n’apıyon’ gibi samimi söyleyişler eklendi.",
    replacements: {
      "ne yapıyorsun": "n'apıyon",
      nasılsın: "nasılsın gari",
      şimdi: "indi",
      çok: "acayip",
      evet: "he",
    },
  },
};

export const dialectOptions = dialectIds.map((id) => dialects[id]);

export function isDialectId(value: string): value is DialectId {
  return dialectIds.some((id) => id === value);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function preserveCase(source: string, replacement: string) {
  const hasLetters = /\p{L}/u.test(source);
  if (hasLetters && source === source.toLocaleUpperCase("tr-TR")) {
    return replacement.toLocaleUpperCase("tr-TR");
  }

  const firstCharacter = source.charAt(0);
  const isCapitalized =
    firstCharacter === firstCharacter.toLocaleUpperCase("tr-TR") &&
    firstCharacter !== firstCharacter.toLocaleLowerCase("tr-TR");

  if (isCapitalized) {
    return replacement.charAt(0).toLocaleUpperCase("tr-TR") + replacement.slice(1);
  }

  return replacement;
}

export function translateToDialect(input: string, dialectId: DialectId): DialectTranslation {
  const dialect = dialects[dialectId];
  if (!input.trim()) {
    return { text: "", note: "", output: "" };
  }

  let text = input;
  const replacements = Object.entries(dialect.replacements).sort(
    ([sourceA], [sourceB]) => sourceB.length - sourceA.length,
  );

  for (const [source, replacement] of replacements) {
    const pattern = new RegExp(`(?<![\\p{L}])${escapeRegExp(source)}(?![\\p{L}])`, "giu");
    text = text.replace(pattern, (match) => preserveCase(match, replacement));
  }

  return {
    text,
    note: dialect.note,
    output: `${text}\n\n${dialect.note}`,
  };
}
