/* Public xJ9 site navigation only. No account access, investigations or arbitrary question uploads. */
(() => {
  'use strict';

  const topic = (label, page, answer, listLabel = label) => Object.freeze({label,page,answer,listLabel});
  const topics = Object.freeze({
    product: topic('What is xJ9?', 'product.html', 'xJ9 is a digital defense system organized around nine security workspaces. This public site explains the product and is separate from Defense Terminal.', 'Explore the product'),
    systems: topic('Nine workspaces', 'systems.html', 'The nine workspaces are RECON, SCAN, INTEL, SHIELD, TRACE, WATCH, ANALYZE, RESPOND, and REPAIR. Ask about one to see what it is for. This website does not run security operations.', 'See all nine workspaces'),
    recon: topic('RECON', 'recon.html', 'RECON is for understanding digital infrastructure, such as domain, IP and certificate information. The public page explains the workspace and does not start investigations.'),
    scan: topic('SCAN', 'scan.html', 'SCAN is for reviewing vulnerabilities and exposure found in authorized assessments. The public page is informational and does not start scans.'),
    intel: topic('INTEL', 'intel.html', 'INTEL organizes cybersecurity intelligence about vulnerabilities and indicators. The public page explains the workspace; it does not generate findings.'),
    shield: topic('SHIELD', 'shield.html', 'SHIELD focuses on security posture, such as TLS and security header checks. No checks run from this public site.'),
    trace: topic('TRACE', 'trace.html', 'TRACE is for organizing digital evidence, including file hashes and email metadata. The public page does not accept or investigate private evidence.'),
    watch: topic('WATCH', 'watch.html', 'WATCH is the workspace for asset monitoring and alerts. The public site does not have access to your assets or alerts.'),
    analyze: topic('ANALYZE', 'analyze.html', 'ANALYZE focuses on suspicious content, including URLs and potential phishing. This website does not submit or investigate links.'),
    respond: topic('RESPOND', 'respond.html', 'RESPOND is the incident-response workspace, including incident playbooks. Public Jenny cannot take action on incidents.'),
    repair: topic('REPAIR', 'repair.html', 'REPAIR supports prioritizing remediation, reviewing patch guidance, and verifying fixes. Public Jenny does not change systems.'),
    prices: topic('Pricing', 'pricing.html', '', 'View current pricing'),
    map: topic('Threat map', 'threat-map.html', 'The map shows delayed country-level aggregates from Offline Theory, not individual live attacks or evidence about a particular organization.', 'Open the threat map'),
    signup: topic('Getting started', 'get-started.html', 'Start with the public Get Started page. It explains access and links to the separate authenticated product when available. You cannot register or share credentials in Jenny’s public chat.', 'Open Get Started'),
    signin: topic('Signing in', 'signin.html', 'Use the public Sign In page for the current Defense Terminal access instructions. Jenny cannot sign you in or see your account.', 'Open Sign In'),
    docs: topic('Documentation', 'docs.html', 'The Documentation page is the starting point for xJ9’s public documentation and product integration information.', 'Open Documentation'),
    resources: topic('Resources', 'resources.html', 'Resources links to security material and public reference pages.', 'Open Resources'),
    store: topic('Store', 'store.html', 'The public Store describes possible services. It is a preview and cannot process payments or launch assessments.', 'Open the Store'),
    investigation: topic('Investigation guide', 'intelligence.html', 'The public Intelligence page checks indicator formats locally. It does not submit investigation jobs or provide findings.', 'Open Intelligence'),
    contact: topic('Contact', 'contact.html', 'The Contact Sales page lists the current public contact and launch information.', 'Open Contact Sales')
  });
  const quick = Object.freeze([
    ['product','What is xJ9?'],['systems','Nine workspaces'],['prices','Pricing'],['map','Threat map'],['signup','Getting started']
  ]);
  const workspace = /\b(recon|scan|intel|shield|trace|watch|analyze|respond|repair)\b/;
  function intentFor(question) {
    const value=typeof question==='string'?question.slice(0,320).toLowerCase().normalize('NFKC').trim():'';
    if (!value) return null;
    if (/^(?:what is |what does |tell me about |show me |open |about )?\b(recon|scan|intel|shield|trace|watch|analyze|respond|repair)\b(?: (?:workspace|do))?[.!?]*$/.test(value)) return value.match(workspace)[1];
    if (/\b(?:pric(?:e|es|ing)|costs?|plans?|subscriptions?|annual|monthly|checkout|pay|billing)\b|how much/.test(value)) return 'prices';
    if (/\b(?:threat map|offline theory|delay(?:ed)?|country.level|live attacks?)\b/.test(value)) return 'map';
    if (/\b(?:get(?:ting)? started|register|registrations?|sign\s*up|creat(?:e|ing) (?:an? )?account|onboarding)\b/.test(value)) return 'signup';
    if (/\b(?:sign[\s-]*in|log[\s-]*in|password reset)\b/.test(value)) return 'signin';
    if (/\b(?:nine|9|all) (?:defense )?(?:workspaces|systems)\b|^(?:workspaces|systems|defense systems)[!?]*$/.test(value)) return 'systems';
    if (/\b(?:documentation|docs|developer guide)\b/.test(value)) return 'docs';
    if (/\b(?:resources|learning|guides)\b/.test(value)) return 'resources';
    if (/\b(?:store|purchases?)\b/.test(value)) return 'store';
    if (/\b(?:contact|sales|support)\b/.test(value)) return 'contact';
    if (/^(?:investigation|intelligence|indicator formats?)[.!?]*$|how (?:do|does) (?:i|the) investigate/.test(value)) return 'investigation';
    if (/\b(?:what is xj9|about xj9|product overview|what can xj9 do|what can you do|what is this|who (?:are|r) you)\b|^(?:xj9|product)[.!?]*$/.test(value)) return 'product';
    return null;
  }

  async function readPrices() {
    const response=await fetch(new URL('pricing.html',location.href),{
      credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',headers:{Accept:'text/html'},
      signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(5000):undefined
    });
    if (!response.ok) throw Error('Pricing unavailable');
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    const plans=['Civilian','Operator','Command'].map(name=>{
      const card=[...doc.querySelectorAll('.plans article')].find(el=>el.querySelector('h2')?.textContent.trim()===name);
      const price=card?.querySelector('[data-monthly]')?.dataset.monthly;
      if (!/^\$\d{1,5}(?:\.\d{2})?$/.test(price||'')) throw Error('Unexpected price');
      return name+' '+(price==='$0'?'(free)':price+'/month');
    });
    return 'The proposed monthly plans are '+plans[0]+', '+plans[1]+', and '+plans[2]+'. Checkout is not open on this public website.';
  }

  // Optional public copy service. Only configured HTTPS and an allowlisted intent enum are used.
  // Response: { intent: <same enum>, answer: <public plain-text copy, at most 420 characters> }.
  async function publicCopy(intent) {
    const config=window.XJ9_SITE_CONFIG?.publicConcierge;
    if (!config?.baseUrl || !config?.path) return null;
    try {
      const base=new URL(config.baseUrl);
      if (base.protocol!=='https:' || base.username || base.password || base.hash || base.search) return null;
      if (!base.pathname.endsWith('/')) base.pathname+='/';
      if (typeof config.path!=='string' || !/^[a-z\d_-]+(?:\/[a-z\d_-]+)*$/i.test(config.path)) return null;
      const url=new URL(config.path,base);
      if (url.origin!==base.origin || !url.pathname.startsWith(base.pathname)) return null;
      url.searchParams.set('intent',intent);
      const response=await fetch(url,{method:'GET',mode:'cors',credentials:'omit',redirect:'error',cache:'no-store',
        referrerPolicy:'no-referrer',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(4000):undefined,
        headers:{Accept:'application/json'}});
      if (!response.ok || !/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')||'')) return null;
      const copy=await response.json();
      if(copy?.intent!==intent || typeof copy.answer!=='string' || copy.answer.length>420 || !copy.answer.trim()) return null;
      return copy.answer.trim();
    } catch {return null;}
  }

  async function answerFor(intent) {
    if (!Object.hasOwn(topics,intent)) return null;
    const {answer,page,listLabel}=topics[intent];
    let text=answer;
    if(intent==='prices') {
      try{text=await readPrices();}
      catch{text='I couldn’t load the listed prices. The Pricing page is the source for the current plan information.';}
    } else {
      text=await publicCopy(intent) || text;
    }
    return Object.freeze({text,href:page,label:listLabel});
  }
  Object.defineProperty(window,'XJ9_PUBLIC_CONCIERGE',{
    value:Object.freeze({quick,intentFor,answerFor}),writable:false,configurable:false
  });
})();
