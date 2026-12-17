// Original card art: tiny inline SVG scenes drawn from shapes — no images, no network.
// Each creature/spell gets a silhouette in its suit colour over a deep gradient.
const SCENES = {
  imp:'<circle cx="50" cy="38" r="16"/><path d="M34 30 L22 12 L40 22 M66 30 L78 12 L60 22"/><path d="M38 78 Q50 52 62 78 Z"/>',
  hound:'<ellipse cx="50" cy="58" rx="26" ry="14"/><circle cx="76" cy="44" r="11"/><path d="M70 36 L64 20 L78 30 M30 52 Q12 40 16 26"/><path d="M36 70 L34 84 M62 70 L64 84"/>',
  golem:'<rect x="30" y="26" width="40" height="42" rx="8"/><circle cx="42" cy="42" r="4" fill="#fff"/><circle cx="58" cy="42" r="4" fill="#fff"/><path d="M30 40 L14 62 M70 40 L86 62 M38 68 L36 86 M62 68 L64 86"/>',
  drake:'<path d="M50 84 Q30 50 50 30 Q70 50 50 84"/><path d="M48 44 Q14 20 8 44 Q30 44 44 58 M52 44 Q86 20 92 44 Q70 44 56 58"/><circle cx="50" cy="26" r="9"/>',
  volley:'<path d="M20 84 L66 26 M38 88 L80 34 M8 66 L52 16"/><circle cx="70" cy="22" r="7"/><circle cx="84" cy="30" r="6"/><circle cx="56" cy="12" r="6"/>',
  kindle:'<path d="M50 88 Q26 62 38 38 Q44 52 50 44 Q54 26 66 16 Q70 44 78 56 Q84 78 50 88"/>',
  sprite:'<circle cx="50" cy="34" r="13"/><path d="M38 52 Q20 34 12 50 Q28 58 40 62 M62 52 Q80 34 88 50 Q72 58 60 62"/><path d="M42 84 Q50 60 58 84 Z"/>',
  warden:'<path d="M50 12 L78 30 V56 Q78 80 50 90 Q22 80 22 56 V30 Z"/><circle cx="50" cy="48" r="12" fill="#fff" opacity=".85"/>',
  serpent:'<path d="M22 82 Q50 62 34 46 Q20 30 44 24 Q72 18 70 40" fill="none" stroke-width="11" stroke-linecap="round"/><circle cx="72" cy="38" r="9"/>',
  wind:'<path d="M14 36 Q54 22 76 36 Q88 44 78 54 Q68 62 60 52 M14 62 Q48 50 84 62" fill="none" stroke-width="8" stroke-linecap="round"/>',
  wave:'<path d="M8 74 Q28 44 48 66 Q66 84 92 54 L92 90 L8 90 Z"/><path d="M48 66 Q44 34 70 26 Q58 44 62 62"/>',
  cub:'<circle cx="50" cy="52" r="24"/><circle cx="32" cy="32" r="10"/><circle cx="68" cy="32" r="10"/><circle cx="43" cy="50" r="3.5" fill="#fff"/><circle cx="57" cy="50" r="3.5" fill="#fff"/>',
  elder:'<path d="M46 90 L48 54 M54 90 L52 54 M50 56 Q30 44 24 24 M50 50 Q72 40 78 18"/><circle cx="50" cy="30" r="20" opacity=".9"/>',
  wall:'<path d="M18 90 V40 L34 24 L50 40 L66 24 L82 40 V90 Z"/><path d="M34 90 V56 M66 90 V56" stroke="#fff" stroke-width="4" opacity=".5"/>',
  sprout:'<path d="M50 90 V52" stroke-width="7" stroke-linecap="round"/><path d="M50 56 Q24 56 18 30 Q46 32 50 56 M50 48 Q76 48 82 22 Q54 24 50 48"/>',
  fox:'<path d="M28 22 L44 40 L56 40 L72 22 L74 52 Q74 78 50 88 Q26 78 26 52 Z"/><circle cx="42" cy="56" r="3.5" fill="#fff"/><circle cx="58" cy="56" r="3.5" fill="#fff"/>',
  owl:'<ellipse cx="50" cy="54" rx="26" ry="32"/><circle cx="40" cy="44" r="8" fill="#fff"/><circle cx="60" cy="44" r="8" fill="#fff"/><circle cx="40" cy="44" r="3.5"/><circle cx="60" cy="44" r="3.5"/><path d="M46 58 L54 58 L50 66 Z" fill="#fff"/>',
  comet:'<circle cx="70" cy="30" r="14"/><path d="M60 40 L16 84 M70 44 L34 88 M56 30 L14 58" stroke-width="7" stroke-linecap="round"/>',
  twist:'<path d="M50 14 A36 36 0 1 1 14 50" fill="none" stroke-width="9" stroke-linecap="round"/><path d="M8 34 L16 54 L34 44 Z"/>',
  queen:'<path d="M26 34 L38 18 L50 32 L62 18 L74 34 L70 48 H30 Z"/><path d="M36 88 Q40 58 50 54 Q60 58 64 88 Z"/><circle cx="50" cy="44" r="5" fill="#fff"/>',
};
export function cardArt(card, suit) {
  const scene = SCENES[card.art] || SCENES.kindle;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
    <linearGradient id="g${card.uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${suit.deep}"/><stop offset="1" stop-color="#10131f"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#g${card.uid})"/>
    <circle cx="50" cy="52" r="34" fill="${suit.color}" opacity="0.16"/>
    <g fill="${suit.color}" stroke="${suit.color}">${scene}</g></svg>`;
}
export function cardBackArt() {
  return `<svg viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" fill="#1b1030"/>
    <circle cx="50" cy="70" r="30" fill="none" stroke="#c792ff" stroke-width="2"/>
    <path d="M50 34 L58 62 L86 70 L58 78 L50 106 L42 78 L14 70 L42 62 Z" fill="#ff7a3c"/>
    <circle cx="50" cy="70" r="7" fill="#ffd9a0"/></svg>`;
}
