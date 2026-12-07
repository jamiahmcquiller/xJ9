/* Frontend adapter only: read metadata or navigate to explicitly configured Terminal pages. */
(() => {
  'use strict';
  const config = window.XJ9_SITE_CONFIG || {};
  const routeKeys = new Set(['signIn','getStarted','investigation','jenny','pricing','store']);
  const endpointKeys = new Set(['viewer','plans','catalog']);
  const safeBase = raw => {
    if (typeof raw !== 'string' || !raw) return null;
    try {
      const url = new URL(raw);
      if (url.protocol!=='https:' || url.username || url.password || url.hash || url.search) return null;
      if (!url.pathname.endsWith('/')) url.pathname+='/';
      return url;
    } catch { return null; }
  };
  const terminal = safeBase(config.terminalBaseUrl);
  const api = safeBase(config.apiBaseUrl);
  const resolve = (base, path) => {
    if (!base || typeof path!=='string' || !path || !/^[a-z0-9_/-]+$/i.test(path) || path.startsWith('/')) return null;
    const result = new URL(path,base);
    return result.origin===base.origin && result.pathname.startsWith(base.pathname) ? result : null;
  };
  const route = key => routeKeys.has(key) ? resolve(terminal,config.routes?.[key]) : null;
  const endpoint = key => endpointKeys.has(key) ? resolve(api,config.endpoints?.[key]) : null;
  for (const link of document.querySelectorAll('a[data-xj9-route]')) {
    const target = route(link.dataset.xj9Route);
    if (target) {
      link.href=target.href;
      if (link.hasAttribute("data-xj9-configured-only")) link.hidden=false;
      if (link.hasAttribute('data-xj9-configured-label')) link.textContent=link.dataset.xj9ConfiguredLabel;
    } else if (link.hasAttribute('data-xj9-configured-only')) link.hidden=true;
  }

  async function read(key,{signal}={}) {
    const url=endpoint(key);
    if (!url) return {status:'unconfigured'};
    let response;
    try{
      response=await fetch(url.href,{
        method:'GET',credentials:'include',mode:'cors',redirect:'error',cache:'no-store',
        signal:signal||AbortSignal.timeout(8000),headers:{Accept:'application/json'}
      });
      if(response.status===401)return {status:'signed-out'};
      if(response.status===403)return {status:'forbidden'};
      if(!response.ok||!response.headers.get('content-type')?.toLowerCase().includes('application/json')) return {status:'unavailable'};
      const data=await response.json();
      if(!data||typeof data!=='object') return {status:'unavailable'};
      return {status:'ok',data};
    }catch{return {status:'unavailable'};}
  }
  // No calls are made automatically. The future product decides if and when to read.
  Object.defineProperty(window,'XJ9_PUBLIC_SERVICES',{value:Object.freeze({
    terminalUrl:key=>route(key)?.href||null,
    apiConfigured:key=>Boolean(endpoint(key)),read
  }),enumerable:true});
})();
