import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Terms() {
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
          Términos de uso
        </h1>
        <p className="text-sm text-volu-muted mb-8">Última actualización: julio 2026</p>
        <div className="space-y-5 text-sm leading-relaxed text-volu-ink/80">
          <p>
            Al crear una cuenta o usar Volu aceptas estos términos. Si no estás
            de acuerdo, no uses el servicio.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            El servicio
          </h2>
          <p>
            Volu es una herramienta gratuita de organización financiera personal
            (MVP). No es un banco, asesor financiero ni contador. Las cifras,
            presupuestos y escaneos con IA son ayudas; tú eres responsable de
            validarlas.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Cuenta
          </h2>
          <p>
            Debes proporcionar información veraz, proteger tu contraseña y no
            usar Volu para actividades ilegales. Podemos suspender cuentas que
            abusen del escaneo de recibos o del servicio.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Disponibilidad
          </h2>
          <p>
            El servicio se ofrece “tal cual”. Puede haber interrupciones,
            límites de cuota de IA o cambios de funcionalidad sin aviso previo
            durante la etapa de lanzamiento.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Limitación de responsabilidad
          </h2>
          <p>
            En la máxima medida permitida por la ley, Volu no responde por
            pérdidas financieras derivadas del uso o imposibilidad de uso del
            servicio, errores de OCR/IA o tipos de cambio orientativos.
          </p>
          <h2 className="font-display text-xl font-semibold text-volu-ink pt-2">
            Contacto
          </h2>
          <p>
            Preguntas:{" "}
            <a
              className="text-volu-emerald font-medium hover:underline"
              href="mailto:hola@volu.app"
            >
              hola@volu.app
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
