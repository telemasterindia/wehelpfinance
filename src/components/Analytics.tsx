"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "G-BM0LG58L93";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;
const ENABLE_CLARITY = process.env.NEXT_PUBLIC_ENABLE_CLARITY === "true";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function Analytics() {
  useEffect(() => {
    if (GA4_ID) {
      const s1 = document.createElement("script");
      s1.async = true;
      s1.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
      document.head.appendChild(s1);

      const s2 = document.createElement("script");
      s2.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${GA4_ID}', { send_page_view: true });
      `;
      document.head.appendChild(s2);
    }

    if (ENABLE_CLARITY && CLARITY_ID) {
      const s = document.createElement("script");
      s.innerHTML = `
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${CLARITY_ID}");
      `;
      document.head.appendChild(s);
    }

    try {
      if (!sessionStorage.getItem("whf_landing")) {
        sessionStorage.setItem("whf_landing", window.location.href);
      }
      const p = new URLSearchParams(window.location.search);
      const utm: Record<string, string> = {};
      ["utm_source","utm_medium","utm_campaign","utm_term","utm_content","gclid","fbclid"]
        .forEach((k) => { const v = p.get(k); if (v) utm[k] = v; });
      if (Object.keys(utm).length) {
        sessionStorage.setItem("whf_utm", JSON.stringify(utm));
      }
    } catch {
      // Campaign capture should never affect rendering.
    }
  }, []);

  return (
    <Suspense fallback={null}>
      <RouteChangePageview />
    </Suspense>
  );
}

// Sprint I — GA4 pageview measurement for App Router client-side navigation.
//
// The effect above sends exactly one automatic pageview per full browser
// load, via `gtag('config', GA4_ID, { send_page_view: true })`. That
// config call only runs once (this component's effect has an empty
// dependency array and the root layout is never remounted by Next.js
// client-side navigation), so a user who navigates via <Link> — the
// overwhelming majority of internal traffic, e.g. homepage → /get-help —
// was never getting a second pageview for the page they actually landed
// on. Confirmed via direct window.dataLayer inspection in the Get Help
// Conversion Funnel Forensic Audit.
//
// Fix architecture (chosen deliberately over disabling send_page_view
// and manually firing every pageview): keep the existing automatic
// initial pageview completely untouched — it's already proven correct
// for hard loads — and add exactly one additional, narrowly-scoped
// tracker that fires a manual `page_view` event ONLY on subsequent
// route changes. The first render is explicitly skipped (via
// `isFirstRender`) so the initial load is never double-counted: the
// automatic config() call already covers it.
//
// useSearchParams() requires a Suspense boundary around any component
// that calls it, or the app loses static generation for every page (see
// Next.js docs on useSearchParams + Suspense) — that's why this lives in
// its own leaf component instead of directly inside Analytics().
function RouteChangePageview() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams.toString();
    const fullPath = query ? `${pathname}?${query}` : pathname;

    if (isFirstRender.current) {
      // Already covered by the automatic initial pageview above — do not
      // double-count it.
      isFirstRender.current = false;
      lastTracked.current = fullPath;
      return;
    }

    if (fullPath === lastTracked.current) return;
    lastTracked.current = fullPath;

    try {
      window.gtag?.("event", "page_view", {
        page_location: window.location.href,
        page_path: fullPath,
        page_title: document.title,
      });
    } catch {
      // Analytics must never break navigation.
    }
  }, [pathname, searchParams]);

  return null;
}
