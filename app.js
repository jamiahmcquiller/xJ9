(() => {
  // Don’t animate off-screen illustrations, or paint when the tab is hidden.
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('has-motion-observer');
    const observer = new IntersectionObserver(records => {
      records.forEach(({target,isIntersecting}) => target.classList.toggle('in-view',isIntersecting));
    }, {rootMargin:'36px'});
    document.querySelectorAll('.hero figure,.radar-panel').forEach(node => observer.observe(node));
  }
  // These are presentation states, not operation results or a backend.
  const expression = Object.freeze({
    idle:{box:'0 0 250 363',label:'Idle'},
    listening:{box:'258 0 260 363',label:'Listening'},
    thinking:{box:'528 0 293 363',label:'Thinking'},
    scanning:{box:'528 0 293 363',label:'Scanning'},
    warning:{box:'528 0 293 363',label:'Warning'},
    speaking:{box:'826 0 259 363',label:'Speaking'},
    completed:{box:'826 0 259 363',label:'Completed'}
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let clipSerial=0;
  const frameClips=new WeakMap();
  const constrainFrame=(drawing,box)=>{
    const img=drawing.querySelector('image');
    if (!img) return;
    const ns='http://www.w3.org/2000/svg';
    let clipRect=frameClips.get(drawing);
    if(!clipRect){
      const id='xj9-expression-frame-'+(++clipSerial);
      const defs=document.createElementNS(ns,'defs');
      const clip=document.createElementNS(ns,'clipPath');
      clipRect=document.createElementNS(ns,'rect');
      clip.setAttribute('id',id);
      clip.setAttribute('clipPathUnits','userSpaceOnUse');
      clip.append(clipRect);defs.append(clip);drawing.prepend(defs);
      img.setAttribute('clip-path','url(#'+id+')');
      frameClips.set(drawing,clipRect);
    }
    const [x,y,width,height]=box.split(' ');
    for(const [key,value] of Object.entries({x,y,width,height}))clipRect.setAttribute(key,value);
    drawing.setAttribute('viewBox',box);
  };
  const showFace = (container,state) => {
    const pose=expression[state];
    if (!container || !Object.hasOwn(expression,state) || !pose) return;
    const drawing=container.querySelector('svg.jenny-frame');
    container.dataset.jennyFace=state;
    if (drawing) constrainFrame(drawing,pose.box);
    if (!reduced.matches && container.animate) {
      container.animate([{opacity:.83},{opacity:1}],{duration:160,easing:'ease-out'});
    }
  };
  const gallery=document.querySelector('[data-jenny-preview]');
  if (gallery) {
    const controls=[...gallery.querySelectorAll('[data-expression]')];
    const artworks=document.querySelectorAll('[data-jenny-hero],[data-jenny-preview-face]');
    const status=gallery.querySelector('[data-expression-status]');
    controls.forEach(button=>button.addEventListener('click',()=>{
      const state=button.dataset.expression;
      if(!Object.hasOwn(expression,state))return;
      controls.forEach(choice=>choice.setAttribute('aria-pressed',String(choice===button)));
      artworks.forEach(artwork=>showFace(artwork,state));
      status.textContent='Preview: '+expression[state].label+' expression. No operation is running.';
    }));
  }
  const launcher = document.querySelector('.jenny');
  const drawer = document.querySelector('#chat');
  const close = document.querySelector('#close');
  const form = document.querySelector('#chatForm');
  const reply = document.querySelector('#reply');
  const openers = [...document.querySelectorAll('.openchat')];
  let opener;
  if (drawer && launcher && close && form && reply) {
    const states = {
      idle:'Website help · live AI offline', listening:'Listening', thinking:'Thinking',
      scanning:'Scanning', warning:'Attention required', speaking:'Speaking', completed:'Completed'
    };
    const indicator = document.createElement('span');
    indicator.className = 'assistant-state';
    indicator.setAttribute('role','status');
    const face=document.createElement('div');
    face.className='jenny-assistant-portrait';
    face.setAttribute('aria-hidden','true');
    face.innerHTML='<img src="assets/jenny-launcher.webp" alt="" width="52" height="52"><svg class="jenny-frame" viewBox="0 0 250 363"><image href="assets/jenny-expressions-alpha.webp" width="1085" height="363"></image></svg>';
    drawer.prepend(indicator);
    drawer.prepend(face);
    const setState = state => {
      if (!Object.hasOwn(states,state)) return;
      drawer.dataset.assistantState=state;
      indicator.textContent=state==='listening'?'Drafting · no message leaves this page':states[state];
      showFace(face,state);
    };
    // A future authenticated assistant client may wire verified server events to setState.
    // The static site intentionally never enters operation states.
    setState('idle');
    const toggle = (visible, from=launcher) => {
      if (visible) { opener=from; setState('idle'); }
      drawer.hidden=!visible;
      launcher.setAttribute('aria-expanded',String(visible));
      if (visible) close.focus();
      else if (opener?.isConnected) opener.focus();
    };
    launcher.addEventListener('click',()=>toggle(drawer.hidden));
    close.addEventListener('click',()=>toggle(false));
    openers.forEach(button=>button.addEventListener('click',()=>toggle(true,button)));
    const draft=form.querySelector('input');
    const intro=drawer.querySelector('p');
    if(intro)intro.textContent='Ask about xJ9 pricing or plan availability. This is website help, not a live AI chat.';
    let pending=0;
    draft?.addEventListener('input',event=>{
      pending++;
      setState(event.target.value.trim()?'listening':'idle');
    });
    const replyWith=(copy,link=false)=>{
      reply.textContent=copy;
      if(link){
        const a=document.createElement('a');a.href='pricing.html';a.textContent='View pricing →';
        reply.append(document.createTextNode(' '),a);
      }
    };
    reply.setAttribute('role','status');
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const request=++pending;
      const question=draft?.value.trim()||'';
      if(!question)return;
      if(!/\b(pric(?:e|es|ing)|costs?|plans?|subscriptions?|checkout|buy|much|annual|monthly)\b/i.test(question)){
        setState('warning');
        indicator.textContent='Website help · live AI offline';
        replyWith('I can help with xJ9 pricing and availability from this site. Live AI isn’t connected, and your message wasn’t sent.');
        return;
      }
      setState('thinking');
      indicator.textContent='Reading public pricing';
      try{
        const pricingURL=new URL('pricing.html',location.href);
        const result=await fetch(pricingURL,{credentials:'omit',redirect:'error',headers:{Accept:'text/html'},signal:AbortSignal.timeout(5500)});
        if(!result.ok)throw Error();
        const page=new DOMParser().parseFromString(await result.text(),'text/html');
        const expected=['Civilian','Operator','Command'];
        const plan=expected.map(name=>{
          const card=[...page.querySelectorAll('.plans article')].find(el=>el.querySelector('h2')?.textContent.trim()===name);
          return card?.querySelector('[data-monthly]')?.dataset.monthly;
        });
        if(plan.some(price=>!/^\$\d{1,5}(?:\.\d{2})?$/.test(price||'')))throw Error();
        if(request!==pending||drawer.hidden)return;
        setState('completed');
        indicator.textContent='Website answer · not live AI';
        replyWith('The proposed xJ9 plans are Civilian '+(plan[0]==='$0'?'(free)':plan[0]+'/month')+', Operator '+plan[1]+'/month, and Command '+plan[2]+'/month. Checkout isn’t open on the public site.',true);
      }catch{
        if(request!==pending||drawer.hidden)return;
        setState('warning');indicator.textContent='Website help · pricing unavailable';
        replyWith('I couldn’t load the current prices. You can check the pricing page directly.',true);
      }
    });
    drawer.addEventListener('keydown',event=>{if (event.key==='Escape')toggle(false);});
  }
  const mobile = document.querySelector('.mobile');
  const nav = document.querySelector('header nav');
  if (mobile && nav) {
    const header = nav.closest('header');
    const actions = header.querySelector('.actions');
    const phone = matchMedia('(max-width: 760px)');
    const launcherHome = launcher && document.createComment('Desktop Jenny position');
    if (launcherHome) launcher.before(launcherHome);
    const actionsHome = actions && document.createComment('Desktop header actions position');
    if (actionsHome) actions.before(actionsHome);
    const arrange = () => {
      header.classList.toggle('phone-header', phone.matches);
      if (phone.matches) {
        if (launcher) mobile.before(launcher);
        if (actions) nav.append(actions);
      } else {
        if (launcherHome) launcherHome.after(launcher);
        if (actionsHome) actionsHome.after(actions);
        nav.classList.remove('open');
        mobile.setAttribute('aria-expanded','false');
      }
    };
    arrange();
    phone.addEventListener('change',arrange);
    nav.id='primary-navigation';
    mobile.type='button';
    mobile.setAttribute('aria-controls',nav.id);
    const show = open=>{
      nav.classList.toggle('open',open);
      mobile.setAttribute('aria-expanded',String(open));
    };
    show(false);
    mobile.addEventListener('click',()=>show(!nav.classList.contains('open')));
    nav.addEventListener('keydown',event=>{
      if(event.key==='Escape') {
        const open=event.target.closest('details[open]');
        if(open) {open.open=false;open.querySelector('summary').focus();}
        else if(nav.classList.contains('open')){show(false);mobile.focus();}
      }
    });
    nav.querySelectorAll('details').forEach(group=>group.addEventListener('toggle',()=>{
      if (group.open) nav.querySelectorAll('details[open]').forEach(other=>{
        if(other!==group)other.open=false;
      });
    }));
  }
})();
