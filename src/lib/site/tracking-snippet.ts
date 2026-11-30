import { CONSENT_STORAGE_KEY } from "./consent";

const SAFE_ID = /^[A-Za-z0-9-]+$/;

/**
 * The inline GA4 and Microsoft Clarity tag, written into the server HTML so setup checkers
 * can see it.
 * - Cookie banner off (Settings): no restrictions, everything is collected.
 * - Cookie banner on: before a choice both run consent-denied (no cookies); accepting allows
 *   analytics cookies, declining stops them loading. Ad storage stays denied.
 * Returns null when no usable ID is set.
 */
export function buildTrackingSnippet({
  ga4Id,
  clarityId,
  requireConsent,
}: {
  ga4Id: string;
  clarityId: string;
  requireConsent: boolean;
}): string | null {
  const ga4 = SAFE_ID.test(ga4Id) ? ga4Id : "";
  const clarity = SAFE_ID.test(clarityId) ? clarityId : "";
  if (!ga4 && !clarity) return null;

  const parts = [
    `function load(src){var s=document.createElement('script');s.async=true;s.src=src;document.head.appendChild(s)}`,
  ];
  if (requireConsent) {
    parts.push(
      `var c=null;try{c=localStorage.getItem('${CONSENT_STORAGE_KEY}')}catch(e){}`,
      `if(c==='denied')return;`,
      `var g=c==='granted'?'granted':'denied';`,
    );
  }
  if (ga4) {
    parts.push(
      `window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};var gtag=window.gtag;`,
      requireConsent
        ? `gtag('consent','default',{analytics_storage:g,ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});`
        : "",
      `gtag('js',new Date());gtag('config','${ga4}',{anonymize_ip:true});`,
      `load('https://www.googletagmanager.com/gtag/js?id=${ga4}');`,
    );
  }
  if (clarity) {
    parts.push(
      `window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};`,
      requireConsent
        ? `window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:g});`
        : `window.clarity('consentv2',{ad_Storage:'granted',analytics_Storage:'granted'});`,
      `load('https://www.clarity.ms/tag/${clarity}');`,
    );
  }
  return `(function(){${parts.join("")}})();`;
}
