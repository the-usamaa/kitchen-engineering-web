import { KeLogo } from "./ke-logo";
import "./page-loader.css";

/**
 * Short full-page loader: the logo-mark loader from the motion pack (`ke-logo--loading`) and
 * its curtain.
 *
 * - It waits for the first view only (the HTML plus the first image in <main>), never for the
 *   whole page: images further down keep loading behind the lifted curtain;
 * - Home page: always shown from the first paint, for at least 800 ms (the brand moment),
 *   1.8 s at the most;
 * - every other page: one that is ready within 400 ms never shows it; a slower one shows it for
 *   at least 400 ms so it never flashes, and it lifts by 1.5 s at the latest;
 * - after 3.5 s the page gets `ke-fb` on <html>: a CSS-only safety net that shows any text
 *   still waiting for JavaScript to reveal it (slow hydration on a weak connection);
 * - it is plain markup plus a tiny inline script, so it works before React has hydrated, and it is
 *   only ever hidden with a class, never removed (React owns the node).
 * Fires `ke:ready` when it is finished (or was never needed) for the hero and header entrances.
 */
const SCRIPT = `(function(){
var el=document.getElementById('kp'),root=document.documentElement,shown=0,ended=false,t;
var home=location.pathname==='/',min=home?800:400;
function ready(){try{window.dispatchEvent(new Event('ke:ready'))}catch(e){}}
function end(){
  if(ended)return;ended=true;clearTimeout(t);
  if(!shown){ready();return}
  setTimeout(function(){
    el.classList.add('out');root.classList.remove('ke-pre');ready();
    setTimeout(function(){el.classList.add('gone')},600);
  },Math.max(0,min-(Date.now()-shown)));
}
function firstView(){
  var img=document.querySelector('main img');
  if(!img||img.complete)return end();
  img.addEventListener('load',end);img.addEventListener('error',end);
}
function show(cls){shown=Date.now();el.classList.add('on');if(cls)el.classList.add(cls);root.classList.add('ke-pre')}
if(!el){ready();return}
if(home)show('now');
else t=setTimeout(function(){if(!ended)show()},400);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',firstView);else firstView();
addEventListener('load',end);
setTimeout(end,home?1800:1500);
setTimeout(function(){root.classList.add('ke-fb')},3500);
})();`;

export function PageLoader() {
  return (
    <>
      <div id="kp" className="kp" aria-hidden="true" suppressHydrationWarning>
        <KeLogo variant="mark" className="ke-logo--loading" height={84} />
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
