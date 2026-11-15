export const PRELOADER_KEY = "ke-preloader";

/** Runs before first paint: adds html.ke-pre once per session (not for reduced motion). */
export const PRELOADER_EARLY_SCRIPT = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('${PRELOADER_KEY}'))document.documentElement.classList.add('ke-pre')}catch(e){}`;
