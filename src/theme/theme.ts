export const couleurs = {
  fond: "#0E0E14",
  fondCarte: "#1A1A24",
  texte: "#F5F5F7",
  texteAttenue: "#9C9CB0",
  degradeA: ["#FF5F6D", "#FF9966"] as const,
  degradeB: ["#4A90E2", "#6C63FF"] as const,
  accent: "#FFD166",
  succes: "#2ECC71",
  danger: "#E74C3C",
} as const;

export const paliers = {
  palier1: { label: "Palier 1 — Fun", couleur: "#2ECC71" },
  palier2: { label: "Palier 2 — Corsé", couleur: "#FFD166" },
  palier3: { label: "Palier 3 — Intense", couleur: "#FF8C42" },
  palier4: { label: "Palier 4 — Extrême", couleur: "#E74C3C" },
} as const;

export const categories = {
  couple: { label: "Couple", icone: "❤️" },
  amis: { label: "Amis", icone: "🎉" },
  famille: { label: "Famille", icone: "🏠" },
  global: { label: "Global", icone: "🌍" },
} as const;
