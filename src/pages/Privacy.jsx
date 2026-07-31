import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SUPPORT = "gerenciavolu@gmail.com";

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
        <p className="text-sm text-volu-muted mb-8">
          Última actualización: 31 de julio de 2026
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-volu-ink/80">
          <p>
            Volu es una aplicación web de finanzas personales. Esta política
            explica qué datos tratamos, para qué y qué derechos tienes.
          </p>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              1. Responsable
            </h2>
            <p>
              El responsable del tratamiento es el operador de Volu. Contacto:{" "}
              <a
                className="text-volu-emerald font-medium hover:underline"
                href={`mailto:${SUPPORT}`}
              >
                {SUPPORT}
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              2. Qué datos tratamos
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-volu-ink font-medium">Cuenta:</strong>{" "}
                correo, nombre y datos de autenticación.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Finanzas que registras:
                </strong>{" "}
                movimientos, categorías, presupuestos, metas y recurrentes.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Recibos (opcional):
                </strong>{" "}
                si usas el escáner, la imagen se procesa de forma temporal con
                IA para proponer monto, fecha y categoría; tú confirmas antes
                de guardar. No guardamos la foto de forma permanente.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Preferencias:
                </strong>{" "}
                moneda de visualización y opciones de sesión en tu navegador.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Datos técnicos mínimos:
                </strong>{" "}
                ubicación aproximada de red y tipos de cambio para mostrar otra
                moneda. Esos servicios no reciben tu historial financiero.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Errores técnicos (opcional):
                </strong>{" "}
                si el monitoreo está activo, enviamos reportes anónimos de fallos
                (sin tu historial financiero) a un servicio de diagnóstico para
                estabilizar la app.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Medición de uso (agregada):
                </strong>{" "}
                en el hosting podemos registrar visitas y métricas de
                rendimiento de forma agregada (sin tu historial financiero) para
                mejorar la app.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              3. Cómo se manejan tus datos financieros
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Se guardan asociados a tu cuenta. Solo tú, con tu sesión
                iniciada, puedes verlos o editarlos.
              </li>
              <li>
                No vendemos ni usamos tu historial para publicidad a terceros.
              </li>
              <li>
                No compartimos tus montos ni descripciones con otros usuarios.
              </li>
              <li>
                La moneda en Ajustes es solo de visualización; los montos se
                guardan como los registraste.
              </li>
              <li>
                Puedes exportar el CSV del mes desde el Dashboard (se genera en
                tu dispositivo).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              4. Para qué los usamos
            </h2>
            <p>
              Para operar Volu: autenticarte, mostrar tu mes, procesar
              escaneos y recurrentes que tú configuras, exportar datos,
              atender soporte y mantener el servicio seguro.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              5. Terceros
            </h2>
            <p>
              Para prestar el servicio usamos proveedores de infraestructura
              (alojamiento, autenticación y base de datos), procesamiento de
              imágenes con IA cuando escaneas un recibo, servicios auxiliares
              de ubicación o tipos de cambio, y —si están activados— monitoreo de
              errores y analítica de visitas/rendimiento. Tratan datos solo
              para esas funciones. Algunos pueden operar fuera de Colombia.
            </p>
            <p className="font-medium text-volu-ink">
              No vendemos tus datos personales ni financieros.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              6. Seguridad
            </h2>
            <p>
              Usamos conexión segura (HTTPS) y acceso por cuenta autenticada.
              Ningún sistema es 100% invulnerable; si hay un incidente relevante,
              te avisaremos por los medios disponibles.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              7. Tus derechos
            </h2>
            <p>
              Puedes actualizar tu nombre en Ajustes, exportar el CSV del mes y
              eliminar tu cuenta desde Ajustes (borra de forma permanente tus
              datos financieros y el acceso). También puedes escribir a{" "}
              <a
                className="text-volu-emerald font-medium hover:underline"
                href={`mailto:${SUPPORT}`}
              >
                {SUPPORT}
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              8. Conservación
            </h2>
            <p>
              Conservamos tus datos mientras la cuenta esté activa. Si eliminas
              la cuenta desde Ajustes, borramos los datos asociados de forma
              inmediata en la medida que permita la plataforma.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              9. Menores
            </h2>
            <p>
              Volu no está dirigido a menores de 18 años. Si un menor registró
              una cuenta, contáctanos.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              10. Cambios
            </h2>
            <p>
              Podemos actualizar esta política. La fecha arriba indica la
              versión vigente.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
