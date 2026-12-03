// Avatares ilustrados fictícios, em estilo de retrato corporativo, para perfis sem foto. Desenhos próprios, gerados em SVG.

type Hair = "sidePart" | "receding" | "long" | "bob" | "updo" | "cropped" | "bald" | "slick" | "wavy";
type Outfit = { suit: string; shirt: string; tie?: string; necklace?: boolean; turtleneck?: boolean };
type Variant = {
  name: string;
  bg: [string, string];
  skin: string;
  hair: string;
  style: Hair;
  beard?: boolean;
  glasses?: boolean;
  earrings?: boolean;
  headset?: boolean;
  outfit: Outfit;
};

export const avatarVariants: Variant[] = [
  { name: "Corretor", bg: ["#33415c", "#1b2437"], skin: "#e9b996", hair: "#2a1d16", style: "sidePart", outfit: { suit: "#1d2433", shirt: "#f4f4f2", tie: "#a3121c" } },
  { name: "Leiloeira", bg: ["#5b3138", "#2e161b"], skin: "#8a5a3c", hair: "#1b1210", style: "bob", earrings: true, outfit: { suit: "#1a1a1d", shirt: "#ece7e1", necklace: true } },
  { name: "Advogado", bg: ["#3f454d", "#202429"], skin: "#d8a27e", hair: "#9a9ea3", style: "receding", glasses: true, beard: true, outfit: { suit: "#22262c", shirt: "#e9eef3", tie: "#26344f" } },
  { name: "Arquiteta", bg: ["#3a5246", "#1c2a23"], skin: "#f1cfb4", hair: "#7a3e22", style: "updo", glasses: true, outfit: { suit: "#2a2a2a", shirt: "#2a2a2a", turtleneck: true } },
  { name: "Investidor", bg: ["#5c4a36", "#2d2419"], skin: "#6e4429", hair: "#121010", style: "bald", beard: true, outfit: { suit: "#3a3f46", shirt: "#f2f2f0" } },
  { name: "Avaliadora", bg: ["#2e4a5c", "#15252f"], skin: "#f3d6c1", hair: "#c9a15e", style: "long", earrings: true, outfit: { suit: "#33393f", shirt: "#f6f3ee" } },
  { name: "Assessor", bg: ["#4a3a57", "#241b2b"], skin: "#b87c56", hair: "#1e1512", style: "cropped", outfit: { suit: "#202a38", shirt: "#dfe7f0", tie: "#5a6b80" } },
  { name: "Gestora", bg: ["#6b1d22", "#330c10"], skin: "#c98f6a", hair: "#2b1a14", style: "wavy", glasses: true, outfit: { suit: "#151515", shirt: "#d9d2c9", necklace: true } },
];

const FACE = "M36 40C36 27 43 22 50 22S64 27 64 40C64 50 62 58 57 62 54 64.5 52 65 50 65S46 64.5 43 62C38 58 36 50 36 40Z";

function hairBack(v: Variant) {
  switch (v.style) {
    case "long": return `<path d="M33 42C32 26 40 18.5 50 18.5S68 26 67 42L68.5 75C63 78 58 77 56 73L56 52H44L44 73C42 77 37 78 31.5 75Z" fill="${v.hair}"/>`;
    case "wavy": return `<path d="M32.5 42C31 25 40 18 50 18S69 25 67.5 42C69 50 66 55 69 61 70 66 66 70 62 70 58 70 57 66 56 62L56 52H44L44 62C43 66 42 70 38 70 34 70 30 66 31 61 34 55 31 50 32.5 42Z" fill="${v.hair}"/>`;
    case "bob": return `<path d="M33.5 44C33 27 41 19 50 19S67 27 66.5 44L66.5 60C62.5 62.5 58.5 61.5 57 59H43C41.5 61.5 37.5 62.5 33.5 60Z" fill="${v.hair}"/>`;
    case "updo": return `<circle cx="50" cy="21" r="6" fill="${v.hair}"/>`;
    default: return "";
  }
}

