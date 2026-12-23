// Keep navigation independent of each WebGL scene, including while its bundle loads.
// Resolve locale and return links before the browser can act on fallback URLs.
document.addEventListener('DOMContentLoaded',()=>{
 const url=new URL(location.href);
 const gallery=new URL('../',url);
 const zh=url.searchParams.get('lang')==='zh',focus=url.searchParams.get('focus');
 if(zh)gallery.searchParams.set('lang','zh');
 if(focus==='design'||focus==='production')gallery.searchParams.set('focus',focus);
 const link=document.getElementById('all-exhibits');
 link.href=gallery.href;
 const leaveFull=document.getElementById('exit-full');
 if(zh){
  document.documentElement.lang='zh-CN';link.textContent='← 返回三个展项';
  leaveFull.textContent='退出全屏';
 }
 const nav=window.navigation;
 const before=nav?.entries()[nav.currentEntry.index-1]?.url;
 const fromGallery=nav?before===gallery.href:document.referrer===gallery.href&&history.length>1;
 // A link shared directly has no picker behind it. Seed one same-origin entry once.
 // Never push on Back. For a normal visit the real gallery entry is already there.
 if(!fromGallery&&!history.state?.player){
   try{
    history.replaceState({picker:true},'',gallery.href);
    history.pushState({player:true},'',url.href)
   }catch{
    if(location.href!==url.href)history.replaceState(null,'',url.href)
   }
 }
 let frame;
 function mount(){
  if(frame||history.state?.picker)return;
  frame=document.createElement('iframe');
  frame.title=document.querySelector('strong').textContent;
  frame.allowFullscreen=true;
  const play=new URL('play.html',url);
  if(url.searchParams.has('lite'))play.searchParams.set('lite','1');
  play.hash=url.hash;
  frame.src=play.href;
  frame.addEventListener('load',()=>{
    const full=frame?.contentDocument?.getElementById('full');
    // Keep the gallery link reachable in fullscreen as well.
    if(full&&document.fullscreenEnabled){
      full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
    }
    if(document.activeElement===document.body)frame?.focus()
  });
  document.body.append(frame)
 }
 function stop(){
  // Removing the child document stops audio, RAF and pending assets, even in the back-forward cache.
  frame?.remove();frame=null
 }
 function picker(){
  stop();
  if(history.state?.picker)location.reload()
 }
 link.addEventListener('click',e=>{
  if(e.button||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return;
  e.preventDefault();stop();
  if(fromGallery||history.state?.player)history.back();else location.replace(gallery.href)
 });
 addEventListener('pagehide',stop);
 addEventListener('pageshow',e=>{if(e.persisted)mount()});
 addEventListener('popstate',()=>{if(history.state?.picker)picker()});
 leaveFull.onclick=()=>document.exitFullscreen();
 document.addEventListener('fullscreenchange',()=>{leaveFull.hidden=!document.fullscreenElement});
 mount()
},{once:true});
