// Dedicated Reels viewer. No media is downloaded, started or replayed here.
globalThis.feedGlideReels = ({report, progress, remind, blocked, reduceMotion, returnHome}) => {
  let current = null, pending = null, checked = 0, waitSince = 0;
  let previousTime = 0;
  let lastProgress = '', index = 0;
  const key = () => location.pathname.replace(/\/$/,'');
  const rect = node => node.getBoundingClientRect();
  const area = r => Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left)) *
                    Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top));
  function shown(node) {
    if (node.closest('[aria-hidden="true"],[hidden],[inert]')) return false;
    const css = getComputedStyle(node);
    return css.visibility === 'visible' && css.opacity !== '0';
  }
  function player() {
    let best = null, max = 0;
    for (const video of document.querySelectorAll('video')) {
      const r = rect(video), visible = area(r);
      if (r.width < 120 || r.height < Math.min(230,innerHeight*.48) ||
          visible < .55 * Math.min(r.width*r.height,innerHeight*innerWidth) ||
          r.bottom < innerHeight*.44 || r.top > innerHeight*.56 || !shown(video)) continue;
      const score = visible * (video.paused ? 1 : 1.3);
      if (score > max) { max=score; best=video; }
    }
    return best;
  }
  function pickTime() {
    const pick=5+Math.floor(Math.random()*(previousTime ? 25 : 26));
    previousTime = previousTime && pick>=previousTime ? pick+1 : pick;
    return previousTime;
  }
  function update(watched = 0, target = 0) {
    const label = target ? Math.min(target,Math.floor(watched))+' / '+target+' s' : '5–30 s';
    const id = index+'-'+label;
    if (id === lastProgress) return;
    lastProgress = id;
    progress(index,label);
  }
  function select(video,now) {
    current = {video,source:video.currentSrc,path:key(),mixed:pickTime(),watched:0,position:video.currentTime,
      last:now,changed:now,complete:false,asked:false};
    index++;
    waitSince = 0;
    update(0,current.mixed);
  }
  function changed(state,video) {
    return video !== state.video || (video.currentSrc && state.source && video.currentSrc !== state.source);
  }
  const name = n => (n.getAttribute('aria-label') || n.getAttribute('title') || '').trim().toLowerCase();
  function controls(video,includeDisabled=false) {
    const scope = video.closest('[role="dialog"],dialog') || document;
    return Array.from(scope.querySelectorAll('button[aria-label],[role="button"][aria-label],button[title],[role="button"][title]')).filter(n =>
      (includeDisabled || (!n.disabled && n.getAttribute('aria-disabled') !== 'true')) &&
      !n.closest('form,[role="menu"],aside,[contenteditable="true"]') &&
      area(rect(n))>0 && shown(n));
  }
  function navigation(video,dir) {
    const word = dir===1 ? 'next' : 'previous';
    const all=controls(video,true);
    const candidates=all.filter(n=>!n.disabled && n.getAttribute('aria-disabled')!=='true');
    const exact = [word+' reel',word+' video','go to '+word+' reel','go to '+word+' video','scroll to '+word+' reel'];
    const named = candidates.filter(n=>exact.includes(name(n)));
    if (named.length===1) return named[0];
    // Accept a bare arrow only as part of a vertical previous/next pair
    // alongside this viewer. A generic Next elsewhere must never be pressed.
    const other=dir===1 ? 'previous' : 'next';
    const pair=candidates.filter(n=> {
      if (![word,'go to '+word,dir===1?'scroll down':'scroll up'].includes(name(n))) return false;
      const r=rect(n);
      return r.width<100 && r.height<100 && r.left>=rect(video).right-10 && r.right>=innerWidth*.78 &&
        all.some(k=>[other,'go to '+other,dir===1?'scroll up':'scroll down'].includes(name(k)) && Math.abs(rect(k).left-r.left)<10 &&
          (r.top-rect(k).top)*dir>5 && Math.abs(r.top-rect(k).top)<180);
    });
    return pair.length===1 ? pair[0] : null;
  }
  function scrollOne(video,dir) {
    // Scroll only a video track, never the entire feed or a comments pane.
    for (let pane=video.parentElement;pane && pane!==document.body;pane=pane.parentElement) {
      const style=getComputedStyle(pane);
      if (!/auto|scroll/.test(style.overflowY) || pane.clientHeight<innerHeight*.43 ||
          pane.scrollHeight<=pane.clientHeight+2) continue;
      const origin=rect(video);
      const candidates=Array.from(pane.querySelectorAll('video')).filter(v=>v!==video)
        .map(rect).filter(r=>r.width>120 && r.height>160 && Math.abs(r.left-origin.left)<120 &&
          (r.top-origin.top)*dir>pane.clientHeight*.35);
      const gap=Math.min(...candidates.map(r=>Math.abs(r.top-origin.top)));
      if (!Number.isFinite(gap) && !/^(y|both)/.test(style.scrollSnapType)) continue;
      if (dir>0 ? pane.scrollTop+pane.clientHeight>=pane.scrollHeight-2 : pane.scrollTop<=2) return false;
      pane.scrollBy({top:dir*Math.min(gap,pane.clientHeight),behavior:reduceMotion.matches?'instant':'smooth'});
      return true;
    }
    return false;
  }
  function advance(dir,now) {
    const why=blocked();
    if (why) { report(why); return; }
    const video=player();
    if (!video) { report('Open a single Reel and start it on Facebook.'); return; }
    if (pending) return;
    const control=navigation(video,dir);
    const before={video,source:video.currentSrc,path:key(),since:now};
    if (control) {
      const r=rect(control);
      const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      if (!top || !control.contains(top)) { report('A control is covered. Move the panel or close the overlay.'); return; }
      // Only an explicitly identified Reel navigation button may be activated.
      pending=before;
      control.click();
    } else if (scrollOne(video,dir)) pending=before;
    else { report('No Reel arrow found. Swipe on Facebook and the timer will continue.'); return; }
    report('Waiting for the next Reel to load…');
  }
  function frame(now) {
    if (now-checked<100) return;
    checked=now;
    const v=player();
    if (pending) {
      if (now-pending.since>6000) {
        pending=null;
        if (current) current.noAdvance=true;
        report('The Reel didn’t change. Swipe manually to continue.');
        return;
      }
      if (!v || now-pending.since<330 || (!changed(pending,v) && key()===pending.path)) return;
      pending=null;
      select(v,now);
    }
    if (!v) {
      waitSince ||= now;
      if (now-waitSince>6000) report('No Reel found. Open an individual video in Reels.');
      else report('Waiting for a visible Reel…');
      return;
    }
    waitSince=0;
    if (!current || changed(current,v) || key()!==current.path) select(v,now);
    const c=current;
    if (c.noAdvance) return;
    if (!c.source) c.source=v.currentSrc;
    const goal=c.mixed;
    const elapsed=Math.max(0,(now-c.last)/1000);
    const delta=v.currentTime-c.position;
    c.position=v.currentTime;
    c.last=now;
    if (!c.complete) {
      const playing=!v.paused && v.readyState>=2 && !v.seeking && v.playbackRate>0;
      const looped=v.loop && Number.isFinite(v.duration) && delta<0;
      const played=playing ? (looped ? delta+v.duration : delta)/v.playbackRate : 0;
      // Follow the media clock when background callbacks arrive less often.
      // A seek or a suspended process must not create seconds of playback.
      if (played>0 && played<=elapsed+.2 && elapsed<=3) {
        c.watched+=Math.min(played,elapsed);
        c.changed=now;
        c.endedAt=null;
        report('Counting playback, even when you use another window.');
      } else if (v.ended) {
        // A short Reel can finish before its target. Wait without adding
        // idle time to the playback counter or restarting the video.
        c.endedAt ??= now;
        if (c.watched+(now-c.endedAt)/1000>=5) c.complete=true;
        report('This Reel ended. Waiting for the next one.');
      } else if (now-c.changed>1300) {
        report('Waiting for playback. Start the Reel on Facebook if it’s paused.');
      }
      update(c.watched,goal);
      if (!c.complete && c.watched<goal) return;
      c.complete=true;
    }
    if (!c.asked) {
      c.asked=true;
      if (remind()) return;
    }
    if (!c.checkedHome) {
      c.checkedHome=true;
      if (returnHome()) return;
    }
    if (now >= (c.retryAt || 0)) {
      c.retryAt=now+1500;
      advance(1,now);
    }
  }
  function action(type) {
    const v=player();
    if (!v) return null;
    const labels=type==='like' ? ['like','like this reel','react','unlike','remove like','remove reaction','react like']
      : ['comment','leave a comment','comments','write a comment','comment on this reel'];
    const nodes=controls(v).filter(n=>labels.includes(name(n)) &&
      !n.closest('[role="article"] [role="article"],[role="listitem"] [role="listitem"]'));
    if (nodes.length!==1) return null;
    const n=nodes[0];
    return {node:n,selected:n.getAttribute('aria-pressed')==='true' || /^(unlike|remove)/.test(name(n))};
  }
  return {
    frame, player, action,
    reset() {current=null; pending=null; waitSince=0; index=0; update();},
    resume() {
      const now=performance.now();
      waitSince=0;
      if (pending) pending.since=now;
      if (current) {
        current.last=current.changed=now;
        current.position=current.video.currentTime;
      }
    },
    manual(dir) {
      pending=null;
      advance(dir,performance.now());
      if (pending) {
        current=null; pending=null;
        report('Waiting for the selected Reel to play.');
      }
    }
  };
};