function hairFront(v: Variant) {
  switch (v.style) {
    case "sidePart": return `<path d="M35.6 40C34 25.5 42 19.5 51 19.5S66 25 64.4 40C63.5 33.5 61.5 30.5 58.5 29 52.5 31.5 44.5 31.5 38.5 29.8 37.2 32.5 36.2 35.5 35.6 40Z" fill="${v.hair}"/><path d="M44 21.5C43 25 43 28 44.5 31" stroke="#000" stroke-opacity=".22" stroke-width=".8" fill="none"/>`;
    case "receding": return `<path d="M35.8 41C35.5 33 36.5 28.5 39 26.5 41 24 44 23 46 23.5 44 26 43 28.5 42.8 31 40.5 32 38.5 35 37.8 41ZM64.2 41C64.5 33 63.5 28.5 61 26.5 59 24 56 23 54 23.5 56 26 57 28.5 57.2 31 59.5 32 61.5 35 62.2 41Z" fill="${v.hair}"/>`;
    case "long": return `<path d="M35.5 42C35 27 42 20.5 50.5 20.5S65 27 64.5 42C62.5 34 58.5 29.5 52.5 27.5 47.5 32.5 41.5 36.5 35.5 42Z" fill="${v.hair}"/>`;
    case "wavy": return `<path d="M35.5 41C35.5 27 42.5 20.5 50.5 20.5S65 27 64.5 41C61 35 57 31.5 51 30 46 33.5 41 37 35.5 41Z" fill="${v.hair}"/>`;
    case "bob": return `<path d="M35.5 41C36 27 43 21 50 21S64.5 27 64.5 41C60.5 33.5 55.5 29.5 48 28.5 44 33.5 40 37 35.5 41Z" fill="${v.hair}"/>`;
    case "updo": return `<path d="M36 38C36 26 43 20.5 50 20.5S64 26 64 38C61 31 56 28 50 28S39 31 36 38Z" fill="${v.hair}"/>`;
    case "cropped": return `<path d="M35.7 38.5C35 25.5 42 19.8 50 19.8S65 25.5 64.3 38.5C63.2 32.5 61 29.8 58 28.8H42C39 29.8 36.8 32.5 35.7 38.5Z" fill="${v.hair}"/>`;
    case "slick": return `<path d="M35.8 39C35 25 42.5 20 50 20S65 25 64.2 39C63 31 60 28 55 27.5H45C40 28 37 31 35.8 39Z" fill="${v.hair}"/>`;
    case "bald": return `<path d="M36 46C35.6 40 36.3 36.5 37.8 34L38.6 46ZM64 46C64.4 40 63.7 36.5 62.2 34L61.4 46Z" fill="${v.hair}"/>`;
  }
}

function outfit(v: Variant) {
  const o = v.outfit;
  if (o.turtleneck) return `<path d="M6 104C8 84 22 75 40 72 44 74 47 75 50 75S56 74 60 72C78 75 92 84 94 104Z" fill="${o.suit}"/><path d="M42.5 64H57.5V73C53 76 47 76 42.5 73Z" fill="${o.suit}"/><path d="M42.5 67H57.5" stroke="#fff" stroke-opacity=".08"/>`;
  const shade = "#000";
  return `<path d="M6 104C8 84 22 75 40 71.5L50 84 60 71.5C78 75 92 84 94 104Z" fill="${o.suit}"/>
<path d="M40 71.5L50 93 60 71.5C55 74 45 74 40 71.5Z" fill="${o.shirt}"/>
<path d="M42 70.5L50 80 46.5 84 39.5 72.5ZM58 70.5L50 80 53.5 84 60.5 72.5Z" fill="${o.shirt}"/><path d="M42 70.5L50 80 46.5 84 39.5 72.5ZM58 70.5L50 80 53.5 84 60.5 72.5Z" fill="${shade}" opacity=".07"/>
${o.tie ? `<path d="M48.3 79.5H51.7L53.2 90 50 97 46.8 90Z" fill="${o.tie}"/><path d="M47.8 77H52.2L51.6 80.5H48.4Z" fill="${o.tie}"/><path d="M47.8 77H52.2L51.6 80.5H48.4Z" fill="${shade}" opacity=".18"/>` : ""}
${o.necklace ? `<path d="M44 75Q50 82 56 75" stroke="#d8b46a" stroke-width=".9" fill="none"/><circle cx="50" cy="80.3" r="1.2" fill="#d8b46a"/>` : ""}
<path d="M40 71.5L47 88 43.5 89.5 35.5 74.5ZM60 71.5L53 88 56.5 89.5 64.5 74.5Z" fill="${shade}" opacity=".22"/>
<path d="M6 104C8 90 15 82 24 78" stroke="${shade}" stroke-opacity=".18" stroke-width="1.2" fill="none"/>`;
}

