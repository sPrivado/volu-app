import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Privacy() {
  return (
    <div className="min-h-dvh bg-volu-paper text-volu-ink">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-volu-muted hover:text-volu-ink mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>
        <h1 className="font-display text-3xl font-semibold mb-2">
          Política de privacidad
        </h1>
        <p className="text-sm text-volu-muted mb-8">Última actualización: julio 2026</p>
        <div className="space-y-5 text-sm leading-relaxed text-volu-ink/80">
          <p>
            Volu (“nosotros”) ofrece una aplicación web de finanzas personales.
            Esta política explica qué datos tratamos y con qué fin.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Datos que recopilamos
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Cuenta: email, nombre y metadatos de autenticación (Supabase Auth).</li>
            <li>
              Finanzas que tú registras: movimientos, categorías, presupuestos,
              metas y reglas recurrentes.
            </li>
            <li>
              Imágenes de recibos que subes para escanear con IA (procesadas por
              nuestro servicio y el proveedor de modelos).
            </li>
            <li>
              Preferencias locales (p. ej. moneda de visualización) en tu
              navegador.
            </li>
            <li>
              Datos técnicos de terceros usados para mejorar la experiencia:
              detección aproximada de moneda (ipapi.co) y tipos de cambio
              (open.er-api.com).
            </li>
          </ul>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Uso
          </h2>
          <p>
            Usamos tus datos solo para operar Volu: autenticarte, guardar tu
            información financiera, escanear recibos, procesar pagos recurrentes
            y mejorar la estabilidad del servicio.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Encargados
          </h2>
          <p>
            Infraestructura: Supabase (auth y base de datos), Vercel (hosting),
            Google Gemini (análisis de imágenes de recibos). No vendemos tus
            datos.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Tus derechos
          </h2>
          <p>
            Puedes actualizar tu nombre en Ajustes, exportar el CSV del mes desde
            el Dashboard y solicitar la eliminación de tu cuenta desde Ajustes.
            Para otras solicitudes:{" "}
            <a
              className="text-volu-emerald font-medium hover:underline"
              href="mailto:hola@volu.app"
            >
              hola@volu.app
            </a>
            .
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Conservación
          </h2>
          <p>
            Conservamos tus datos mientras mantengas una cuenta activa. Al
            eliminar la cuenta, borraremos tus datos asociados según las
            capacidades de la plataforma.
          </p>
        </div>
      </div>
    </div>
  );
}
