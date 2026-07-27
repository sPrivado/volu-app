/* eslint-disable react-refresh/only-export-components */
import {
  Utensils,
  Car,
  Home,
  Pill,
  PartyPopper,
  GraduationCap,
  Plane,
  Zap,
  Laptop,
  Shirt,
  Dog,
  Dumbbell,
  Coffee,
  ShoppingBag,
  Smartphone,
  HelpCircle,
  Wallet,
  Briefcase,
  Tv,
  Wifi,
  Building2,
  LineChart,
  Camera,
  Bus,
  HeartPulse,
  Gamepad2,
  Music,
  Receipt,
} from "lucide-react";

export const ICON_MAP = {
  utensils: Utensils,
  car: Car,
  home: Home,
  pill: Pill,
  "party-popper": PartyPopper,
  "graduation-cap": GraduationCap,
  plane: Plane,
  zap: Zap,
  laptop: Laptop,
  shirt: Shirt,
  dog: Dog,
  dumbbell: Dumbbell,
  coffee: Coffee,
  "shopping-bag": ShoppingBag,
  smartphone: Smartphone,
  wallet: Wallet,
  briefcase: Briefcase,
  tv: Tv,
  wifi: Wifi,
  building: Building2,
  "line-chart": LineChart,
  camera: Camera,
  bus: Bus,
  "heart-pulse": HeartPulse,
  gamepad: Gamepad2,
  music: Music,
  receipt: Receipt,
  "help-circle": HelpCircle,
};

/** Legacy emoji → lucide key (old Volu data) */
const EMOJI_TO_KEY = {
  "🍔": "utensils",
  "🍕": "utensils",
  "🍽️": "utensils",
  "🥗": "utensils",
  "🚗": "car",
  "🚕": "car",
  "🚌": "bus",
  "🏠": "home",
  "🏡": "home",
  "💊": "pill",
  "🏥": "heart-pulse",
  "🎉": "party-popper",
  "🎓": "graduation-cap",
  "✈️": "plane",
  "⚡": "zap",
  "💻": "laptop",
  "👕": "shirt",
  "🐕": "dog",
  "🏋️": "dumbbell",
  "💪": "dumbbell",
  "☕": "coffee",
  "🛍️": "shopping-bag",
  "📱": "smartphone",
  "💰": "wallet",
  "💼": "briefcase",
  "📺": "tv",
  "📡": "wifi",
  "📈": "line-chart",
  "📷": "camera",
  "🧾": "receipt",
  "🎮": "gamepad",
  "🎵": "music",
};

/**
 * Fuzzy name → icon (covers existing Spanish category names in DB)
 */
const NAME_HINTS = [
  { test: /aliment|comida|food|cafe|café|restaurant|mercado|super/i, key: "utensils" },
  { test: /transporte|uber|taxi|gasolina|combustible|bus|metro/i, key: "car" },
  { test: /vivienda|hogar|renta|alquiler|arriendo|casa|depto/i, key: "home" },
  { test: /salud|medico|médico|farmacia|hospital|doctor/i, key: "pill" },
  { test: /gimnasio|fitness|gym|deporte/i, key: "dumbbell" },
  { test: /ocio|entreten|fiesta|bar|salida/i, key: "party-popper" },
  { test: /educa|curso|universidad|colegio/i, key: "graduation-cap" },
  { test: /viaje|hotel|turismo|vuelo/i, key: "plane" },
  { test: /servicio|luz|agua|gas|utilidad/i, key: "zap" },
  { test: /internet|tel[eé]fono|wifi|celular|m[oó]vil/i, key: "smartphone" },
  { test: /stream|netflix|spotify|subscrip|suscrip/i, key: "tv" },
  { test: /tech|tecnolog|software|gadget/i, key: "laptop" },
  { test: /ropa|moda|zapato/i, key: "shirt" },
  { test: /mascota|perro|gato/i, key: "dog" },
  { test: /escaneo|scan|recibo|factura/i, key: "camera" },
  { test: /sueldo|salario|n[oó]mina|payroll/i, key: "briefcase" },
  { test: /freelance|honorario|consultor/i, key: "laptop" },
  { test: /inversi[oó]n|dividendo|bolsa|crypto|cripto/i, key: "line-chart" },
  { test: /ingreso|otro/i, key: "wallet" },
];

export const SUGGESTED_CATS = [
  { name: "Comida", iconKey: "utensils", type: "expense" },
  { name: "Alimentación", iconKey: "utensils", type: "expense" },
  { name: "Transporte", iconKey: "car", type: "expense" },
  { name: "Vivienda", iconKey: "home", type: "expense" },
  { name: "Hogar", iconKey: "home", type: "expense" },
  { name: "Salud", iconKey: "pill", type: "expense" },
  { name: "Gimnasio / Salud", iconKey: "dumbbell", type: "expense" },
  { name: "Ocio", iconKey: "party-popper", type: "expense" },
  { name: "Educación", iconKey: "graduation-cap", type: "expense" },
  { name: "Viajes", iconKey: "plane", type: "expense" },
  { name: "Servicios", iconKey: "zap", type: "expense" },
  { name: "Internet & Teléfono", iconKey: "smartphone", type: "expense" },
  { name: "Streaming & Subs", iconKey: "tv", type: "expense" },
  { name: "Tech", iconKey: "laptop", type: "expense" },
  { name: "Ropa", iconKey: "shirt", type: "expense" },
  { name: "Mascotas", iconKey: "dog", type: "expense" },
  { name: "Fitness", iconKey: "dumbbell", type: "expense" },
  { name: "Escaneos", iconKey: "camera", type: "expense" },
  { name: "Sueldo", iconKey: "briefcase", type: "income" },
  { name: "Salario", iconKey: "briefcase", type: "income" },
  { name: "Freelance", iconKey: "laptop", type: "income" },
  { name: "Inversiones", iconKey: "line-chart", type: "income" },
  { name: "Otros ingresos", iconKey: "wallet", type: "income" },
];

/**
 * Resolve a display icon key from DB icon field and/or category name.
 */
export function resolveCategoryIconKey(icon, name = "") {
  if (icon && ICON_MAP[icon]) return icon;

  // Lucide-style aliases sometimes stored capitalized / with spaces
  if (icon && typeof icon === "string") {
    const normalized = icon
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/_/g, "-");
    if (ICON_MAP[normalized]) return normalized;
    if (EMOJI_TO_KEY[icon]) return EMOJI_TO_KEY[icon];
  }

  const exact = SUGGESTED_CATS.find(
    (c) => c.name.toLowerCase() === (name || "").trim().toLowerCase(),
  );
  if (exact) return exact.iconKey;

  for (const hint of NAME_HINTS) {
    if (hint.test.test(name || "")) return hint.key;
  }

  return "help-circle";
}

export function CategoryIcon({ iconKey, name, className = "w-5 h-5" }) {
  const key = resolveCategoryIconKey(iconKey, name);
  const Icon = ICON_MAP[key] || ICON_MAP["help-circle"];
  return <Icon className={className} />;
}
