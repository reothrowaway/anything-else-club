// Evaluated once in each disposable QA document before timing.
(() => {
  if (!window.clubDebug || window.__m13Isolated) return false;
  const {events} = clubDebug;
  const request = events.request;
  events.request = (kind, who) => {
    if (kind === 'party' || kind === 'fight') return request(kind, who);
  };
  Object.defineProperty(events, 'enabled', {get: () => false, set: () => {}, configurable: true});
  events.queue = null;
  if (events.running) events.interrupt('M13 warmup');
  clubDebug.wide();
  window.__m13Isolated = true;
  return true;
})()
