import type { ReactNode } from "react";

/**
 * Opening curtain, once per browser session: the logo rises out of the dark with "Since 2019", then the curtain splits.
 * It has to be the first thing in <body>: the browser paints a page while it is still arriving, so anything placed
 * before it flashes on screen first. For the same reason it runs on CSS and one inline script, without waiting for React.
 */
export function Intro({ logo, since }: { logo: ReactNode; since: string }) {
  return (
    <>
      <script id="intro-run" dangerouslySetInnerHTML={{ __html: introScript }} />
      <div className="intro-curtain" aria-hidden>
        <div className="intro-half top-0" />
        <div className="intro-half intro-half-low bottom-0" />
        <div className="intro-brand">
          <div className="intro-logo [&_img]:!h-20 sm:[&_img]:!h-24">{logo}</div>
          <span className="intro-line" />
          <span className="intro-since eyebrow">{since}</span>
        </div>
      </div>
    </>
  );
}

/**
 * The curtain is hidden unless this script asks for it, so it can never get stuck: React replaces <html> on a language
 * switch and drops the class. It plays once per session, on the home page only (someone who opens a product link wants the product), not with
 * reduced motion, and opens once the page behind has loaded: never before the logo has been seen (1.1s), never later than 2.2s.
 */
const introScript = `(function(){var c=document.documentElement.classList,seen;try{seen=sessionStorage.getItem("adurio-intro");sessionStorage.setItem("adurio-intro","1")}catch(e){}
if(seen||!/^\\/(ar|en)?\\/?$/.test(location.pathname)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;c.add("intro-play");
var done,open=function(){if(done)return;done=1;c.add("intro-open");setTimeout(function(){c.remove("intro-play","intro-open")},1000)};
requestAnimationFrame(function(){var from=performance.now(),ready=function(){setTimeout(open,Math.max(0,1100-(performance.now()-from)))};
document.readyState==="complete"?ready():addEventListener("load",ready);setTimeout(open,2200)})})()`;
