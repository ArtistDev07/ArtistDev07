/**
 * Pure brand highlight formatting helpers ensuring consistent #FF0000 styling
 * across ARTISTDEV / ARTISTDEV07, AIVERSEUI, and copyright symbols (©)
 * without altering URLs, domains (e.g. aiverseui.in), capitalization, or text content.
 */

const URL_OR_DOMAIN_PATTERN = /(https?:\/\/[^\s"'<>]+|[a-z0-9.-]+\.(?:in|com|dev|org|net|io|app)\b(?:\/[^\s"'<>]*)?)/gi;
const BRAND_TOKEN_PATTERN = /(©|\bARTISTDEV07\b|\bARTISTDEV\b|\bArtistDev07\b|\bArtistDev\b|\bAIVERSEUI\b|\bAiverseui\b)/g;

export function formatBrandTokenHtml(token: string): string {
  if (token === '©') {
    return '<span class="brand-copy-red">©</span>';
  }
  if (token === 'ARTISTDEV07') {
    return 'ARTIST<span class="brand-dev-red">DEV</span>07';
  }
  if (token === 'ARTISTDEV') {
    return 'ARTIST<span class="brand-dev-red">DEV</span>';
  }
  if (token === 'ArtistDev07') {
    return 'Artist<span class="brand-dev-red">Dev</span>07';
  }
  if (token === 'ArtistDev') {
    return 'Artist<span class="brand-dev-red">Dev</span>';
  }
  if (token === 'AIVERSEUI') {
    return '<span class="brand-ai-red">AI</span>VERSEUI';
  }
  if (token === 'Aiverseui') {
    return '<span class="brand-ai-red">Ai</span>verseui';
  }
  return token;
}

export function formatBrandHighlightsHtml(text: string): string {
  if (!text) return '';
  // Split around URLs/domains so external links & lowercase domain notes like aiverseui.in remain verbatim
  const segments = text.split(URL_OR_DOMAIN_PATTERN);
  return segments
    .map((segment, index) => {
      // Odd indices from capturing split are matched URL/domain tokens — preserve verbatim
      if (index % 2 === 1) {
        return segment;
      }
      return segment.replace(BRAND_TOKEN_PATTERN, (match) => formatBrandTokenHtml(match));
    })
    .join('');
}
