import { useEffect } from "react";

/** Injects Schema.org JSON-LD into document head for the current page. */
export default function JsonLd({ data, id = "volu-jsonld" }) {
  useEffect(() => {
    if (!data) return undefined;
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("script");
      el.type = "application/ld+json";
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
    return () => {
      el?.remove();
    };
  }, [data, id]);

  return null;
}

export const SITE_URL = "https://volu-app.vercel.app";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Volu",
    url: SITE_URL,
    logo: `${SITE_URL}/android-chrome-512x512.png`,
    email: "gerenciavolu@gmail.com",
  };
}

export function softwareApplicationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Volu",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: SITE_URL,
    description:
      "Finanzas personales sin pelearte con la hoja: recibos, gastos y mes claro.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "COP",
    },
    publisher: {
      "@type": "Organization",
      name: "Volu",
      url: SITE_URL,
    },
  };
}

export function faqPageSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