function portrait(v: Variant, id: string) {
  const glasses = v.glasses ? `<g fill="none" stroke="#1a1a1a" stroke-width="1.05"><rect x="40" y="41.2" width="8.6" height="6.4" rx="2.2"/><rect x="51.4" y="41.2" width="8.6" height="6.4" rx="2.2"/><path d="M48.6 43.6Q50 42.7 51.4 43.6M40 43.5 36.6 42.6M60 43.5 63.4 42.6"/></g>` : "";
  const beard = v.beard ? `<path d="M37.2 47C37.5 58 43 65.5 50 65.5S62.5 58 62.8 47C61.5 52.5 59.5 55.8 56.8 57 54.2 55.3 52 54.8 50 54.8S45.8 55.3 43.2 57C40.5 55.8 38.5 52.5 37.2 47Z" fill="${v.hair}"/><path d="M45 54.6Q50 52.4 55 54.6 50 55.6 45 54.6Z" fill="${v.hair}"/>` : "";
  const mouth = v.beard ? `<path d="M46.8 57.4Q50 59 53.2 57.4" stroke="#6e3a30" stroke-width="1.2" fill="none" stroke-linecap="round"/>` : `<path d="M46.3 56Q50 58.2 53.7 56" stroke="#8a4a3e" stroke-width="1.35" fill="none" stroke-linecap="round"/>`;
  const headset = v.headset ? `<path d="M35.4 44C35 31 41.5 22.5 50 22.5S65 31 64.6 44" stroke="#2b2b2b" stroke-width="1.6" fill="none"/><rect x="33.2" y="41" width="4.6" height="8" rx="2.3" fill="#2b2b2b"/><path d="M35.5 48.5C36 55 40 59 45 59.5" stroke="#2b2b2b" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="45.4" cy="59.5" r="1.3" fill="#e50914"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><radialGradient id="${id}" cx="30%" cy="20%" r="95%"><stop offset="0" stop-color="${v.bg[0]}"/><stop offset="1" stop-color="${v.bg[1]}"/></radialGradient></defs>
<rect width="100" height="100" fill="url(#${id})"/>
<g transform="translate(50 100) scale(1.22) translate(-50 -100)">
${hairBack(v)}
<path d="M44 58V71Q50 75.5 56 71V58Z" fill="${v.skin}"/><path d="M44 63Q50 67 56 63V66Q50 70 44 66Z" fill="#000" opacity=".14"/>
${outfit(v)}
<ellipse cx="35.8" cy="44" rx="2.6" ry="4.2" fill="${v.skin}"/><ellipse cx="64.2" cy="44" rx="2.6" ry="4.2" fill="${v.skin}"/>
${v.earrings ? `<circle cx="35.6" cy="49.6" r="1.2" fill="#d8b46a"/><circle cx="64.4" cy="49.6" r="1.2" fill="#d8b46a"/>` : ""}
<path d="${FACE}" fill="${v.skin}"/>
<path d="M57 62C54 64.5 52 65 50 65S46 64.5 43 62C46 63 48 63.4 50 63.4S54 63 57 62Z" fill="#000" opacity=".1"/>
${beard}
${hairFront(v)}
<path d="M41.2 40.2Q44.5 38.6 47.6 39.8M52.4 39.8Q55.5 38.6 58.8 40.2" stroke="${v.style === "receding" ? "#5a5550" : v.hair}" stroke-width="1.25" fill="none" stroke-linecap="round"/>
<path d="M41.8 44.4Q44.3 42.6 46.8 44.4 44.3 45.6 41.8 44.4ZM53.2 44.4Q55.7 42.6 58.2 44.4 55.7 45.6 53.2 44.4Z" fill="#1b1310"/>
<path d="M50.3 45.5Q49.2 50.5 49 51.6 50 52.4 51.6 51.8" stroke="#000" stroke-opacity=".22" stroke-width=".9" fill="none" stroke-linecap="round"/>
${mouth}
${glasses}
${headset}
</g>
</svg>`;
}

const pick = (index: number) => avatarVariants[((index % avatarVariants.length) + avatarVariants.length) % avatarVariants.length]!;
export const avatarSvg = (index: number) => portrait(pick(index), `bg${index}`);
const toDataUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const avatarDataUri = (index: number) => toDataUri(avatarSvg(index));

/** Retrato da Lia, assistente de IA do Lanceflix, no mesmo estilo dos perfis. */
export const liaAvatarDataUri = toDataUri(portrait({
  name: "Lia", bg: ["#c8101c", "#5c0308"], skin: "#e2ad89", hair: "#24140f", style: "long", earrings: true, headset: true,
  outfit: { suit: "#e50914", shirt: "#f6f2ec" },
}, "lia"));

/** Avatar padrão estável para cada conta, derivado do id. */
export function defaultAvatarIndex(userId: string) {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % avatarVariants.length;
}
