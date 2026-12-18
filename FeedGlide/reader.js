(() => {
  'use strict';
  if (!isFeedGlidePage(location.href) || !document.body || window !== window.top) return 'skip';
  const key = '__feedGlideReaderV16';
  let kind = feedGlidePageKind(location.href);
  let reels = kind === 'reels';
  if (globalThis[key]?.show(kind)) return 'ready';

  const host = document.createElement('div');
  host.id = 'feedglide-controls';
  if (reels) { host.dataset.side = 'left'; host.setAttribute('data-reels',''); }
  host.lang = 'en';
  const root = host.attachShadow({mode: 'open'});
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :host {
      all: initial !important;
      position: fixed !important;
      z-index: 2147483646 !important;
      inset: 80px 18px auto auto !important;
      display: block !important;
      color-scheme: dark !important;
      direction: ltr !important;
      font: 14px/1.45 "Segoe UI", system-ui, sans-serif !important;
    }
    :host([data-side="left"]) { inset: 80px auto auto 18px !important }
    :host([data-reels][data-side="left"]) { inset:auto auto 18px 18px !important }
    :host([data-reels][data-side="right"]) { inset:80px 96px auto auto !important }
    @media(min-width:1320px) and (max-height:760px) {
      :host([data-reels][data-side="left"]) { inset:auto auto 18px 255px !important }
    }
    * { box-sizing: border-box }
    [hidden] { display: none !important }
    .panel {
      --accent: #83efd5; --ink:#f4f8ff; --muted:#afc0d3; --rail:#24354a;
      background:#101f32; color:var(--ink);
      border-radius:20px; border:1px solid #ffffff20;
      box-shadow:0 10px 34px -6px #07122255, 0 2px 8px #0b223019;
      padding:16px; width:min(286px, calc(100vw - 32px));
      max-height:calc(100dvh - 104px); overflow:auto; overscroll-behavior:contain;
      scrollbar-width:thin; user-select:none;
    }
    header, button, .row, .segments, .timer, .status, .navigation, .tiny { display:flex; align-items:center }
    header { gap:3px }
    .brand { margin:0 auto 0 5px; font-size:17px; font-weight:680; letter-spacing:-.55px }
    .version { font:500 11px/1.2 "Segoe UI",sans-serif; color:var(--muted); margin-left:6px; letter-spacing:0 }
    .logo { width:23px; height:23px; color:var(--accent) }
    svg { width:18px; height:18px; flex-shrink:0; pointer-events:none }
    button {
      background:var(--rail); border:0; border-radius:10px; font:inherit; font-weight:600; font-size:13px;
      padding:0; color:inherit; height:36px; cursor:pointer; justify-content:center; gap:7px;
    }
    button:hover { background:#344b64 }
    button:focus-visible { outline:2px solid #ffe69c; outline-offset:2px }
    button:active { filter:brightness(.9) }
    .icon { background:transparent; color:var(--muted); width:28px; height:28px; border-radius:7px }
    .icon:hover { color:var(--ink) }
    .timer { justify-content:space-between; margin:15px 0 7px }
    .status { font-size:12px; color:#c7d7e9; gap:7px; font-weight:600 }
    .status::before { content:''; width:7px; height:7px; border-radius:50%; background:var(--muted) }
    [data-running] .status::before { background:var(--accent); box-shadow:0 0 0 4px #83efd515 }
    time { font-variant-numeric:tabular-nums; font-weight:640; letter-spacing:-.9px; font-size:25px; line-height:1.15 }
    .track { height:4px; border-radius:6px; background:#31435b; overflow:hidden; margin:0 0 18px }
    .trip { margin:-8px 0 14px; font-size:12px; font-weight:600; color:var(--accent); font-variant-numeric:tabular-nums }
    .fill { background:var(--accent); height:100%; width:100%; transform-origin:left }
    .row { justify-content:space-between; gap:8px; margin:10px 0 }
    .label { color:#d1ddec; font-size:13px; font-weight:550 }
    .segments { padding:3px; background:#081627; width:183px; border-radius:10px; gap:2px }
    .segments button { flex:1; color:var(--muted); border-radius:7px; font-size:12px; height:29px; background:transparent }
    .segments button:hover { color:white; background:#192c41 }
    .segments button[aria-pressed=true] { color:white; background:#31475e; box-shadow:0 1px 3px #0003 }
    button:disabled { opacity:.52; cursor:default }
    .segments { width:100%; margin-top:6px }
    .segments button { white-space:nowrap; height:32px }
    .segments button[aria-pressed=true] { color:var(--accent) }
    .reelbox {margin:0 0 14px;padding:12px;border-radius:12px;background:#081627}
    .reelbox .row {margin:0;color:#d1ddec;font-size:13px}
    .reelbox output {color:var(--accent);font-weight:650;font-variant-numeric:tabular-nums}
    .reelbox .label {margin-top:7px;font-size:12px;color:var(--muted)}
    .levels {display:flex;justify-content:space-between;margin-top:13px;padding-top:10px;border-top:1px solid #34465b;color:var(--muted);font-size:12px}
    .levels strong {color:var(--accent);font-variant-numeric:tabular-nums;font-weight:650;margin-left:4px}
    .foot {display:flex;align-items:center;justify-content:space-between;min-height:34px}
    .approve {height:29px;padding:0 10px;background:var(--accent);color:#092e33;font-size:12px}
    .approve:hover {background:#a3f7e2}
    .reelLink {color:var(--accent);font-size:12px;text-underline-offset:3px;display:inline-block;margin-top:8px}
    [data-reminder] .note {color:var(--accent);font-weight:600}
    .transport { display:flex; align-items:center; gap:7px; margin-top:16px }
    .primary { background:var(--accent); color:#092e33; height:42px; font-size:14px; flex:1 }
    .sample { height:42px; padding:0 11px; font-size:12px }
    .primary:hover, .miniPlay:hover { background:#a3f7e2 }
    .primary svg, .miniPlay svg { width:16px; height:16px }
    .navigation { margin-top:8px; gap:5px }
    .navigation button { width:33px }
    .navigation .interact { flex:1; font-size:12px; gap:4px }
    .navigation .interact svg { width:15px }
    .navigation .draftButton { flex:1.22 }
    .navigation .draftButton[data-filled]::after {content:''; width:5px; height:5px; border-radius:50%; background:var(--accent)}
    .highlight {position:fixed; border:3px solid #0b8876; border-radius:10px; pointer-events:none; box-shadow:0 0 0 2px #fff,0 0 0 5px #0b88763b}
    .note { color:var(--muted); margin:12px 1px 0; font-size:12px; line-height:1.45; min-height:35px }
    .tiny { gap:10px }
    .tiny time { font-size:18px; letter-spacing:-.35px }
    .miniPlay { width:32px; height:32px; border-radius:50%; color:#092e33; background:var(--accent) }
    .small { padding:8px 10px; width:fit-content; border-radius:24px }
    .small .icon { border-radius:50% }
    @media(max-width:940px), (max-height:540px) {
      :host { inset:auto 12px 14px auto !important }
      :host([data-side="left"]) { inset:auto auto 14px 12px !important }
      .panel { max-height:calc(100dvh - 28px) }
    }
    @media(forced-colors:active) {
      .segments button[aria-pressed=true] { outline:2px solid Highlight }
      button { border:1px solid ButtonText }
    }
  `);
  root.adoptedStyleSheets = [sheet];
  const lifetime = new AbortController();
  const listen = (node, name, fn, options = {}) =>
    node.addEventListener(name, fn, {...options, signal:lifetime.signal});
  const el = (parent, tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  };
  const paths = {
    logo:'M2 4h20L12 13z M2 11l10 9 10-9v4L12 24 2 15z',
    play:'M5 3a1 1 0 0 1 1.5-.85l15 9a1 1 0 0 1 0 1.7l-15 9A1 1 0 0 1 5 21z',
    pause:'M5 3h5v18H5zM14 3h5v18h-5z',
    side:'M4 12h16M9 7l-5 5 5 5m6-10 5 5-5 5',
    collapse:'M5 13h14', close:'M6 6l12 12M6 18 18 6',
    expand:'M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7',
    up:'M12 20V4M5 11l7-7 7 7', down:'M12 4v16m-7-7 7 7 7-7',
    chat:'M20.8 11.6a8.7 8.7 0 0 1-9 8.3 10 10 0 0 1-4.1-.9L3 20.5l1.4-4.6a8 8 0 0 1-1.2-4.3 8.7 8.7 0 0 1 8.7-8.1 8.7 8.7 0 0 1 8.9 8.1ZM8 10h8m-8 4h5'
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',paths[name]);
    if (['logo','play','pause'].includes(name)) path.setAttribute('fill','currentColor');
    else {
      path.setAttribute('fill','none');
      path.setAttribute('stroke','currentColor');
      path.setAttribute('stroke-width','1.9');
      path.setAttribute('stroke-linecap','round');
      path.setAttribute('stroke-linejoin','round');
    }
    svg.append(path);
    return svg;
  }
  function button(parent, cls, label, fn, glyph, text = '') {
    const b = el(parent,'button',cls);
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label',label);
    if (glyph) b.append(icon(glyph));
    if (text) b.append(text);
    listen(b, 'click', e => { if (e.isTrusted) fn(); });
    return b;
  }

  let minutes = 0, running = false, single = false;
  let speed = 0, strength = 0, pauseLevel = 0;
  let viewer = null, lastPost = null, reminder = false;
  let pendingLike = null;
  const nextChoice = (last,low,high) => {
    const omit = low<=last && last<=high && high>low;
    const pick = low + Math.floor(Math.random() * (high-low+1-Number(omit)));
    return omit && pick>=last ? pick+1 : pick;
  };
  const likeChance = .10, commentChance = .05;
  let timeLeft = minutes * 60000, frame = 0, lastTick = 0, lastCheck = 0;
  let motion = null, hold = 0, runningURL = '', lastTime = -1;
  let nextTrip=0, reelsLeft=0, changedByUser=-Infinity;
  let navigation=null, checkTripAt=0;
  const modifiedEditors=new WeakSet();
  let waiting='', drafting=false, attentionUntil=0;
  let deadline = 0, hiddenTimer = 0;
  // Map each integer from 1 through 100 onto the full range, endpoints included.
  const scale = level => (level-1)/99;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const initialHelp = reels ? 'Select a timer and press Start Reels while a Reel is playing.'
    : 'Choose a timer to start. Speed, distance and reaction reminders vary automatically.';
  const panel = el(root, 'section', 'panel');
  panel.setAttribute('aria-label','FeedGlide reading controls');
  const full = el(panel, 'div', 'full');
  const header = el(full, 'header');
  const logo = icon('logo');
  logo.setAttribute('class','logo');
  header.append(logo);
  const brand = el(header,'span','brand','FeedGlide');
  el(brand,'span','version','1.6');
  button(header,'icon','Switch sides',() => {
    host.dataset.side = host.dataset.side === 'left' ? 'right' : 'left';
  },'side');
  const minimize = button(header,'icon','Minimize controls',() => compact(true),'collapse');
  button(header,'icon','Stop and close',close,'close');
  const timer = el(full,'div','timer');
  const status = el(timer,'span','status','Ready');
  status.setAttribute('role','status');
  const clock = el(timer,'time');
  const fill = el(el(full,'div','track'),'div','fill');
  const trip = el(full,'div','trip');

  const unit = reels ? 'Reel' : 'post';
  const box = el(full,'div','reelbox');
  box.hidden = !reels;
  {
    const line = el(box,'div','row');
    const which = el(line,'strong','','Reels');
    const elapsed = el(line,'output','','5–30 s');
    el(box,'div','label','Viewing time varies for each Reel.');
    viewer = globalThis.feedGlideReels({
      remind: offerReaction, blocked: obstruction, reduceMotion: reduced, returnHome,
      progress: (i,label) => { which.textContent=i ? 'Reel '+i : 'Reels'; elapsed.textContent=label; },
      report: msg => { if (note.textContent!==msg) note.textContent=msg; }
    });
  }
  el(full,'div','label','Session timer');
  const durations=el(full,'div','segments');
  durations.setAttribute('role','group');
  durations.setAttribute('aria-label','Session timer');
  for (const value of [10,20,30,60]) {
    const title = value===60 ? '1 hr' : value+' min';
    const item=button(durations,'',title,()=>{
      if (minutes===value && timeLeft>0) return;
      const resume = running && !single;
      pause();
      clearRing();
      viewer?.reset();
      resetReminders();
      minutes=value;
      levels.hidden=true;
      timeLeft=minutes*60000;
      for (const option of durations.children) option.setAttribute('aria-pressed',String(option===item));
      note.textContent=reels ? 'Start the Reel on Facebook, then press Start Reels.' : 'Press Start reading. Only Pause stops the countdown.';
      render();
      if (resume) toggle();
    },null,title);
    item.setAttribute('aria-pressed','false');
  }
  const transport = el(full,'div','transport');
  const play = button(transport,'primary','Start reading',toggle);
  const sample = button(transport,'sample','One swipe',() => toggle(true),null,'One swipe');
  sample.title = 'Preview a single swipe without using the timer';
  const nav = el(full,'div','navigation');
  const previousButton=button(nav,'','Previous '+unit,() => manual(-1),'up');
  const like = button(nav,'interact','Find Like',() => showActions('like'),null,'Find Like');
  like.title = 'Highlight the post’s Like button without pressing it';
  const comment = button(nav,'interact draftButton','Comment',openDraft,'chat','Comment');
  comment.title = 'Find Comment and draft your own reply';
  const nextButton=button(nav,'','Next '+unit,() => manual(1),'down');
  const levels=el(full,'div','levels');
  levels.hidden=true;
  levels.title='Last feed swipe on a scale of 1–100. One swipe previews have no timed pause.';
  levels.setAttribute('role','group');
  levels.setAttribute('aria-label','Feed swipe levels from 1 to 100');
  const readings=['Speed','Strength','Pause'].map(label=>el(el(levels,'span','',label),'strong'));
  const note = el(full,'div','note',initialHelp);
  note.setAttribute('aria-live','polite');
  const foot=el(full,'div','foot');
  const link=el(foot,'a','reelLink',reels?'Back to Home':'Open Facebook Reels');
  link.href=reels ? '/' : '/reels/';
  const approve=button(foot,'approve','Like this post',confirmLike);
  approve.hidden=true;
  const ring = el(root,'div','highlight');
  ring.hidden = true;
  let ringFrame = 0;
  const editor = globalThis.feedGlideDraft({
    panel, words: globalThis.feedGlideWords, signal: lifetime.signal,
    changed: value => comment.toggleAttribute('data-filled',value),
    back: () => {
      drafting=false;
      full.hidden = false;
      comment.focus({preventScroll:true});
      note.textContent = editor.hasText() ? 'Your draft is here until you clear it, close FeedGlide or reload the page.' : initialHelp;
    }
  });
  function openDraft() {
    const hint = showActions('comment');
    drafting=true;
    full.hidden = true;
    editor.show(hint);
  }
  const tiny = el(panel,'div','tiny');
  tiny.hidden = true;
  const miniPlay = button(tiny,'miniPlay','Start reading',toggle);
  const miniClock = el(tiny,'time');
  button(tiny,'icon','Expand controls',() => compact(false),'expand');
  button(tiny,'icon','Stop and close',close,'close');

  function compact(value) {
    editor.hide();
    drafting=false;
    full.hidden = value;
    tiny.hidden = !value;
    panel.classList.toggle('small',value);
    (value ? miniPlay : minimize).focus({preventScroll:true});
  }
  function describePace() {
    if (reels) return 'Playback can continue without focus. Only time played counts toward the target.';
    if (reduced.matches) return 'Reduced motion is on. Each swipe moves without animation.';
    return 'Use Pause to stop the timer. Reaction reminders clear automatically.';
  }
  function tick() {
    const seconds = Math.ceil(timeLeft / 1000);
    if (lastTime === seconds) return;
    lastTime = seconds;
    const pad = n => String(n).padStart(2,'0');
    const mmss = pad(Math.floor(seconds / 60)%60) + ':' + pad(seconds % 60);
    const display = !minutes ? '–:––' : seconds>=3600 ? '1:'+mmss : mmss;
    clock.textContent = miniClock.textContent = display;
    clock.dateTime = miniClock.dateTime = 'PT' + seconds + 'S';
    fill.style.transform = 'scaleX(' + (minutes ? timeLeft / (minutes * 60000) : 0) + ')';
  }
  function render() {
    const fresh = timeLeft === minutes * 60000;
    status.textContent = single ? 'One swipe' : !minutes ? 'Choose time' : running ?
      (waiting ? 'Waiting' : reminder ? 'Your choice' : reels ? 'Viewing' : 'Reading') :
      !timeLeft ? 'Finished' : fresh ? 'Ready' : 'Paused';
    sample.hidden = reels || running;
    trip.hidden = !running || single;
    panel.toggleAttribute('data-running',running);
    panel.toggleAttribute('data-reminder',reminder);
    const label = single ? 'Stop' : running ? 'Pause' : (minutes && !timeLeft) ? (reels ? 'Watch again' : 'Read again') : fresh ? (reels ? 'Start Reels' : 'Start reading') : 'Resume';
    for (const b of [play,miniPlay]) {
      b.disabled = !running && !minutes;
      b.replaceChildren(icon(running ? 'pause' : 'play'));
      if (b === play) b.append(label);
      b.title = label;
      b.setAttribute('aria-label',label);
    }
    lastTime = -1;
    tick();
  }

  // Use layout landmarks only. Re-evaluate after each jump because the feed
  // can replace or recycle post elements while it scrolls.
  const topLine = () => Math.min(84, Math.round(innerHeight * .14));
  const pageStep = () => Math.max(80, Math.round((innerHeight - topLine()) * .82));
  const bounds = node => node.getBoundingClientRect();
  const visible = r => r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth;
  function posts() {
    const feed = Array.from(document.querySelectorAll('[role="feed"]'))
      .find(n => visible(bounds(n)) && !n.closest('[role="dialog"],aside,[role="complementary"]'));
    const area = feed || document.querySelector('[role="main"],main') || document.body;
    for (const selector of ['[data-pagelet^="FeedUnit_"]', '[aria-posinset]', 'article,[role="article"]']) {
      const rows = Array.from(area.querySelectorAll(selector))
        .filter(n => !n.closest('[role="dialog"],[aria-hidden="true"],aside,[role="complementary"]')
          && !n.parentElement?.closest(selector))
        .map(node => ({node, rect:bounds(node)}))
        .filter(({rect:r}) => visible(r) && r.width >= Math.min(innerWidth * .56,320)
          && r.height >= 96 && r.right > innerWidth * .27 && r.left < innerWidth * .78);
      if (rows.length) return rows.sort((a,b) => a.rect.top - b.rect.top);
    }
    return [];
  }
  function obstruction() {
    if (feedGlidePageKind(location.href)!==kind) return 'Your timer is running. Return to a feed or a Reel to continue.';
    if (document.fullscreenElement) return 'Exit full screen before continuing.';
    const modals = document.querySelectorAll('dialog[open],[aria-modal="true"],[role="dialog"]');
    const allowedPlayer = reels && modals.length ? viewer.player() : null;
    for (const modal of modals) {
      if (modal.closest('[aria-hidden="true"],[hidden],[inert]') || getComputedStyle(modal).visibility!=='visible') continue;
      if (allowedPlayer && modal.contains(allowedPlayer)) continue;
      const r = bounds(modal);
      if (visible(r) && r.bottom > 0 && r.top < innerHeight &&
          (modal.getAttribute('aria-modal') === 'true' ||
           (r.left < innerWidth / 2 && r.right > innerWidth / 2))) return 'Close the Facebook dialog before continuing.';
    }
    return '';
  }
  function move(pixels) {
    const before = window.scrollY;
    window.scrollBy({top:Math.round(pixels),behavior:'instant'});
    return Math.abs(window.scrollY - before) > .1;
  }
  function nearest(direction) {
    const line = topLine();
    const rows = posts();
    return direction > 0 ? rows.find(r => r.rect.top > line + 12)
      : rows.reverse().find(r => r.rect.top < line - 12);
  }
  const endMessage = 'No more feed to scroll. Load more posts to continue.';
  function manual(direction) {
    reminder=false;
    makeRoom(900);
    clearRing();
    const blocked = obstruction();
    if (blocked) { note.textContent = blocked; return; }
    if (reels) { viewer.manual(direction); return; }
    const target = nearest(direction);
    const distance = target ? target.rect.top - topLine() : direction * pageStep();
    if (!move(distance)) note.textContent = direction > 0 ? endMessage : 'You’re at the top of the feed.';
    else note.textContent = target ? initialHelp : 'Moved by one screen. No nearby post boundary was found.';
  }
  function clearRing() {
    pendingLike=null;
    approve.hidden=true;
    cancelAnimationFrame(ringFrame);
    ring.hidden = true;
  }
  function highlight(action) {
    clearRing();
    const expires = performance.now() + 9000;
    const address = location.href;
    function update() {
      if (!action.isConnected || performance.now() >= expires || location.href !== address || !host.isConnected || document.hidden) return clearRing();
      const r = bounds(action);
      if (!visible(r) || r.bottom < topLine() || r.top > innerHeight) return clearRing();
      ring.hidden = false;
      Object.assign(ring.style, {
        left:(r.left - 3)+'px', top:(r.top - 3)+'px', width:(r.width + 6)+'px', height:(r.height + 6)+'px'
      });
      ringFrame = requestAnimationFrame(update);
    }
    update();
  }
  function resetReminders() {
    lastPost=null;
    reminder=false;
  }
  function availableLike(post) {
    let node=null;
    if (post) {
      if (!post.isConnected) return null;
      const candidates=Array.from(post.querySelectorAll('button,[role="button"]')).filter(n=>{
        const owner=n.closest('article,[role="article"]');
        return (!owner || owner===post || !post.contains(owner)) &&
          !n.closest('[role="listitem"],[role="dialog"]') &&
          /^(like|like this post)$/i.test((n.getAttribute('aria-label')||n.innerText||'').trim());
      });
      if (candidates.length!==1) return null;
      node=candidates[0];
    } else {
      const item=viewer.action('like');
      if (!item || item.selected) return null;
      node=item.node;
      if (!/^like( this reel)?$/i.test((node.getAttribute('aria-label')||node.title||'').trim())) return null;
    }
    if (node.closest('a,form,[disabled],[inert],[aria-disabled="true"],[aria-hidden="true"],[aria-pressed="true"],[aria-checked="true"]')) return null;
    const r=bounds(node);
    if (r.width<8 || r.height<8 || r.top<topLine() || r.bottom>innerHeight) return null;
    return node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)) ? node : null;
  }
  function confirmLike() {
    // A trusted press on the specific prompt is the only path to a public Like.
    const offer=pendingLike;
    if (!offer) return;
    clearRing();
    reminder=false;
    makeRoom(1600);
    const player=offer.post ? null : viewer.player();
    if (!running || document.hidden || !document.hasFocus() || obstruction() ||
        performance.now()>=offer.until || location.href!==offer.url ||
        player!==offer.player || player?.currentSrc!==offer.source ||
        availableLike(offer.post)!==offer.node) {
      note.textContent='The item changed. No Like was sent.';
      return;
    }
    offer.node.click();
    note.textContent='Pressed Like. Check the reaction on Facebook.';
  }
  function offerReaction(post = null) {
    if (!document.hasFocus() || document.hidden || full.hidden || drafting || single) return false;
    if (post) {
      if (post===lastPost) return false;
      lastPost=post;
    }
    const chance=Math.random();
    if (chance<likeChance) {
      const node=availableLike(post);
      const player=post ? null : viewer.player();
      if (!node || (!post && !player)) return false;
      reminder=true;
      makeRoom(6000);
      highlight(node);
      if (ring.hidden) { reminder=false; attentionUntil=0; render(); return false; }
      pendingLike={node,post,player,source:player?.currentSrc,url:location.href,until:attentionUntil};
      const label=post ? 'Like this post' : 'Like this Reel';
      approve.textContent=approve.title=label;
      approve.setAttribute('aria-label',label);
      approve.hidden=false;
      note.textContent='Like the highlighted item on Facebook? Skip by doing nothing.';
      return true;
    }
    if (chance>=likeChance+commentChance) return false;
    reminder=true;
    showActions('comment',post);
    note.textContent='Want to reply? Comment opens a draft. Otherwise, browsing continues automatically.';
    return true;
  }
  function makeRoom(ms) {
    if (single) pause();
    if (!running) return;
    motion=null;
    hold=0;
    attentionUntil=performance.now()+ms;
    render();
  }
  function showActions(type,post = null) {
    makeRoom(reminder?3800:5000);
    clearRing();
    const blocked = obstruction();
    if (blocked) return note.textContent = blocked;
    if (reels) {
      const control=viewer.action(type);
      if (control?.selected) return note.textContent='You already reacted to this Reel. Nothing changed.';
      if (control) highlight(control.node);
      return note.textContent=type==='like' ? 'Use the Reel’s Like button on Facebook to choose your reaction.'
        : 'Open comments on the Reel and paste your draft when you’re ready.';
    }
    const point = topLine() + (innerHeight - topLine()) * .30;
    const rows = posts().filter(({rect:r}) => r.bottom > topLine() && r.top < innerHeight);
    const distance = r => Math.max(point - r.bottom, r.top - point, 0);
    const current = post ? rows.find(r=>r.node===post) : rows.sort((a,b) => distance(a.rect) - distance(b.rect))[0];
    if (!current) return note.textContent = 'No post detected here. Choose a post on Facebook before responding.';
    const labels = type === 'like' ? ['like','unlike','remove like','remove reaction','react like']
      : ['comment','leave a comment','write a comment','comment on this post'];
    const controls = current.node.querySelectorAll('button,[role="button"]');
    let action = null, selected = false;
    for (const control of controls) {
      if (control.closest('[aria-hidden="true"],[role="dialog"]')) continue;
      const parent = control.closest('[role="article"],article');
      if (parent && parent !== current.node && current.node.contains(parent) &&
         (parent.parentElement?.closest('[role="article"],article') || parent.closest('[role="list"],[role="listitem"]'))) continue;
      const label = (control.getAttribute('aria-label') || control.innerText || '').trim().toLowerCase();
      if (!labels.includes(label)) continue;
      const r = bounds(control);
      if (!visible(r) || r.top < current.rect.top + 40) continue;
      action = control;
      selected = type === 'like' && (control.getAttribute('aria-pressed') === 'true' || /^(unlike|remove)/.test(label));
      break;
    }
    const y = action ? bounds(action).top : current.rect.bottom - 54;
    if (!reminder) move(y - Math.max(topLine() + 24,innerHeight * .42));
    if (selected) return note.textContent = 'This post already has your reaction. Nothing changed.';
    if (action) highlight(action);
    if (!reminder && type === 'like' && action && (innerWidth <= 940 || innerHeight <= 540)) compact(true);
    if (type === 'comment') return action ? 'Use the outlined Comment button on Facebook when your draft is ready.'
      : 'Choose Comment on Facebook when your draft is ready.';
    return note.textContent = action ? 'Click the outlined Like button on Facebook if you want to react.'
      : 'Like wasn’t found. Check the controls under this post.';
  }

  // Plan each movement from the layout. A short remaining section is split
  // across moves so the final step does not become a tiny jump.
  function planDistance() {
    const available = Math.max(1, innerHeight - topLine());
    const limit = Math.max(1, Math.round(available * (.36 + .52 * scale(strength))));
    const next = nearest(1);
    // In an unmarked feed, line up with the next screen of reading material.
    const remainder = available - Math.round(Math.max(0,window.scrollY)) % available;
    const distance = next ? Math.round(next.rect.top - topLine()) :
      (remainder < available * .15 ? remainder + available : remainder);
    if (distance <= limit) return distance;
    // Reserve part of the remaining distance for the final alignment without
    // rounding several different strength levels to the same two-thirds step.
    const buffer=Math.min(distance*.28,available*.16);
    return Math.max(1,Math.round(limit - .7 * Math.max(0,buffer-(distance-limit))));
  }
  function readingTime(distance) {
    const portion = Math.min(1,distance / Math.max(1, (innerHeight - topLine()) * .80));
    const landed = posts().some(r => Math.abs(r.rect.top - topLine()) <= 12);
    const rest = landed ? 1150 + 1050 * portion : 230 + 300 * portion;
    // Equal ratios keep even short pauses distinct in millisecond time.
    return rest * .67 * (2.15/.67)**scale(pauseLevel);
  }
  function chooseMove() {
    speed = nextChoice(speed,1,100);
    strength = nextChoice(strength,1,100);
    pauseLevel = nextChoice(pauseLevel,1,100);
    readings[0].textContent=String(speed);
    readings[1].textContent=String(strength);
    readings[2].textContent=single ? '—' : String(pauseLevel);
    levels.hidden=false;
  }
  function resetMotion() {
    motion = null;
    hold = 0;
  }
  // Wheel travel is mostly a change of velocity. A longer move should not
  // stretch a short flick into a slow, continuous camera pan.
  function wheelRoll(distance) {
    const span = Math.min(1,distance / Math.max(1,innerHeight - topLine()));
    const rate = scale(speed);
    const duration = (146 + 46 * span) / ((1-rate)/1.75 + rate/.76);
    return {duration, power:2 + 3.6 * span + .5 * (rate-.5)};
  }
  function wheelFraction(m,t) {
    // Integrated velocity curve. Peak speed arrives earlier on long flicks.
    // Both ends are stationary and displacement never exceeds the target.
    return 1 - (1 + m.power * t) * Math.pow(1 - t,m.power);
  }
  function glide(elapsed) {
    if (hold > 0) {
      hold -= elapsed;
      if (hold > 0) return;
      elapsed = -hold;
      hold = 0;
    }
    if (!motion) {
      chooseMove();
      const distance = planDistance();
      const profile = wheelRoll(distance);
      motion = {distance, ...profile, elapsed:0, moved:0, advanced:false, stalled:0};
    }
    const m = motion;
    m.elapsed += Math.min(elapsed,40);
    const t = reduced.matches ? 1 : Math.min(1,m.elapsed / m.duration);
    const desired = Math.round(m.distance * wheelFraction(m,t));
    m.stalled += elapsed;
    if (desired > m.moved) {
      if (move(desired - m.moved)) { m.advanced = true; m.stalled = 0; }
      m.moved = desired;
    }
    if (m.stalled > 2400) { endOfFeed(); return; }
    if (t < 1) return;
    if (!m.advanced) { endOfFeed(); return; }
    if (single) {
      pause(reduced.matches ? describePace() : 'One swipe complete. Choose another preview or start a session.');
      return;
    }
    const landing = posts().find(r=>Math.abs(r.rect.top-topLine())<=12);
    if (landing && offerReaction(landing.node)) return;
    hold = readingTime(m.distance);
    motion = null;
  }
  function endOfFeed() {
    if (single) return pause(endMessage);
    motion=null;
    hold=1500;
    note.textContent='Waiting for more posts. The timer is still running.';
  }
  function rememberTimer() {
    if (!globalThis.chrome?.runtime?.id) return;
    const end=running && !single ? Date.now()+timeLeft : 0;
    chrome.runtime.sendMessage({type:'feedglide.timer',minutes,end}).catch(()=>{});
  }
  const visitLengths=[3,5,10,15,20];
  function scheduleVisit() {
    nextTrip=performance.now()+nextChoice(-1,60,135)*1000;
    reelsLeft=reels ? visitLengths[Math.floor(Math.random()*visitLengths.length)] : 0;
    navigation=null;
    checkTripAt=0;
    trip.textContent='';
  }
  function returnHome() {
    // Keep the last completed Reel in place until the view changes.
    reelsLeft=Math.max(0,reelsLeft-1);
    checkTripAt=0;
    return !reelsLeft;
  }
  function navigationLink() {
    // Accept tab parameters like ?s=tab, but never a post, an external URL,
    // a download, or a link that would open an additional tab.
    const bar='nav,[role="navigation"],[role="banner"],header';
    const controls=':is('+bar+') :is([role="link"],[role="tab"],[role="button"],button)[aria-label]';
    for (const a of document.querySelectorAll('a[href],'+controls)) {
      if (a.target && a.target!=='_self' || a.hasAttribute('download') ||
          a.closest('article,[role="article"],[role="feed"],form,[role="menu"],[aria-hidden="true"],[hidden],[inert],[aria-disabled="true"],[disabled]')) continue;
      const label=reels ? 'home' : 'reels';
      let u;
      if (a.matches('a[href]')) {
        try { u=new URL(a.href); } catch { continue; }
        if (u.origin!==location.origin || u.username || u.password) continue;
        if (reels ? !/^\/(?:home\.php)?$/i.test(u.pathname) : feedGlidePageKind(u.href)!=='reels') continue;
      } else if (a.closest('a') || a.getAttribute('aria-label').trim().toLowerCase()!==label) continue;
      const b=bounds(a);
      if (b.top < -5 || b.bottom>Math.min(115,innerHeight*.22) || b.width<16 || b.height<16) continue;
      const name=(a.getAttribute('aria-label') || a.querySelector('[aria-label]')?.getAttribute('aria-label') || a.title || a.textContent || '').trim().toLowerCase();
      const inBar=a.closest(bar) && b.left>innerWidth*.16 && b.right<innerWidth*.84;
      if (!u && !inBar) continue;
      if (name!==label && (!inBar || !u || /\d/.test(u.pathname))) continue;
      const top=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
      if (top && a.contains(top)) return a;
    }
    return null;
  }
  function writingNow() {
    const input=document.activeElement;
    return drafting || input?.isContentEditable ||
      input?.matches('textarea,input:not([type="button"]):not([type="checkbox"]):not([type="range"]):not([type="radio"]),[role="textbox"]');
  }
  function unsentText() {
    // Check only editors the user changed in this session. Never store text.
    for (const field of document.querySelectorAll('textarea,[contenteditable="true"],[contenteditable="plaintext-only"]')) {
      if (!modifiedEditors.has(field)) continue;
      if ((field.value ?? field.textContent ?? '').trim()) return true;
      modifiedEditors.delete(field);
    }
    return false;
  }
  function tripStatus(text) {
    if (trip.textContent!==text) trip.textContent=text;
    return false;
  }
  function visitStep(now) {
    if (single) return false;
    const target=reels ? 'Home' : 'Reels';
    if (navigation?.failed) return tripStatus('Couldn’t open '+target+'. Use the link below.');
    if (now<checkTripAt) return !!navigation;
    checkTripAt=now+160;
    if (!reels && timeLeft<35000) {
      navigation=null;
      return tripStatus('Finishing this session here');
    }
    if (feedGlidePageKind(location.href)!==kind ||
        (!reels && !/^\/(?:home\.php|feeds?\/?)?$/i.test(location.pathname))) {
      navigation=null;
      return tripStatus('Switching is available on Home and Reels');
    }
    if (reels && reelsLeft>0) return tripStatus('Home after '+reelsLeft+(reelsLeft===1?' Reel':' Reels'));
    if (!reels && now<nextTrip) {
      const secs=Math.ceil((nextTrip-now)/1000);
      return tripStatus('Reels in '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'));
    }
    // A temporary blocker leaves this visit due. Never skip a full interval.
    if (writingNow()) return tripStatus(target+' · Waiting for you to finish typing');
    if (editor.hasText()) return tripStatus(target+' · Copy and clear your draft first');
    if (unsentText()) return tripStatus(target+' · Finish your Facebook draft first');
    if (waiting || obstruction()) return tripStatus(target+' · Waiting for the page to clear');
    const quiet=Math.ceil((changedByUser+6000-now)/1000);
    if (quiet>0) return tripStatus(target+' · Waiting '+quiet+'s after your input');
    if (motion || now<attentionUntil) return tripStatus(target+' · After this swipe or reminder');

    // A click can be swallowed by the site. Allow it time to change the URL,
    // then try one direct same-tab navigation, never an endless click loop.
    if (navigation && now<navigation.until) {
      tripStatus('Opening '+target+'…');
      return true;
    }
    if (navigation?.direct) {
      navigation.failed=true;
      return tripStatus('Couldn’t open '+target+'. Use the link below.');
    }
    const anchor=navigation ? null : navigationLink();
    navigation={direct:!anchor,until:now+(anchor ? 4000 : 10000)};
    tripStatus('Opening '+target+'…');
    clearRing();
    resetMotion();
    try {
      if (anchor) anchor.click();
      else location.assign(new URL(reels ? '/' : '/reels/',location.origin).href);
    } catch {
      navigation.until=0;
    }
    return true;
  }
  function pause(message) {
    running = false;
    navigation=null;
    attentionUntil=0;
    waiting='';
    reminder=false;
    clearRing();
    single = false;
    motion = null;
    clearTimeout(hiddenTimer);
    cancelAnimationFrame(frame);
    if (message) note.textContent = message;
    render();
    rememberTimer();
  }
  function toggle(once = false) {
    if (running) { pause('Take your time. Resume when you’re ready.'); return; }
    syncPage();
    const blocked = obstruction();
    if (blocked && once) { note.textContent = blocked; return; }
    if (!once && timeLeft <= 0) {
      timeLeft = minutes * 60000;
      viewer?.reset();
      resetReminders();
    }
    reminder=false;
    clearRing();
    single = once;
    running = true;
    runningURL = location.href;
    lastCheck = lastTick = performance.now();
    deadline = lastTick + timeLeft;
    if (reels && timeLeft>0 && timeLeft<minutes*60000 && reelsLeft>0) {
      checkTripAt=0;
    } else scheduleVisit();
    rememberTimer();
    if (reels) viewer.resume();
    resetMotion();
    note.textContent = describePace();
    render();
    queueFrame();
  }
  function syncPage() {
    runningURL=location.href;
    checkTripAt=0;
    const nextKind=feedGlidePageKind(runningURL);
    if (!nextKind) navigation=null;
    clearRing();
    lastCheck=-Infinity;
    if (!nextKind || nextKind===kind) return;
    kind=nextKind;
    reels=kind==='reels';
    box.hidden=!reels;
    levels.hidden=true;
    link.href=reels ? '/' : '/reels/';
    link.textContent=reels ? 'Back to Home' : 'Open Facebook Reels';
    host.toggleAttribute('data-reels',reels);
    scheduleVisit();
    host.dataset.side=reels?'left':'right';
    for(const [b,prefix] of [[previousButton,'Previous '],[nextButton,'Next ']]) {
      b.title=prefix+(reels?'Reel':'post');
      b.setAttribute('aria-label',b.title);
    }
    viewer.reset();
    resetMotion();
    reminder=false;
    attentionUntil=0;
    note.textContent=describePace();
    render();
  }
  function setWaiting(message) {
    if (waiting===message) return;
    waiting=message;
    note.textContent=message || describePace();
    motion=null;
    if (!message && reels) viewer.resume();
    render();
  }
  function queueFrame() {
    if (!running) return;
    if (!document.hidden) {
      frame=requestAnimationFrame(run);
      return;
    }
    // Browsers can suspend hidden tabs. Check only the next deadline on
    // Home, or sample actual media progress while a Reel is playing.
    const now=performance.now();
    const delay=reels ? 500 : Math.max(1000,nextTrip-now);
    hiddenTimer=setTimeout(()=>run(performance.now()),Math.min(delay,Math.max(0,deadline-now)));
  }
  function run(now) {
    if (!running) return;
    if (!host.isConnected) { close(); return; }
    if (document.hidden && single) return pause('Preview finished.');
    if (location.href !== runningURL) syncPage();
    const elapsed=Math.max(0,now-lastTick);
    lastTick=now;
    if (!single) {
      timeLeft=Math.min(timeLeft,Math.max(0,deadline-now));
      tick();
      if (!timeLeft) return pause('Session complete. Start another whenever you like.');
    }
    if (now-lastCheck>180) {
      lastCheck=now;
      const reason=writingNow() ? 'Your timer is running. Movement resumes when you leave the editor.' : obstruction();
      if (reason && single) return pause(reason);
      setWaiting(reason);
    }
    const switching=visitStep(now);
    if (!switching && !waiting && !drafting && now>=attentionUntil) {
      if (attentionUntil) {
        attentionUntil=0;
        reminder=false;
        clearRing();
        note.textContent=describePace();
        if (reels) viewer.resume();
        render();
      }
      if (!reels) {
        if (!document.hidden) glide(elapsed);
      }
      else if (reelsLeft || navigation?.failed) viewer.frame(now);
    }
    queueFrame();
  }
  function close(leaving = false) {
    running = false;
    if (!leaving) rememberTimer();
    clearTimeout(hiddenTimer);
    clearRing();
    cancelAnimationFrame(frame);
    lifetime.abort();
    host.remove();
    if (globalThis[key] === controller) delete globalThis[key];
  }
  const controller = {
    restore(data) {
      if (running || minutes || ![10,20,30,60].includes(data.minutes) || data.end<=Date.now()) return;
      minutes=data.minutes;
      timeLeft=Math.min(minutes*60000,data.end-Date.now());
      const index=[10,20,30,60].indexOf(minutes);
      durations.children[index].setAttribute('aria-pressed','true');
      toggle();
    },
    show(requestedKind) {
      if (!host.isConnected) { close(); return false; }
      if (requestedKind!==kind) syncPage();
      compact(false);
      return true;
    }
  };
  globalThis[key] = controller;
  // Site input never toggles the session. Let a real scroll finish before
  // beginning another automatic move, and recheck the active editor or dialog.
  function siteInput(event) {
    if (!running || event.composedPath().includes(host)) return;
    if (pendingLike && event.isTrusted && !event.type.startsWith('focus')) clearRing();
    if (event.type==='input' && event.isTrusted &&
        (event.target.isContentEditable || event.target.matches?.('textarea'))) modifiedEditors.add(event.target);
    if (event.isTrusted && !event.type.startsWith('focus')) changedByUser=performance.now();
    checkTripAt=0;
    lastCheck=-Infinity;
    if (event.type==='wheel' || event.type==='touchmove') {
      if (single) { pause('Preview finished.'); return; }
      motion=null;
      hold=450;
    }
  }
  for (const event of ['pointerdown','wheel','touchmove','focusin','focusout','keydown','beforeinput','input']) {
    listen(window,event,siteInput,{capture:true,passive:true});
  }
  function visibility() {
    if (!running) return;
    if (single) return pause('Preview finished.');
    cancelAnimationFrame(frame);
    clearTimeout(hiddenTimer);
    const now = performance.now();
    if (document.hidden) clearRing();
    lastTick=now;
    checkTripAt=0;
    lastCheck=-Infinity;
    resetMotion();
    run(now);
  }
  listen(window,'blur',()=>{ if (pendingLike) clearRing(); });
  listen(window,'pagehide',()=>close(true));
  listen(document,'visibilitychange',visibility);
  listen(document,'fullscreenchange',()=>{lastCheck=-Infinity;});
  // Keep focus and keyboard shortcuts inside our own controls when using them.
  for (const name of ['keydown','keyup','keypress','click']) {
    listen(root,name,e => e.stopPropagation());
  }
  render();
  document.body.append(host);
  return 'ready';
})();
