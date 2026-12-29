/**
 * Gemini answers in Markdown ("**bold**", "* item").
 * We show plain text, so remove the stars and turn list markers into bullets.
 */
export const cleanAiText = (text: string) =>
  text
    .replace(/\*\*(.+?)\*\*/g, '$1') // **bold** -> bold
    .replace(/^\s*[*-]\s+/gm, '• ') // "* item" / "- item" -> "• item"
    .replace(/^#+\s*/gm, '') // "## Heading" -> "Heading"
    .trim();
