import { KeLogo } from "./ke-logo";
import "./page-loader.css";

/**
 * Full-page loader for slow page loads, built from the motion pack's logo-mark loader
 * (`ke-logo--loading`: the knobs light one by one, the bar fills) and its curtain.
 *
 * - Home page: always shown, from the first paint, for at least 1 s (the brand moment), longer
 *   if the page is still loading;
 * - every other page is timed to the page, not to a clock: one that finishes loading within
 *   300 ms never shows it; a slower one shows it from 300 ms, keeps it on for at least 500 ms so
 *   it never flashes, and lifts the curtain as soon as the window `load` event fires (or after
 *   3 s at the latest, 2.5 s on Home, so a slow phone connection never sits behind it);
 * - after 4.5 s (5 s on Home) the page gets `ke-fb` on <html>: a CSS-only safety net that shows
 *   any text still waiting for JavaScript to reveal it (slow hydration on a weak connection);
 * - it is plain markup plus a tiny inline script, so it works before React has hydrated, and it is
 *   only ever hidden with a class, never removed (React owns the node).
 * Fires `ke:ready` when it is finished (or was never needed) for the hero and header entrances.
 */
const SCRIPT = `(function(){
var el=document.getElementById('kp'),bar=document.getElementById('kpb'),root=document.documentElement,shown=0,ended=false,t;
var home=location.pathname==='/',min=home?1000:500;
var t0=0,raf=0,v=0;
function prog(){var s=(Date.now()-t0)/1000;v=0.92*(1-Math.exp(-s/1.2));if(bar)bar.style.setProperty('--ke-v',v);raf=requestAnimationFrame(prog)}
function ready(){try{window.dispatchEvent(new Event('ke:ready'))}catch(e){}}
function end(){
  if(ended)return;ended=true;clearTimeout(t);
  if(!shown){ready();return}
  cancelAnimationFrame(raf);if(bar)bar.style.setProperty('--ke-v',1);
  setTimeout(function(){
    el.classList.add('out');root.classList.remove('ke-pre');ready();
    setTimeout(function(){el.classList.add('gone')},900);
  },Math.max(300,min-(Date.now()-shown)));
}
if(!el){ready();return}
if(home){
  shown=t0=Date.now();prog();el.classList.add('on','now');root.classList.add('ke-pre');
  if(document.readyState==='complete')end();
}else{
  if(document.readyState==='complete'){ready();return}
  t=setTimeout(function(){
    if(document.readyState==='complete')return end();
    shown=t0=Date.now();prog();el.classList.add('on');root.classList.add('ke-pre');
  },300);
}
addEventListener('load',end);
setTimeout(end,home?2500:3000);
setTimeout(function(){root.classList.add('ke-fb')},home?5000:4500);
})();`;

export function PageLoader() {
  return (
    <>
      <div id="kp" className="kp" aria-hidden="true" suppressHydrationWarning>
        <KeLogo variant="mark" className="ke-logo--loading" height={84} />
        <div
          id="kpb"
          className="ke-bar kp-bar"
          style={{ "--ke-v": 0 } as React.CSSProperties}
          suppressHydrationWarning
        >
          <i />
          <span>Loading</span>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
