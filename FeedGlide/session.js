'use strict';
importScripts('scope.js');
// Keep only an expiring timer in browser-session memory. A stopped or
// expired session is never injected into a newly loaded document.
const keyFor = id => 'timer.'+id;
const allowed = [10,20,30,60];
chrome.runtime.onMessage.addListener((msg,sender,answer)=>{
  if (msg?.type!=='feedglide.timer' || sender.frameId!==0 || !sender.tab ||
      !['https://www.facebook.com','https://facebook.com'].includes(sender.origin)) return;
  const key=keyFor(sender.tab.id);
  const valid=allowed.includes(msg.minutes) && Number.isFinite(msg.end) &&
    msg.end>Date.now() && msg.end<=Date.now()+msg.minutes*60000+1000;
  const op=valid ? chrome.storage.session.set({[key]:{minutes:msg.minutes,end:msg.end}}) :
    chrome.storage.session.remove(key);
  op.then(()=>answer(true),()=>answer(false));
  return true;
});
chrome.tabs.onRemoved.addListener(id=>chrome.storage.session.remove(keyFor(id)));
chrome.tabs.onUpdated.addListener((id,info,tab)=>{
  if (info.status!=='complete') return;
  restore(id,tab.url).catch(()=>{ /* A user can close or navigate a tab mid-load. */ });
});
async function restore(id,url) {
  const key=keyFor(id);
  const timer=(await chrome.storage.session.get(key))[key];
  if (!timer) return;
  if (!url || timer.end<=Date.now() || !['https://www.facebook.com','https://facebook.com'].includes(new URL(url).origin)) {
    await chrome.storage.session.remove(key);
    return;
  }
  if (!isFeedGlidePage(url)) return;
  const [check]=await chrome.scripting.executeScript({
    target:{tabId:id},func:()=>!!globalThis.__feedGlideReaderV16
  });
  if (!check || check.result) return;
  const target={tabId:id,documentIds:[check.documentId]};
  await chrome.scripting.executeScript({target,files:['scope.js','words.js','draft.js','reels.js','reader.js']});
  const latest=(await chrome.storage.session.get(key))[key];
  if (latest?.end!==timer.end || timer.end<=Date.now()) return;
  await chrome.scripting.executeScript({
    target,func:data=>globalThis.__feedGlideReaderV16?.restore(data),args:[timer]
  });
}
