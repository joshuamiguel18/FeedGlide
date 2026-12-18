// The editor never types into the site. It keeps one temporary draft per open panel.
globalThis.feedGlideDraft = ({panel, words, signal, changed, back}) => {
  const island = document.createElement('div');
  island.hidden = true;
  island.className = 'draft';
  panel.append(island);
  const shadow = island.attachShadow({mode:'closed'});
  const style = new CSSStyleSheet();
  style.replaceSync(`
    *{box-sizing:border-box}
    :host{display:block;user-select:text}
    :host([hidden]){display:none}
    header,.bar,.meta,.footer{display:flex;align-items:center;justify-content:space-between;gap:6px}
    h2{font-size:16px;font-weight:650;margin:0;letter-spacing:-.35px}
    button,textarea,input,select{font:inherit;color:var(--ink);font-size:13px;min-width:0;border:0;border-radius:9px}
    input,textarea,select{background:#081627;border:1px solid #374c63;display:block;width:100%;padding:8px}
    textarea{resize:vertical;max-height:180px;min-height:76px;margin:10px 0 7px;line-height:1.45}
    textarea::placeholder,input::placeholder{color:var(--muted)}
    button{background:var(--rail);font-weight:600;cursor:pointer;padding:7px 10px;white-space:nowrap}
    button:hover{background:#354c62}
    button:disabled{opacity:.55;cursor:default}
    :focus-visible{outline:2px solid #ffe69c;outline-offset:1px}
    .tip,.status,.meta{color:var(--muted);font-size:12px;line-height:1.4}
    .tip{margin:10px 0 0;color:#cae0ef}
    .bar{margin:6px 0 8px}
    .meta{border-top:1px solid #36485e;padding-top:11px;margin:13px 0 6px}
    strong{color:var(--ink);font-weight:600}
    .copy{background:var(--accent);color:#092e33;flex:1}
    .copy:hover{background:#a3f7e2}
    .tags{display:flex;flex-wrap:wrap;gap:5px;max-height:145px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;align-content:start;padding:3px 2px}
    .tags button{padding:5px 8px;font-size:12px;font-weight:500}
    .tags button:hover{background:#164e50;color:var(--accent)}
    .status{margin:9px 0 0;min-height:34px}
    .footer{margin-top:6px}
    @media(max-height:640px){.tags{max-height:90px}}
  `);
  shadow.adoptedStyleSheets = [style];
  function el(parent, tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    parent.append(n);
    return n;
  }
  const listen = (n,type,fn) => n.addEventListener(type,fn,{signal});
  const button = (parent,cls,label,fn) => {
    const b = el(parent,'button',cls,label);
    b.type = 'button';
    listen(b,'click',e => { if (e.isTrusted) fn(); });
    return b;
  };
  const header = el(shadow,'header');
  button(header,'back','‹ Feed',() => { island.hidden = true; back(); });
  el(header,'h2','','Draft comment');
  const hint = el(shadow,'p','tip');
  const draft = el(shadow,'textarea');
  draft.rows = 3;
  draft.setAttribute('aria-label','Draft comment');
  draft.setAttribute('autocomplete','off');
  draft.spellcheck = false;
  draft.placeholder = 'Write your own reply…';
  const footer = el(shadow,'div','footer');
  const clear = button(footer,'','Clear',() => {
    draft.value = '';
    sync();
    draft.focus({preventScroll:true});
  });
  const copy = button(footer,'copy','Copy draft',async () => {
    if (!draft.value.trim()) return;
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'Copied. Open Comment on Facebook, paste and review your reply before posting.';
    } catch {
      draft.focus({preventScroll:true});
      draft.select();
      status.textContent = 'Press Ctrl+C to copy your selected draft, then paste it into Facebook.';
    }
  });
  const meta = el(shadow,'div','meta');
  el(meta,'strong','','Word bank');
  const count = el(meta,'span');
  const category = el(shadow,'select');
  category.setAttribute('aria-label','Word category');
  const all = words.flatMap(group=>group.words);
  ['All topics',...words.map(group=>group.topic)].forEach((name,i) => {
    const option = el(category,'option','',name);
    option.value = String(i);
  });
  const bar = el(shadow,'div','bar');
  const search = el(bar,'input');
  search.type = 'search';
  search.placeholder = 'Search 1,000 words';
  search.setAttribute('aria-label','Search words');
  search.setAttribute('autocomplete','off');
  search.spellcheck = false;
  const tags = el(shadow,'div','tags');
  tags.setAttribute('role','group');
  tags.setAttribute('aria-label','Insert a word');
  const status = el(shadow,'p','status');
  status.setAttribute('role','status');
  let guidance = '', matches = [], shown = 0;
  function sync() {
    clear.disabled = !draft.value;
    copy.disabled = !draft.value.trim();
    changed(!!draft.value.trim());
    status.textContent = guidance;
  }
  function redraw() {
    const group = words[category.selectedIndex - 1];
    const source = group?.words || all;
    const query = search.value.trim().toLowerCase();
    matches = source.filter(w => w.toLowerCase().includes(query));
    if (query) matches.sort((a,b) => a.toLowerCase().indexOf(query) - b.toLowerCase().indexOf(query));
    count.textContent = matches.length.toLocaleString('en-US') + (matches.length === 1 ? ' word' : ' words');
    hint.textContent = group?.hint || 'Which detail in this post caught your attention?';
    search.placeholder = group ? 'Search this topic' : 'Search 1,000 words';
    shown = 0;
    tags.replaceChildren();
    tags.scrollTop = 0;
    if (!matches.length) el(tags,'span','tip','No match. Try a shorter word or All topics.');
    else more();
  }
  function more() {
    const end = Math.min(matches.length,shown + 50);
    for (; shown < end; shown++) {
      const b = el(tags,'button','',matches[shown]);
      b.type = 'button';
    }
  }
  listen(tags,'scroll',() => {
    if (shown < matches.length && tags.scrollHeight - tags.scrollTop - tags.clientHeight < 65) more();
  });
  listen(tags,'click',e => {
    if (!e.isTrusted || e.target.tagName !== 'BUTTON') return;
    const start = draft.selectionStart, end = draft.selectionEnd;
    const before = draft.value.slice(0,start), after = draft.value.slice(end);
    let word = e.target.textContent;
    if (!before.trim() || /[.?!]\s*$/.test(before)) word = word[0].toUpperCase()+word.slice(1);
    const left = before && !/[\s([“‘"'-]$/.test(before) ? ' ' : '';
    const right = after && !/^[\s.,:!?;)\]”’"'-]/.test(after) ? ' ' : '';
    draft.setRangeText(left + word + right,start,end,'end');
    draft.focus({preventScroll:true});
    sync();
  });
  listen(search,'input',redraw);
  listen(category,'change',() => { search.value = ''; redraw(); });
  listen(draft,'input',sync);
  for (const name of ['keydown','keyup','keypress','beforeinput','input','click','paste','copy']) {
    listen(shadow,name,e=>e.stopPropagation());
  }
  redraw();
  return {
    show(message) {
      guidance = message;
      island.hidden = false;
      panel.scrollTop = 0;
      sync();
      draft.focus({preventScroll:true});
    },
    hide() { island.hidden = true; },
    hasText() { return !!draft.value.trim(); }
  };
};
