// Avatares ilustrados fictícios para perfis sem foto. Desenhos próprios do Lanceflix, gerados em SVG.

type Hair = "short" | "long" | "bun" | "curly" | "beard" | "helmet" | "bob" | "spiky";
type Variant = { name: string; bg: string; skin: string; hair: string; shirt: string; style: Hair; glasses?: boolean; earrings?: boolean };

export const avatarVariants: Variant[] = [
  { name: "Arrematante", bg: "#e50914", skin: "#f2c4a0", hair: "#2b1a12", shirt: "#141414", style: "short", glasses: true },
  { name: "Leiloeira", bg: "#2563eb", skin: "#8d5a3b", hair: "#1a1110", shirt: "#f5f5f5", style: "curly", earrings: true },
  { name: "Corretor", bg: "#16a34a", skin: "#e0a77f", hair: "#3b2a20", shirt: "#0f2d1b", style: "beard" },
  { name: "Arquiteta", bg: "#f59e0b", skin: "#f6d3b8", hair: "#b4532a", shirt: "#3a1f05", style: "bun", glasses: true },
  { name: "Mestre de obras", bg: "#7c3aed", skin: "#b9805a", hair: "#facc15", shirt: "#f97316", style: "helmet" },
  { name: "Investidora", bg: "#0891b2", skin: "#fce1cc", hair: "#e8c26a", shirt: "#0b2530", style: "long", earrings: true },
  { name: "Advogado", bg: "#db2777", skin: "#6b4026", hair: "#141010", shirt: "#1e1b2e", style: "spiky", glasses: true },
  { name: "Assessora", bg: "#475569", skin: "#d39b77", hair: "#5a2d1a", shirt: "#e50914", style: "bob" },
];

function hairBack(v: Variant) {
  if (v.style === "long") return `<path d="M27 50c0-21 10-32 23-32s23 11 23 32v28c-6 4-12 4-16 0V48H43v30c-4 4-10 4-16 0z" fill="${v.hair}"/>`;
  if (v.style === "bob") return `<path d="M27 48c0-20 10-30 23-30s23 10 23 30v16c-5 3-10 3-13 0H40c-3 3-8 3-13 0z" fill="${v.hair}"/>`;
  if (v.style === "bun") return `<circle cx="50" cy="22" r="8" fill="${v.hair}"/>`;
  if (v.style === "curly") return [[30,36,9],[37,25,9],[50,20,10],[63,25,9],[70,36,9],[27,48,7],[73,48,7],[29,60,7],[71,60,7]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v.hair}"/>`).join("");
  return "";
}

function hairFront(v: Variant) {
  switch (v.style) {
    case "short": return `<path d="M31 44c-1-16 8-25 19-25 12 0 20 8 19 24-4-7-9-10-15-11-7 5-14 7-23 12z" fill="${v.hair}"/>`;
    case "long": return `<path d="M31 45c0-15 8-24 19-24s19 9 19 24c-8-2-15-7-19-14-4 7-11 12-19 14z" fill="${v.hair}"/>`;
    case "bob": return `<path d="M30 46c0-16 9-25 20-25s20 9 20 25c-10 0-20-3-26-10-2 5-7 9-14 10z" fill="${v.hair}"/>`;
    case "bun": return `<path d="M31 43c0-14 8-22 19-22s19 8 19 22c-6-6-12-9-19-9s-13 3-19 9z" fill="${v.hair}"/>`;
    case "curly": return `<path d="M33 40c2-10 9-15 17-15s15 5 17 15c-5-4-11-5-17-5s-12 1-17 5z" fill="${v.hair}"/>`;
    case "beard": return `<path d="M32 40c1-13 8-19 18-19s17 6 18 19c-5-4-11-6-18-6s-13 2-18 6z" fill="${v.hair}"/><path d="M31 47c1 15 8 22 19 22s18-7 19-22c-3 6-7 9-11 9-3-2-5-3-8-3s-5 1-8 3c-4 0-8-3-11-9z" fill="${v.hair}"/>`;
    case "spiky": return `<path d="M31 42l1-11 5 4 3-10 5 6 5-9 5 9 5-6 3 10 5-4 1 11c-6-4-12-6-19-6s-13 2-19 6z" fill="${v.hair}"/>`;
    case "helmet": return `<path d="M27 40c0-14 10-23 23-23s23 9 23 23z" fill="${v.hair}"/><rect x="24" y="37" width="52" height="6" rx="3" fill="${v.hair}"/><rect x="47" y="17" width="6" height="22" rx="3" fill="#000" opacity=".12"/>`;
  }
}

export function avatarSvg(index: number) {
  const v = avatarVariants[((index % avatarVariants.length) + avatarVariants.length) % avatarVariants.length]!;
  const smile = v.style === "beard" ? `<path d="M44 58q6 4 12 0" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : `<path d="M43 56q7 6 14 0" stroke="#3a1d14" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<rect width="100" height="100" fill="${v.bg}"/>
<circle cx="82" cy="16" r="30" fill="#fff" opacity=".1"/>
<g transform="translate(50 100) scale(1.2) translate(-50 -100)">
${hairBack(v)}
<path d="M12 104c3-22 18-33 38-33s35 11 38 33z" fill="${v.shirt}"/>
<path d="M43 62h14v12c-4 3-10 3-14 0z" fill="${v.skin}"/><path d="M43 66h14v4c-4 2-10 2-14 0z" fill="#000" opacity=".12"/>
<circle cx="31" cy="48" r="4.5" fill="${v.skin}"/><circle cx="69" cy="48" r="4.5" fill="${v.skin}"/>
${v.earrings ? `<circle cx="30" cy="55" r="2.4" fill="#facc15"/><circle cx="70" cy="55" r="2.4" fill="#facc15"/>` : ""}
<ellipse cx="50" cy="46" rx="19" ry="22" fill="${v.skin}"/>
${hairFront(v)}
<circle cx="42.5" cy="48" r="2.6" fill="#1b0f0b"/><circle cx="57.5" cy="48" r="2.6" fill="#1b0f0b"/>
<circle cx="43.3" cy="47.2" r=".8" fill="#fff"/><circle cx="58.3" cy="47.2" r=".8" fill="#fff"/>
<path d="M38 42.5q4-2.5 8 0M54 42.5q4-2.5 8 0" stroke="#2b1a12" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".8"/>
<circle cx="37" cy="55" r="3.2" fill="#ff6b6b" opacity=".25"/><circle cx="63" cy="55" r="3.2" fill="#ff6b6b" opacity=".25"/>
${v.glasses ? `<g fill="none" stroke="#111" stroke-width="2"><rect x="35.5" y="42.5" width="13" height="11" rx="4"/><rect x="51.5" y="42.5" width="13" height="11" rx="4"/><path d="M48.5 47h3"/></g>` : ""}
${smile}
</g>
</svg>`;
}

export function avatarDataUri(index: number) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSvg(index))}`;
}

/** Avatar padrão estável para cada conta, derivado do id. */
export function defaultAvatarIndex(userId: string) {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % avatarVariants.length;
}
