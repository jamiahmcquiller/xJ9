/* Static presentation only. No target or Jenny message is submitted to an engine. */
(() => {
  document.querySelectorAll(".inspect-control").forEach(button => button.addEventListener("click", () => {
    const open = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed",String(open));
    button.closest(".hero").dataset.inspection = open ? "open" : "closed";
  }));
  const setChoice = (buttons, selected) => buttons.forEach(button =>
    button.setAttribute('aria-pressed', String(button === selected)));
  const billing = [...document.querySelectorAll('[data-billing]')];
  billing.forEach(button => button.addEventListener('click', () => {
    setChoice(billing,button);
    const annual = button.dataset.billing === 'annual';
    document.querySelectorAll('[data-monthly]').forEach(price => {
      price.textContent = annual ? price.dataset.annual : price.dataset.monthly;
      price.nextElementSibling.textContent = annual && price.dataset.annual !== 'Not listed' ? ' / year' : annual ? '' : ' / month';
    });
  }));

  const homeSearch = document.querySelector('.home-map-column .universal-search');
  if (homeSearch) homeSearch.addEventListener('submit',event => {
    event.preventDefault();
    const raw = homeSearch.querySelector('[data-target]').value.trim();
    if (!raw) return;
    const next = new URL('intelligence.html',location.href);
    next.hash = new URLSearchParams({q:raw}).toString();
    location.assign(next.href);
  });
  const query = document.querySelector('.query');
  if (query) {
    const types = [...query.querySelectorAll('[data-query-type]')];
    const field = query.querySelector('input');
    const result = document.querySelector('#result');
    const examples = {'IP Address':'192.0.2.1',Domain:'example.com',URL:'https://example.com/', 'File Hash':'SHA-256, SHA-1 or MD5',CVE:'CVE-2026-12345'};
    const accepts = {
      'IP Address': (v) => {
        if (v.includes(':') && /^[\da-f:]+$/i.test(v)) { try { return Boolean(new URL('http://['+v+']/').hostname); } catch { return false; } }
        return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split('.').every(n => Number(n)<256);
      },
      Domain: v => v.length <= 253 && /^(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z\d](?:[a-z\d-]{0,61}[a-z\d])$/i.test(v),
      URL: v => { try { const u = new URL(v); return ['http:','https:'].includes(u.protocol) && !!u.hostname && !u.username && !u.password; } catch { return false; } },
      'File Hash': v => /^(?:[a-f\d]{32}|[a-f\d]{40}|[a-f\d]{64})$/i.test(v),
      CVE: v => /^CVE-\d{4}-\d{4,}$/i.test(v)
    };
    let selected = null;
    types.forEach(button => button.addEventListener('click', () => {
      selected = button.dataset.queryType==='Auto' ? null : button.dataset.queryType;
      setChoice(types,button);
      field.placeholder = selected ? 'Example: '+examples[selected] : 'Enter an IP, domain, URL, hash or CVE';
      field.focus();
    }));
    const summarize = (raw) => {
      const target = raw.trim();
      const detected = selected || Object.keys(accepts).find(type => accepts[type](target));
      result.textContent = detected && accepts[detected](target)
        ? detected+' format recognized. No lookup performed: the engine is not connected.'
        : 'Enter a valid IP address, domain, URL, file hash or CVE identifier. Nothing was sent.';
    };
    query.querySelector('form').addEventListener('submit', (event) => {event.preventDefault();summarize(field.value);});
    const preset = new URLSearchParams(location.hash.slice(1)).get('q') || new URLSearchParams(location.search).get('q');
    if(preset) {field.value=preset.slice(0,2048);summarize(field.value);}
  }

  const panels = [...document.querySelectorAll('[data-radar]')];
  if (!panels.length) return;
  const country = {
    // Representative positions on this display, not addresses or infrastructure locations.
    US:[-98,39,'North America'],CA:[-106,56,'North America'],MX:[-102,23,'North America'],DO:[-70,19,'North America'],CR:[-84,10,'North America'],PA:[-80,9,'North America'],
    BR:[-53,-12,'South America'],AR:[-64,-34,'South America'],CL:[-71,-31,'South America'],CO:[-74,5,'South America'],PE:[-75,-10,'South America'],EC:[-78,-1,'South America'],PY:[-58,-23,'South America'],UY:[-56,-33,'South America'],VE:[-67,8,'South America'],
    GB:[-2,54,'Europe'],FR:[2,47,'Europe'],DE:[10,51,'Europe'],NL:[5,52,'Europe'],ES:[-4,40,'Europe'],PT:[-8,39,'Europe'],IT:[12,43,'Europe'],IE:[-8,53,'Europe'],PL:[19,52,'Europe'],SE:[17,61,'Europe'],NO:[10,62,'Europe'],FI:[26,63,'Europe'],DK:[10,56,'Europe'],CH:[8,47,'Europe'],AT:[14,47,'Europe'],BE:[4,51,'Europe'],CZ:[15,50,'Europe'],SK:[19,48,'Europe'],HU:[20,47,'Europe'],RO:[25,46,'Europe'],BG:[25,43,'Europe'],GR:[22,39,'Europe'],UA:[31,49,'Europe'],BY:[28,53,'Europe'],MD:[28,47,'Europe'],LT:[24,55,'Europe'],LV:[25,57,'Europe'],EE:[25,59,'Europe'],RU:[46,55,'Europe'],
    CN:[104,36,'Asia'],IN:[79,22,'Asia'],JP:[138,37,'Asia'],KR:[127,36,'Asia'],HK:[114,22,'Asia'],TW:[121,24,'Asia'],SG:[104,1,'Asia'],VN:[106,16,'Asia'],MY:[102,4,'Asia'],ID:[118,-4,'Asia'],PH:[122,13,'Asia'],TH:[101,15,'Asia'],PK:[69,30,'Asia'],BD:[90,24,'Asia'],LK:[81,7,'Asia'],IR:[54,32,'Asia'],IQ:[44,33,'Asia'],AE:[54,24,'Asia'],SA:[45,24,'Asia'],TR:[35,39,'Asia'],IL:[35,31,'Asia'],KZ:[68,48,'Asia'],NP:[84,28,'Asia'],
    AU:[135,-24,'Oceania'],NZ:[172,-42,'Oceania'],FJ:[178,-17,'Oceania'],
    ZA:[25,-29,'Africa'],EG:[30,27,'Africa'],NG:[8,10,'Africa'],KE:[38,1,'Africa'],MA:[-6,32,'Africa'],DZ:[3,28,'Africa'],TN:[10,34,'Africa'],GH:[-2,8,'Africa'],ET:[39,9,'Africa'],SN:[-14,15,'Africa']
  };
  const FEED = 'https://offlinetheory.github.io/data/threat-map.json';
  const buttons = [...document.querySelectorAll('[data-map-region]')];
  let region = 'Global';
  let snapshot;
  const point = ([lon,lat]) => [Math.round((lon + 180) * 2.5), Math.round((82 - lat) * 2.30)];
  const svg = (tag,attrs) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attrs).forEach(([key,val]) => element.setAttribute(key,val));
    return element;
  };
  const set = (panel, key, val) => {panel.querySelector('[data-radar-'+key+']').textContent=val;};
  const render = () => {
    if (!snapshot) return;
    const {pairs,date,reachable,share} = snapshot;
    const mapped = pairs.filter(({o,t}) => country[o] && country[t] &&
      (region==='Global' || [country[o][2],country[t][2]].includes(region)));
    panels.forEach(panel => {
      const group = panel.querySelector('[data-radar-paths]');
      group.replaceChildren();
      for(const [i,{o,t}] of mapped.entries()) {
        const [x,y] = point(country[o]), [a,b] = point(country[t]);
        const lift = Math.max(12,Math.min(62,Math.hypot(x-a,y-b)/5));
        const d = o===t ? 'M '+x+' '+y+' c -17 -24 17 -24 0 0' : 'M '+x+' '+y+' Q '+(x+a)/2+' '+Math.max(6,Math.min(y,b)-lift)+' '+a+' '+b;
        const path=svg('path',{d,class:'radar-arc',style:'animation-delay:'+(-i%10*.3)+'s'});
        const start=svg('circle',{cx:x,cy:y,r:2.3,class:'radar-node'});
        const end=svg('circle',{cx:a,cy:b,r:1.8,class:'radar-node'});
        group.append(path,start,end);
      }
      set(panel,'state',reachable&&!snapshot.delayed?'PUBLIC AGGREGATES · 24H':'DELAYED AGGREGATES · 24H');
      set(panel,'total',String(pairs.length));
      set(panel,'visible',String(mapped.length));
      set(panel,'updated',date?'Data through '+date:'Timestamp unavailable');
      const value=panel.querySelector('[data-radar-web]');
      if(value) value.textContent=share===null?'—':share.toFixed(1)+'%';
    });
  };
  async function refresh() {
    if (document.hidden) return;
    try {
      const response = await fetch(FEED,{credentials:'omit',signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw Error('feed unavailable');
      const payload = await response.json();
      const feed = payload.cloudflare;
      const view = feed?.intervals?.['24h'];
      if (!Array.isArray(view?.pairs)) throw Error('no routes');
      const time = new Date(view.lastUpdated || view.end);
      const date = Number.isFinite(time.getTime()) ? new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(time) : '';
      const pairs = view.pairs.filter(pair => /^[A-Z]{2}$/.test(pair?.o) && /^[A-Z]{2}$/.test(pair?.t));
      const share = view.typeShares?.web;
      const age = Date.now()-time.getTime();
      snapshot={pairs,date,share:Number.isFinite(share)&&share>=0&&share<=100?share:null,reachable:feed.status==='live',delayed:!Number.isFinite(age)||age>3600000||age<-300000};
      render();
    } catch {
      if(snapshot) {snapshot.reachable=false;render();return;}
      panels.forEach(panel => {
        set(panel,'state','PUBLIC FEED UNAVAILABLE');
        set(panel,'updated','No activity data loaded.');
      });
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    region=button.dataset.mapRegion;
    setChoice(buttons,button);
    render();
  }));
  refresh();
  setInterval(refresh,300000);
  document.addEventListener('visibilitychange',()=>{if (!document.hidden&&!snapshot) refresh();});
})();
