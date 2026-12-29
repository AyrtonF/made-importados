/**
 * Durante uma publicação, por cerca de 1 minuto, a Cloudflare pode entregar a página de uma versão e
 * procurar os arquivos dela na outra, que responde 404. Enquanto a página abre:
 * - CSS: tenta de novo até 4 vezes, com a tela em branco em vez de sem visual;
 * - JavaScript, ou CSS que não veio: recarrega a página, no máximo 5 vezes.
 * Depois de aberta, a página nunca recarrega sozinha.
 */
const SCRIPT = `(function(){
  var KEY="made-recarga",MAX=5,root=document.documentElement,scheduled=false,seen={};
  function show(){root.style.visibility=""}
  function reload(){
    if(scheduled)return;
    try{
      var s=JSON.parse(sessionStorage.getItem(KEY)||"null");
      if(!s||Date.now()-s.t>120000)s={n:0,t:Date.now()};
      if(s.n>=MAX)return show();
      s.n++;sessionStorage.setItem(KEY,JSON.stringify(s));
    }catch(e){return show()}
    scheduled=true;setTimeout(function(){location.reload()},1000);
  }
  function retryCss(url,n){
    if(n>4)return reload();
    var l=document.createElement("link");
    l.rel="stylesheet";l.href=url+(url.indexOf("?")<0?"?":"&")+"r="+n;
    l.onload=show;
    l.onerror=function(){l.remove();setTimeout(function(){retryCss(url,n+1)},300)};
    document.head.appendChild(l);
  }
  function failed(url){
    if(typeof url!=="string"||url.indexOf("/_next/static/")<0||/[?&]r=\\d/.test(url)||seen[url])return;
    if(/\\.css(\\?|$)/.test(url)){
      seen[url]=1;root.style.visibility="hidden";setTimeout(show,5000);retryCss(url,1);
    }else if(/\\.js(\\?|$)/.test(url)){seen[url]=1;reload()}
  }
  function onError(e){var t=e.target;if(t&&(t.tagName==="SCRIPT"||t.tagName==="LINK"&&t.rel==="stylesheet"))failed(t.src||t.href)}
  addEventListener("error",onError,true);
  addEventListener("load",function(){
    removeEventListener("error",onError,true);
    // Pega o que falhou antes de este script rodar.
    performance.getEntriesByType("resource").forEach(function(r){if(r.responseStatus===404)failed(r.name)});
  });
})()`;

export function ReloadOnStale() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
