import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import JsonLd, { faqPageSchema } from "../components/JsonLd";
import PwaInstallGuide from "../components/PwaInstallGuide";

const ITEMS = [
  {
    q: "¿Volu es gratis?",
    a: "Sí. Hoy todo lo disponible en la app es gratis y sin tarjeta.",
  },
  {
    q: "¿Cómo instalo Volu en el teléfono?",
    a: "No descargues un APK. En Android (Chrome): menú ⋮ → Instalar app o Añadir a la pantalla de inicio. En iPhone (Safari): Compartir → Añadir a pantalla de inicio. Queda con icono como una app. Las tiendas oficiales vendrán más adelante.",
  },
  {
    q: "¿Reemplaza mi hoja de cálculo?",
    a: "Baja la fricción diaria: registrar, ver el mes y exportar CSV cuando necesites el archivo.",
  },
  {
    q: "¿Cómo funciona el escaneo de recibos?",
    a: "Subes una foto; la IA propone monto, fecha y categoría. Tú confirmas antes de guardar. Hay un límite diario de escaneos.",
  },
  {
    q: "¿Los recurrentes se registran solos?",
    a: "Sí, según el día del mes que definiste. Puedes verlos y borrarlos en Recurrentes.",
  },
  {
    q: "¿La moneda convierte mis datos?",
    a: "La moneda en Ajustes es de visualización en el Dashboard (base COP). Presupuestos y metas muestran el símbolo local sin convertir montos guardados.",
  },
  {
    q: "¿Habrá app en Play Store o App Store?",
    a: "Más adelante. Hoy la forma oficial es la web instalable (PWA). Mismo Volu, sin archivos APK de terceros.",
  },
];

export default function Faq() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace("#", "");
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <div className="min-h-dvh bg-volu-paper text-volu-ink">
      <JsonLd id="volu-faq-jsonld" data={faqPageSchema(ITEMS)} />
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-volu-muted hover:text-volu-ink mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>
        <h1 className="font-display text-3xl font-semibold mb-2">
          Preguntas frecuentes
        </h1>
        <p className="text-volu-muted text-sm mb-10">
          ¿No está tu duda? Escríbenos a{" "}
          <a
            className="text-volu-emerald font-medium"
            href="mailto:gerenciavolu@gmail.com"
          >
            gerenciavolu@gmail.com
          </a>
          .
        </p>

        <div id="instalar" className="mb-10 scroll-mt-24">
          <PwaInstallGuide />
        </div>

        <ul className="space-y-6">
          {ITEMS.map((item) => (
            <li
              key={item.q}
              className="bg-white border border-volu-border rounded-2xl px-5 py-4"
            >
              <h2 className="font-semibold mb-2">{item.q}</h2>
              <p className="text-sm text-volu-ink/70 leading-relaxed">{item.a}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
