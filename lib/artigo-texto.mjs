const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function textoDaSecao(html) {
  return html
    .replace(/\s+/g, " ")
    .replace(/<li\b[^>]*>/gi, "• ")
    .replace(/<\/li>|<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|ul|ol|blockquote|h[1-6])>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-f]+);/gi, (match, entity) => {
      if (entity[0] !== "#") return entities[entity.toLowerCase()] ?? match;
      const hex = entity[1].toLowerCase() === "x";
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    })
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
