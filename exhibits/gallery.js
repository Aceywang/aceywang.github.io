// The gallery is a real page. Only the chosen exhibit gets its own player.
// Resolve locale and return links before the browser can act on fallback URLs.
document.addEventListener('DOMContentLoaded',()=>{
 const url=new URL(location.href);
 const zh=url.searchParams.get('lang')==='zh';
 const role=url.searchParams.get('focus')||url.searchParams.get('from');
 const field=['design','production'].includes(role)?role:'';
 const local=(en,cn)=>zh?cn:en;
 const home=zh?'../zh/':'../';
 const locale=zh?'zh':'en';
 const homeURL=new URL(home+'#'+locale+(field?'/'+field:''),location.href);
 const all=document.querySelector('.return');
 all.href=document.querySelector('.identity').href=homeURL.href;
 const projects=[
   ['famnesia','Famnesia'],['circuit','Circuit Confession'],['banquet','Bitter Banquet'],['endsight','Endsight']
 ];
 const order=field==='production'?[1,3,2,0]:[0,1,2,3];
 const switcher=document.querySelector('.detailSwitch');
 const gameLinks=order.map(i=>{
   const a=document.createElement('a'),[id,name]=projects[i];
   a.href=home+'#'+locale+'/'+id+(field?'?focus='+field:'');
   a.textContent=name;
   switcher.append(a);
   return a
 });
 const here=document.createElement('span');
 here.setAttribute('aria-current','page');
 here.textContent=local('Interactive Exhibits','互动展项');switcher.append(here);
 document.querySelector('.next').href=gameLinks[0].href;
 document.querySelector('.next').textContent=local('Next project · ','下一款作品 · ')+gameLinks[0].textContent+' →';
 const language=document.querySelector('#lang');
 const other=new URL(url);
 if(zh)other.searchParams.delete('lang');else other.searchParams.set('lang','zh');
 language.href=other.href;
 language.addEventListener('click',e=>{
   if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();location.replace(other.href)
 });
 if(zh){
   document.documentElement.lang='zh-CN';
   document.title='互动展项 · Sicheng (Acey) Wang';
   document.querySelector('.identity').setAttribute('aria-label','Sicheng (Acey) Wang，返回作品集');
   document.querySelector('.navigation').setAttribute('aria-label','作品导航');
   document.querySelector('nav').setAttribute('aria-label','选择互动展项');
   document.querySelector('h1').textContent='互动展项';
   document.querySelector('.intro p').textContent='任选一件在线体验，展项内的操作说明为英文。';
   document.querySelectorAll('[data-zh]').forEach(el=>el.textContent=el.dataset.zh)
 }
 const subjects=['飞行原理','珊瑚礁生态','齿轮与音乐'];
 const descriptions=['让飞机向一侧倾斜，观察两翼的气流。为什么一边机翼升起，另一边却会下沉？','帮三条鱼寻找藏身处。躲开了捕食者，还能在附近找到食物吗？','换一组齿轮，听听节奏有什么变化。能不能只推一次就奏出八个音？'];
 const alternatives=['云层上的 DC-9 客机','鲨鱼游过珊瑚礁上方的鱼群','齿轮带动的红金色旋转木马'];
 document.querySelectorAll('a.project').forEach((a,i)=>{
   const dest=new URL(a.href);
   if(zh)dest.searchParams.set('lang','zh');
   if(field)dest.searchParams.set('focus',field);
   a.href=dest.href;
   if(zh){
     a.querySelector('img').alt=alternatives[i];
     a.querySelector('.subject').lastChild.textContent=subjects[i];
     a.querySelector('p').textContent=descriptions[i];
     a.querySelector('.launch').firstChild.textContent='开始体验';
     a.querySelector('h2').lang='en'
   }
 });
 // When arriving from the portfolio itself, restore its filter and scroll position.
 const nav=window.navigation;
 const prev=nav?.entries()[nav.currentEntry.index-1]?.url;
 // Referrers omit fragments. A legacy #exhibits redirect can have the same referrer
 // as the home page, without a portfolio entry to traverse back to.
 const fromHome=prev===homeURL.href;
 if(fromHome)for(const a of [all,document.querySelector('.identity')])a.addEventListener('click',e=>{
   if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();history.back()
 });
 // Forward can revisit a deep link as same-document navigation after its picker was restored.
 addEventListener('popstate',e=>{if(e.state?.player)location.reload()});
 addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.repeat)return;
   if(e.key==='Escape')all.click();
   else if(/^[1-4]$/.test(e.key))gameLinks[+e.key-1].click()
 })
},{once:true});
