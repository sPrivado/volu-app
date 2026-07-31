import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SUPPORT = "gerenciavolu@gmail.com";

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
        <p className="text-sm text-volu-muted mb-8">
          Última actualización: 31 de julio de 2026
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-volu-ink/80">
          <p>
            Al crear una cuenta o usar Volu aceptas estos términos. Si no estás
            de acuerdo, no uses el servicio. El tratamiento de datos personales
            se describe en la{" "}
            <Link
              to="/privacy"
              className="text-volu-emerald font-medium hover:underline"
            >
              Política de privacidad
            </Link>
            .
          </p>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              1. El servicio
            </h2>
            <p>
              Volu es una herramienta gratuita de organización financiera
              personal (MVP / lanzamiento). Te permite registrar movimientos,
              categorías, presupuestos, metas, recurrentes y escanear recibos
              con ayuda de IA, además de exportar un CSV del mes.
            </p>
            <p>
              <strong className="text-volu-ink font-medium">
                Volu no es un banco, entidad financiera, asesor de inversiones
                ni contador.
              </strong>{" "}
              No movemos dinero real entre cuentas bancarias. Las cifras,
              presupuestos, tipos de cambio y propuestas de IA son ayudas para
              organizarte; tú eres responsable de validarlas antes de tomar
              decisiones.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              2. Tu cuenta y tus datos financieros
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Debes proporcionar información veraz, usar un correo al que
                tengas acceso y proteger tu contraseña.
              </li>
              <li>
                Eres responsable del contenido que registras (descripciones,
                montos, categorías e imágenes de recibos).
              </li>
              <li>
                Tus datos financieros te pertenecen. Los tratamos para operarte
                el servicio, con aislamiento por usuario, según la Política de
                privacidad.
              </li>
              <li>
                Puedes exportar el mes en CSV y solicitar la eliminación de la
                cuenta desde Ajustes; el borrado completo en servidor puede
                requerir seguimiento por correo.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              3. Uso aceptable
            </h2>
            <p>Te comprometes a no:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Usar Volu para actividades ilegales o fraudulentas.</li>
              <li>
                Abusar del escaneo de recibos, automatizar de forma abusiva el
                acceso o intentar vulnerar la seguridad del servicio.
              </li>
              <li>
                Subir contenido ilícito, de terceros sin derecho o que no
                corresponda a un recibo legítimo cuando uses el escáner.
              </li>
            </ul>
            <p>
              Podemos suspender o limitar cuentas que incumplan estas reglas o
              agoten de forma indebida los límites del servicio.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              4. IA y funciones automáticas
            </h2>
            <p>
              El escaneo de recibos y los movimientos recurrentes son
              automatizaciones de apoyo. La IA puede equivocarse (monto, fecha o
              categoría). Los recurrentes se generan según el día que definiste;
              revisa el Dashboard si algo no cuadra. Tú confirmas o corriges
              antes de confiar en esos datos.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              5. Disponibilidad y cambios
            </h2>
            <p>
              El servicio se ofrece “tal cual” y “según disponibilidad”. Puede
              haber interrupciones, límites de cuota de IA, errores o cambios de
              funcionalidad durante el lanzamiento, a veces sin aviso previo.
              Podemos modificar o discontinuar funciones; si el cambio afecta de
              forma material estos términos, actualizaremos la fecha de esta
              página.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              6. Limitación de responsabilidad
            </h2>
            <p>
              En la máxima medida permitida por la ley aplicable, Volu y sus
              operadores no responden por pérdidas financieras, lucros cesantes
              o daños indirectos derivados del uso o la imposibilidad de uso del
              servicio, errores de OCR/IA, tipos de cambio orientativos,
              interrupciones o decisiones que tomes basándote en la información
              mostrada en la app.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              7. Contacto
            </h2>
            <p>
              Preguntas sobre estos términos o el servicio:{" "}
              <a
                className="text-volu-emerald font-medium hover:underline"
                href={`mailto:${SUPPORT}`}
              >
                {SUPPORT}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
