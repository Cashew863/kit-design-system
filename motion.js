'use strict';
/* UI motion: presentation only. Uses no third-party runtime and no timers for idle visuals. */
(function(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const ease='cubic-bezier(.2,.75,.25,1)';
 const spring='cubic-bezier(.18,.88,.32,1.12)';
 const active=new Set();
 const compact=matchMedia('(max-width: 768px)');
 let headerAnimation=null,linkAnimation=null;
 function setLinkAvailability(route){
   const links=document.getElementById('top-external-links');if(!links)return;
   links.inert=route==='home'||compact.matches;
   links.setAttribute('aria-hidden',String(links.inert));
 }
 compact.addEventListener('change',()=>{
   headerAnimation?.cancel();linkAnimation?.cancel();
   document.getElementById('top-external-links')?.classList.remove('kit-shell-tween');
   setLinkAvailability(document.body?.dataset.route);
 });
 let lastInspector=new WeakMap();
 const canAnimate=()=>!reduced.matches&&typeof Element.prototype.animate==='function';
 function play(el,frames,options={}){
   if(!el||!canAnimate())return;
   const a=el.animate(frames,{duration:220,easing:ease,...options});
   active.add(a);const clean=()=>active.delete(a);
   a.finished.then(clean,clean);
   return a;
 }
 function reveal(el,{y=7,delay=0,duration=230}={}){
   return play(el,[{opacity:.72,translate:'0 '+y+'px'},{opacity:1,translate:'0 0'}],{duration,delay,fill:'backwards'});
 }
 function resetCard(card){
   ['--kit-tilt-x','--kit-tilt-y','--kit-spot-x','--kit-spot-y','--kit-art-x','--kit-art-y'].forEach(k=>card.style.removeProperty(k));
 }
 reduced.addEventListener('change',()=>{if(reduced.matches){for(const a of active)a.cancel();document.querySelectorAll('.landing-card').forEach(resetCard)}});
 function tilt(card){
   if(!fine.matches||reduced.matches)return;
   let pending=0,point=null,inside=false,rect=null;
   card.addEventListener('pointerenter',e=>{inside=true;rect=card.getBoundingClientRect();});
   card.addEventListener('pointermove',e=>{
     if(!inside||e.pointerType!=='mouse'||reduced.matches)return;
     point=[e.clientX,e.clientY];if(pending)return;
     pending=requestAnimationFrame(()=>{
       pending=0;if(!inside||!rect||!point||!card.isConnected)return;
       const x=Math.max(-1,Math.min(1,(point[0]-rect.left)/rect.width*2-1));
       const y=Math.max(-1,Math.min(1,(point[1]-rect.top)/rect.height*2-1));
       card.style.setProperty('--kit-tilt-x',(-y*3.2).toFixed(2)+'deg');
       card.style.setProperty('--kit-tilt-y',(x*3.2).toFixed(2)+'deg');
       card.style.setProperty('--kit-spot-x',((x+1)*50).toFixed(1)+'%');
       card.style.setProperty('--kit-spot-y',((y+1)*50).toFixed(1)+'%');
       card.style.setProperty('--kit-art-x',(x*5).toFixed(1)+'px');
       card.style.setProperty('--kit-art-y',(y*5).toFixed(1)+'px');
     });
   });
   const leave=()=>{inside=false;if(pending)cancelAnimationFrame(pending);pending=0;resetCard(card)};
   card.addEventListener('pointerleave',leave);card.addEventListener('pointercancel',leave);
 }
 // A header width change affects layout by design: animate only the small
 // shell (not the document). The logo, controls and bottom rule move together.
 function captureShell(next){
   const route=document.body.dataset.route;
   if(!route||route===next||(route==='home')===(next==='home')||!canAnimate()||compact.matches)return null;
   const header=document.querySelector('.topbar'),links=document.getElementById('top-external-links');
   if(!header||!links)return null;
   const ls=getComputedStyle(links);
   const result={route,width:header.getBoundingClientRect().width,linkWidth:links.getBoundingClientRect().width,
     opacity:Number(ls.opacity),margin:parseFloat(ls.marginLeft)||0};
   headerAnimation?.cancel();linkAnimation?.cancel();links.classList.remove('kit-shell-tween');
   return result;
 }
 function shell(before,route){
   setLinkAvailability(route);
   if(!before||!canAnimate()||compact.matches)return;
   const header=document.querySelector('.topbar'),links=document.getElementById('top-external-links'),ls=getComputedStyle(links);
   const width=header.getBoundingClientRect().width,linkWidth=links.getBoundingClientRect().width;
   const targetOpacity=Number(ls.opacity),margin=parseFloat(ls.marginLeft)||0,options={duration:320,easing:ease};
   if(Math.abs(width-before.width)>1)headerAnimation=play(header,[{maxWidth:before.width+'px'},{maxWidth:width+'px'}],options);
   if(Math.abs(linkWidth-before.linkWidth)>1||Math.abs(targetOpacity-before.opacity)>.01){
     links.classList.add('kit-shell-tween');
     const a=linkAnimation=play(links,[
       {maxWidth:before.linkWidth+'px',marginLeft:before.margin+'px',opacity:before.opacity,visibility:'visible'},
       {maxWidth:linkWidth+'px',marginLeft:margin+'px',opacity:targetOpacity,visibility:'visible'}
     ],options);
     const clean=()=>{if(linkAnimation===a)links.classList.remove('kit-shell-tween')};
     a?.finished.then(clean,clean);
   }
   if(before.route==='home'&&route!=='home'){
     play(document.getElementById('sidebar'),[{opacity:.15,translate:'-10px 0'},{opacity:1,translate:'0 0'}],{duration:260,easing:ease});
   }
 }
 function page(root){
   if(!root)return;
   const cards=root.querySelectorAll('.landing-card');
   if(cards.length){
     reveal(root.querySelector('.landing-intro'),{y:8,duration:260});
     cards.forEach((c,i)=>{reveal(c,{y:9,delay:35+i*45,duration:290});tilt(c)});
   }else{
     reveal(root.querySelector('.page-header,.fd-heading'),{y:8,duration:240});
     // Animate only the first visible content block; long catalogs and variants never stagger.
     const header=root.querySelector('.page-header,.fd-heading');
     if(header?.nextElementSibling)reveal(header.nextElementSibling,{y:5,delay:35,duration:220});
   }
 }
 function snapshotPreview(host){
   if(!canAnimate())return null;
   const preview=host?.querySelector('.fg-preview'),el=preview?.firstElementChild;
   if(!el||el.matches(':disabled')||el.querySelector(':disabled'))return null;
   const rect=el.getBoundingClientRect(),style=getComputedStyle(el),dot=el.querySelector('.fg-toggle-dot');
   return {variant:preview.dataset.sourceVariant,theme:preview.dataset.sourceTheme,tag:el.tagName,cls:el.className,rect,bg:style.backgroundColor,border:style.borderColor,dot:dot?.getBoundingClientRect()};
 }
 function morphPreview(before,host){
   if(!before||!canAnimate())return;
   const preview=host?.querySelector('.fg-preview'),el=preview?.firstElementChild;
   if(!el||el.matches(':disabled')||el.querySelector(':disabled')||(before.variant===preview.dataset.sourceVariant&&before.theme===preview.dataset.sourceTheme))return;
   const rect=el.getBoundingClientRect();
   if(!rect.width||!rect.height||!before.rect.width||!before.rect.height)return;
   if(before.tag!==el.tagName||before.cls!==el.className){reveal(el,{y:5,duration:180});return}
   const dot=el.querySelector('.fg-toggle-dot');
   if(dot&&before.dot){
      const r=dot.getBoundingClientRect(),x=before.dot.left-r.left,y=before.dot.top-r.top;
      if(Math.abs(x)+Math.abs(y)>1)play(dot,[{translate:x+'px '+y+'px'},{translate:'0 0'}],{duration:200,easing:spring});
      const track=el.querySelector('.fg-control-mark');if(track)play(track,[{opacity:.85},{opacity:1}],{duration:170});
      return;
   }
   // Use scale only where size actually changed. Avoid animating final colors and disabled states.
   const sx=Math.max(.72,Math.min(1.3,before.rect.width/rect.width)),sy=Math.max(.72,Math.min(1.3,before.rect.height/rect.height));
   if(Math.abs(sx-1)+Math.abs(sy-1)>.07)play(el,[{scale:sx+' '+sy},{scale:'1 1'}],{duration:200,easing:spring});
   else if(!el.matches('input,textarea,select')&&!el.querySelector('input,textarea,select'))play(el,[{opacity:.86},{opacity:1}],{duration:140});
 }
 function inspector(el,id){
   if(lastInspector.get(el)===id)return;lastInspector.set(el,id);
   if(!id)return;
   reveal(el.querySelector('.fd-icon-side-top'),{y:4,duration:170});
   const glyph=el.querySelector('.fd-icon-preview img');
   play(glyph,[{opacity:.65,scale:'.86'},{opacity:1,scale:'1'}],{duration:230,easing:spring});
 }
 function menu(el){if(matchMedia('(max-width: 768px)').matches)reveal(el,{y:-7,duration:210})}
 function dialog(el){play(el,[{opacity:.5,translate:'0 8px',scale:'.97'},{opacity:1,translate:'0 0',scale:'1'}],{duration:200})}
 function theme(toggle){play(toggle?.querySelector('.theme-icon'),[{scale:'.75',rotate:'-24deg'},{scale:'1',rotate:'0deg'}],{duration:240,easing:spring})}
 document.addEventListener('toggle',e=>{
   const d=e.target;if(d.tagName==='DETAILS'&&d.open&&d.matches('.nav-group,.fg-details,.fg-extra,.docs-extra')){
     const content=d.querySelector('summary')?.nextElementSibling;if(content)reveal(content,{y:-4,duration:170});
   }
 },true);
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-live="multi-open"]');
   if(!b||b.getAttribute('aria-expanded')!=='true')return;
   const list=document.getElementById(b.getAttribute('aria-controls'));if(list)reveal(list,{y:-5,duration:180});
 });
 window.KITMotion={page,captureShell,shell,snapshotPreview,morphPreview,inspector,menu,dialog,theme};
})();
