(() => {
  // Don’t animate off-screen illustrations, or paint when the tab is hidden.
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('has-motion-observer');
    const observer = new IntersectionObserver(records => {
      records.forEach(({target,isIntersecting}) => target.classList.toggle('in-view',isIntersecting));
    }, {rootMargin:'36px'});
    document.querySelectorAll('.hero figure,.radar-panel').forEach(node => observer.observe(node));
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
      idle:'Preview · not connected', listening:'Listening', thinking:'Thinking',
      scanning:'Scanning', warning:'Attention required', speaking:'Speaking', completed:'Completed'
    };
    const indicator = document.createElement('span');
    indicator.className = 'assistant-state';
    indicator.setAttribute('role','status');
    drawer.prepend(indicator);
    const setState = state => {
      if (!Object.hasOwn(states,state)) return;
      drawer.dataset.assistantState=state;
      indicator.textContent=states[state];
    };
    // A future authenticated assistant client may wire verified server events to setState.
    // The static site intentionally never enters operation states.
    setState('idle');
    const toggle = (visible, from=launcher) => {
      if (visible) opener=from;
      drawer.hidden=!visible;
      launcher.setAttribute('aria-expanded',String(visible));
      if (visible) close.focus();
      else if (opener?.isConnected) opener.focus();
    };
    launcher.addEventListener('click',()=>toggle(drawer.hidden));
    close.addEventListener('click',()=>toggle(false));
    openers.forEach(button=>button.addEventListener('click',()=>toggle(true,button)));
    form.addEventListener('submit',event=>{
      event.preventDefault();
      reply.textContent='Jenny is not connected yet. No message was sent.';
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
