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
      idle:'Public website guide', listening:'Choose a topic or type a question',
      thinking:'Looking up website information', warning:'Website guide only', completed:'Answer from the xJ9 website'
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
    const guide=window.XJ9_PUBLIC_CONCIERGE;
    const draft=form.querySelector('input');
    const intro=drawer.querySelector('p');
    const oldLink=drawer.querySelector('a[href="systems.html"]');
    oldLink?.remove();
    if(intro)intro.textContent='Hi, I’m Jenny! I can help you find your way around xJ9. This guide uses public website information, not your account or a live AI chat.';
    if(draft){
      draft.placeholder='Try “What is RECON?”';
      draft.maxLength=320;
      draft.autocomplete='off';
    }
    const submit=form.querySelector('button');
    submit?.setAttribute('aria-label','Ask Jenny about xJ9');
    const choices=document.createElement('div');
    choices.className='jenny-concierge-topics';
    choices.setAttribute('role','group');
    choices.setAttribute('aria-label','Quick website topics');
    form.before(choices);
    const title=drawer.querySelector('b');
    if(title){
      title.id='jenny-concierge-title';
      title.textContent='Jenny / Website guide';
      drawer.setAttribute('aria-labelledby',title.id);
    }
    close.setAttribute('aria-label','Close Jenny');
    reply.setAttribute('role','status');
    function setState(state) {
      if (!Object.hasOwn(states,state)) return;
      drawer.dataset.assistantState=state;
      indicator.textContent=states[state];
      showFace(face,state);
    }
    let pending=0;
    const toggle = (visible, from=launcher) => {
      if (visible) { opener=from; if(!reply.textContent || drawer.dataset.assistantState==='thinking')setState('idle'); }
      else pending++;
      drawer.hidden=!visible;
      launcher.setAttribute('aria-expanded',String(visible));
      if (visible) close.focus();
      else if (opener?.isConnected) opener.focus();
    };
    setState('idle');
    launcher.addEventListener('click',()=>toggle(drawer.hidden));
    close.addEventListener('click',()=>toggle(false));
    openers.forEach(button=>button.addEventListener('click',()=>toggle(true,button)));

    const showAnswer=(copy,href,label)=>{
      reply.textContent=copy;
      if(href){
        const a=document.createElement('a');
        a.href=href;
        a.textContent=label+' →';
        reply.append(document.createTextNode(' '),a);
      }
    };
    async function answer(intent) {
      const request=++pending;
      if(!intent){
        setState('warning');
        showAnswer('I don’t have a website answer for that. Try a topic above, or ask about one of the nine workspaces. Your question wasn’t sent.','systems.html','Browse the workspaces');
        return;
      }
      setState('thinking');
      try{
        const result=await guide?.answerFor(intent);
        if(request!==pending||drawer.hidden)return;
        if(!result)throw Error('No public answer');
        setState('completed');
        showAnswer(result.text,result.href,result.label);
      }catch{
        if(request!==pending||drawer.hidden)return;
        setState('warning');
        showAnswer('I couldn’t load that website topic. You can still browse the xJ9 product pages.','product.html','Open the product page');
      }
    }
    for(const [intent,label] of guide?.quick||[]){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.addEventListener('click',()=>{if(draft)draft.value='';void answer(intent);});
      choices.append(button);
    }
    draft?.addEventListener('input',event=>{
      pending++;
      setState(event.target.value.trim()?'listening':'idle');
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const value=draft?.value.trim()||'';
      if(!value)return;
      void answer(guide?.intentFor(value));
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
