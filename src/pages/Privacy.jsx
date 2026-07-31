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
            Volu (“nosotros”, “el servicio”) es una aplicación web de finanzas
            personales. Esta política describe qué datos tratamos, para qué, con
            quién y qué derechos tienes. Está redactada para ser clara y
            reflejar cómo funciona el producto hoy (MVP).
          </p>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              1. Responsable del tratamiento
            </h2>
            <p>
              El responsable del tratamiento de tus datos personales es el
              operador de Volu. Para ejercer derechos o hacer consultas:
            </p>
            <p>
              <a
                className="text-volu-emerald font-medium hover:underline"
                href={`mailto:${SUPPORT}`}
              >
                {SUPPORT}
              </a>
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              2. Qué datos tratamos
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-volu-ink font-medium">Cuenta:</strong>{" "}
                correo electrónico, nombre que indiques al registrarte y
                metadatos de autenticación (inicio de sesión, recuperación de
                contraseña).
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Datos financieros que tú registras:
                </strong>{" "}
                movimientos (monto, descripción, fecha, categoría), categorías,
                presupuestos, metas de ahorro y reglas de movimientos
                recurrentes.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Imágenes de recibos:
                </strong>{" "}
                solo cuando eliges escanear un ticket. Se envían de forma
                temporal a un modelo de IA para proponer monto, fecha y
                categoría; tú confirmas antes de guardar. No almacenamos la
                imagen del recibo como archivo permanente.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Preferencias:
                </strong>{" "}
                moneda de visualización y opciones de sesión (p. ej. “recordar
                en este dispositivo”), principalmente en tu navegador.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Datos técnicos mínimos:
                </strong>{" "}
                para detectar una moneda aproximada según tu ubicación de red
                (ipapi.co) y obtener tipos de cambio orientativos
                (open.er-api.com). Esos servicios no reciben tu historial
                financiero.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              3. Cómo se manejan tus datos financieros
            </h2>
            <p>
              Tus números de ingresos, gastos, presupuestos y metas son{" "}
              <strong className="text-volu-ink font-medium">tuyos</strong>. Los
              guardamos para que puedas ver tu mes, exportar un CSV y usar
              funciones como recurrentes o escaneo de recibos.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Se almacenan en una base de datos asociada a tu cuenta de
                usuario. Cada fila está vinculada a tu identificador; las
                reglas de acceso (RLS) están pensadas para que{" "}
                <strong className="text-volu-ink font-medium">
                  solo tu sesión autenticada
                </strong>{" "}
                pueda leer o modificar tus registros.
              </li>
              <li>
                No vendemos, alquilamos ni usamos tu historial financiero para
                publicidad dirigida a terceros.
              </li>
              <li>
                No compartimos tus montos ni descripciones con otros usuarios.
              </li>
              <li>
                La moneda en Ajustes es de{" "}
                <strong className="text-volu-ink font-medium">
                  visualización
                </strong>
                : los montos se guardan como los registraste (base de
                visualización en COP). Presupuestos y metas no se reconvierten
                automáticamente al cambiar de moneda.
              </li>
              <li>
                Puedes descargar un CSV del mes desde el Dashboard; esa
                exportación se genera en tu dispositivo.
              </li>
              <li>
                El escaneo de recibos envía la imagen a Google Gemini solo para
                extraer una propuesta; el movimiento se guarda cuando tú lo
                confirmas. Llevamos un registro mínimo de uso (cuándo escaneaste)
                para aplicar un límite diario, sin guardar la foto.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              4. Para qué los usamos
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Crear y autenticar tu cuenta.</li>
              <li>Mostrar tu dashboard, presupuestos, metas y recurrentes.</li>
              <li>Procesar escaneos de recibos que tú inicias.</li>
              <li>Generar movimientos recurrentes según las reglas que defines.</li>
              <li>Atender solicitudes de soporte, exportación o eliminación.</li>
              <li>Mantener la seguridad y estabilidad del servicio.</li>
            </ul>
            <p>
              La base del tratamiento es la prestación del servicio que
              solicitas al crear una cuenta (y, cuando aplica, tu
              consentimiento para funciones opcionales como el escaneo con IA).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              5. Encargados y proveedores (infraestructura)
            </h2>
            <p>
              Es correcto y recomendable informar qué proveedores tratan datos
              por nosotros (“encargados” o procesadores). No son dueños de tu
              información: la usan solo para operar Volu bajo sus propios
              términos y medidas de seguridad.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-volu-ink font-medium">Supabase:</strong>{" "}
                autenticación y base de datos (cuenta y datos financieros).
              </li>
              <li>
                <strong className="text-volu-ink font-medium">Vercel:</strong>{" "}
                alojamiento de la aplicación web.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">
                  Google Gemini:
                </strong>{" "}
                análisis temporal de imágenes de recibos cuando usas esa
                función.
              </li>
              <li>
                <strong className="text-volu-ink font-medium">ipapi.co</strong> y{" "}
                <strong className="text-volu-ink font-medium">
                  open.er-api.com:
                </strong>{" "}
                ubicación aproximada / tipos de cambio para la moneda de
                visualización (sin tu historial de movimientos).
              </li>
            </ul>
            <p>
              Algunos de estos proveedores pueden tratar datos en Estados Unidos
              u otras jurisdicciones. Al usar Volu aceptas ese tratamiento
              necesario para prestar el servicio.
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
              Aplicamos medidas razonables para un MVP: conexión HTTPS, acceso
              por cuenta autenticada y aislamiento de datos por usuario en la
              base. Ningún sistema es 100% invulnerable; si detectamos un
              incidente relevante que afecte tus datos, te avisaremos por los
              medios disponibles (p. ej. correo de la cuenta).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              7. Tus derechos
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Actualizar tu nombre en Ajustes.</li>
              <li>Exportar el CSV del mes desde el Dashboard.</li>
              <li>
                Solicitar la eliminación de tu cuenta desde Ajustes (cierra la
                sesión y registra la solicitud). El borrado completo de datos
                financieros en servidor puede requerir gestión manual: escríbenos
                a{" "}
                <a
                  className="text-volu-emerald font-medium hover:underline"
                  href={`mailto:${SUPPORT}`}
                >
                  {SUPPORT}
                </a>
                .
              </li>
              <li>
                Acceso, rectificación, oposición u otras solicitudes
                relacionadas con tus datos personales: al mismo correo.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              8. Conservación
            </h2>
            <p>
              Conservamos tus datos mientras mantengas una cuenta activa y sea
              necesario para prestar el servicio. Tras una solicitud de
              eliminación atendida, borraremos o anonimizaremos los datos
              asociados en la medida en que la plataforma lo permita (incluyendo
              registros financieros vinculados a tu usuario).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              9. Menores
            </h2>
            <p>
              Volu no está dirigido a menores de 18 años. Si crees que un menor
              registró una cuenta, contáctanos para revisarlo.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-volu-ink pt-1">
              10. Cambios
            </h2>
            <p>
              Podemos actualizar esta política. La fecha de “última
              actualización” arriba indica la versión vigente. Si el cambio es
              relevante, intentaremos avisarlo en el sitio o por correo.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
