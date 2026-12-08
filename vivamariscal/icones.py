"""Ícones de traço para "O que a casa oferece", escolhidos pelo texto de cada item."""

ONDA = "q2.5-2 5 0t5 0t5 0t5 0"

SVG = {
    "piscina-aquecida": f'<path d="M8 3c-1 1.3 1 2.4 0 3.8s1 2.4 0 3.7M12 3c-1 1.3 1 2.4 0 3.8s1 2.4 0 3.7M16 3c-1 1.3 1 2.4 0 3.8s1 2.4 0 3.7"/><path d="M2 16{ONDA}M2 20.5{ONDA}"/>',
    "piscina": f'<path d="M8 15V5.5a2 2 0 0 1 4 0M14 15V5.5a2 2 0 0 1 4 0M8 8.5h6M8 12h6"/><path d="M2 17.5{ONDA}M2 21.5{ONDA}"/>',
    "chuveiro": '<path d="M5 21V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M9.5 7h7l-1.2 3h-4.6z"/><path d="M11 13.5v1M13 13.5v1M15 13.5v1M12 17v1M14 17v1"/>',
    "acessivel": '<circle cx="10" cy="4" r="1.7"/><path d="M10 7.5V13h6l2 5h2.5M10 10h5"/><path d="M7.4 10.9A5.2 5.2 0 1 0 14.3 18"/>',
    "quarto": '<path d="M3 20V8M3 14h18v6M21 14v-1.5A3.5 3.5 0 0 0 17.5 9H10v5"/><circle cx="6.5" cy="11.5" r="1.6"/><path d="M18 1.8v5M15.8 3l4.4 2.6M15.8 5.6l4.4-2.6"/>',
    "varanda-mar": f'<circle cx="17.5" cy="4" r="1.6"/><path d="M2 9{ONDA}"/><path d="M3 13h18M3 20h18M5 13v7M9.7 13v7M14.3 13v7M19 13v7"/>',
    "varanda": '<path d="M3 4h18M5 4v16M19 4v16M5 12.5h14M8.5 12.5V20M12 12.5V20M15.5 12.5V20M3 20h18"/>',
    "solarium": f'<path d="M7.5 15a4.5 4.5 0 0 1 9 0M12 7.5v2M6.6 9.6l1.4 1.4M17.4 9.6 16 11M3 15h18"/><path d="M2 19.5{ONDA}"/>',
    "fogao": '<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="8.3" cy="8.3" r="2.2"/><circle cx="15.7" cy="8.3" r="2.2"/><circle cx="8.3" cy="15.7" r="2.2"/><circle cx="15.7" cy="15.7" r="2.2"/>',
    "churrasqueira": '<path d="M4 10a8 5.8 0 0 0 16 0z"/><path d="M8.2 15 6 21M15.8 15l2.2 6M12 15.8V21"/><path d="M9 2.5c-.8 1 .8 2 0 3.2M12 2.5c-.8 1 .8 2 0 3.2M15 2.5c-.8 1 .8 2 0 3.2"/>',
    "cozinha": '<path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 11h2M20 11h2M5 8h14M12 5.5V8"/>',
    "wifi": '<path d="M2.5 9a14 14 0 0 1 19 0M5.6 12.5a9.5 9.5 0 0 1 12.8 0M8.7 16a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19.3" r="1"/>',
    "trilha": '<path d="M2 20 9 8l4 6 3-4 6 10z"/><path d="M7.3 11 9 12.2 10.6 11"/>',
    "casas": '<path d="M2 20v-9l5-4.5 5 4.5v9M12 20v-9l5-4.5 5 4.5v9M1 20h22M5.5 20v-4h3v4M15.5 20v-4h3v4"/>',
    "eventos": '<path d="M7 3h6l-.5 5a2.5 2.5 0 0 1-5 0zM10 10.5V18M7 18h6"/><path d="M18 3.5v3.5M16.25 5.25h3.5M18.5 11.5v2.5M17.25 12.75h2.5"/>',
    "garagem": '<path d="M5 17H4a1 1 0 0 1-1-1v-3.5l2-5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5l2 5V16a1 1 0 0 1-1 1h-1M3.5 12h17M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    "lareira": '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.6 3-5.4 3.6-9 2.6 1.5 4 3.8 4 6 .9-.6 1.5-1.7 1.6-3 1.9 1.6 3.8 3.8 3.8 6 0 3.4-2.6 6-6.5 6z"/><path d="M12 21c-1.6 0-2.7-1.1-2.7-2.6 0-1.6 1.3-2.4 2.7-4 1.4 1.6 2.7 2.4 2.7 4 0 1.5-1.1 2.6-2.7 2.6z"/>',
    "bilhar": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10.5" r="3.6"/><circle cx="12" cy="9.4" r="1"/><circle cx="12" cy="11.7" r="1.2"/>',
    "lavanderia": '<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M4 7h16M11 4.8h5.5"/><circle cx="7.5" cy="4.8" r=".6"/><circle cx="12" cy="14.2" r="4.3"/><path d="M9.6 14.6q1.2-1 2.4 0t2.4 0"/>',
    "quintal": '<path d="M4 21V7l1.5-2L7 7v14M10.5 21V7L12 5l1.5 2v14M17 21V7l1.5-2L20 7v14M2 10.5h20M2 16.5h20"/>',
    "padrao": f'<path d="M2 10{ONDA}M2 15{ONDA}"/>',
}

# Ordem importa: o primeiro termo encontrado define o ícone.
REGRAS = [
    ("piscina aquecida", "piscina-aquecida"),
    ("banheiro externo", "chuveiro"),
    ("acessibilidade", "acessivel"),
    ("climatizad", "quarto"),
    ("vista mar na", "varanda-mar"),
    ("solarium", "solarium"),
    ("fogão industrial", "fogao"),
    ("churrasqueira", "churrasqueira"),
    ("gourmet", "churrasqueira"),
    ("cozinha", "cozinha"),
    ("wi-fi", "wifi"),
    ("trilha", "trilha"),
    ("casas independentes", "casas"),
    ("eventos", "eventos"),
    ("garagem", "garagem"),
    ("varanda", "varanda"),
    ("lareira", "lareira"),
    ("bilhar", "bilhar"),
    ("lavar", "lavanderia"),
    ("quintal", "quintal"),
    ("piscina", "piscina"),
]


def nome_icone(texto):
    t = texto.lower()
    for termo, nome in REGRAS:
        if termo in t:
            return nome
    return "padrao"


def icone(texto):
    return f'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">{SVG[nome_icone(texto)]}</svg>'
