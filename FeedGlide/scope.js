// Used both before script injection and inside the isolated content script world.
globalThis.feedGlidePageKind = (value) => {
  let url;
  try { url = new URL(value); } catch { return false; }
  if (url.origin !== 'https://www.facebook.com' && url.origin !== 'https://facebook.com') return false;
  if (/^\/reels?(?:\/\d+)?\/?$/i.test(url.pathname)) return 'reels';
  return /^\/(?:home\.php|feeds?\/?|groups\/(?:feed|[\w.-]+)\/?)?$/i.test(url.pathname) ? 'feed' : false;
};
globalThis.isFeedGlidePage = value => !!globalThis.feedGlidePageKind(value);
