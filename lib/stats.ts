/**
 * Visitor statistics by GoatCounter. This is the MYCODE in https://MYCODE.goatcounter.com.
 * While it is empty nothing is loaded and nothing is counted.
 */
export const statsCode: string = "octodynamo";

type Hit = { path: string; title?: string; event?: boolean; referrer?: string };
declare global {
  interface Window {
    goatcounter?: { no_onload?: boolean; count?: (hit: Hit) => void };
  }
}

const sent = new Set<string>();
let waiting: Hit[] = [];

/** Each page or event is sent once per page load, because GoatCounter counts it once per visit anyway. */
function send(hit: Hit) {
  if (!statsCode || sent.has(hit.path)) return;
  sent.add(hit.path);
  if (window.goatcounter?.count) window.goatcounter.count(hit);
  else waiting.push(hit);
}

/** Something a visitor did, such as "enter-shop". */
export const happened = (name: string) => send({ path: name, title: name, event: true, referrer: "" });

/** A page somebody opened. The first one also counts the person, whatever they look at next. */
export function viewed(path: string) {
  const referrer = cameFrom();
  send({ path: "visitor", title: "People who viewed the portfolio", event: true, referrer });
  const page = () => send({ path: path.endsWith("/") ? path : `${path}/`, title: document.title, referrer });
  // After a click inside the site the new title comes a moment later
  if (document.title) page();
  else setTimeout(page, 500);
}

/** The counting script arrived. */
export function flush() {
  const hits = waiting;
  waiting = [];
  hits.forEach((hit) => window.goatcounter?.count?.(hit));
}

/** The start page forwards to a language and notes where the visitor came from, or it would look like they came from here. */
function cameFrom() {
  let from = document.referrer;
  try {
    from = sessionStorage.getItem("from") || from;
  } catch {
    // Storage can be blocked
  }
  return from.startsWith(window.location.origin) ? "" : from;
}
