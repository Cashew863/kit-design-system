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
 // Only the artwork tilts. The link, text and hit area remain still.
 function center(surface){
   surface.style.removeProperty('--aim-x');
   surface.style.removeProperty('--aim-y');
 }
 reduced.addEventListener('change',()=>{
   if(!reduced.matches)return;
   for(const a of active)a.cancel();
   document.querySelectorAll('.landing-visual,.whale-art').forEach(center);
 });
 function tilt(target,surface){
   let pending=0,x,y;
   const paint=()=>{
     pending=0;
     if(!target.isConnected||reduced.matches||!fine.matches)return;
     const rect=target.getBoundingClientRect();
     const unit=v=>Math.max(-1,Math.min(1,2*v-1)).toFixed(3);
     surface.style.setProperty('--aim-x',unit((x-rect.left)/rect.width));
     surface.style.setProperty('--aim-y',unit((y-rect.top)/rect.height));
   };
   target.addEventListener('pointermove',event=>{
     if(event.pointerType!=='mouse'||!fine.matches||reduced.matches)return;
     x=event.clientX;y=event.clientY;
     if(!pending)pending=requestAnimationFrame(paint);
   });
   const leave=()=>{cancelAnimationFrame(pending);pending=0;center(surface)};
   target.addEventListener('pointerleave',leave);
   target.addEventListener('pointercancel',leave);
 }
 const swimming=new WeakMap();
 function beat(el,frames,options){
   swimming.get(el)?.cancel();
   swimming.set(el,play(el,frames,options));
 }
 function swim(stage,arrival=false){
   if(!stage||!canAnimate())return;
   // A wave travels from the face to the back of the stack. Each layer
   // keeps its resting offset and the pointer's transform during the arc.
   stage.querySelectorAll('.whale-sheet').forEach((layer,i)=>{
     const depth=4-i;
     const frames=arrival?[
       {translate:(96-depth*23)+'px 32px',rotate:'-12deg',opacity:.12},
       {translate:'-7px -5px',rotate:'2deg',opacity:1,offset:.68},
       {translate:'0 0',rotate:'0deg',opacity:1}
     ]:[
       {translate:'0 0',rotate:'0deg'},
       {translate:'-12px 14px',rotate:'-7deg',offset:.31},
       {translate:'4px -11px',rotate:'4deg',offset:.68},
       {translate:'0 0',rotate:'0deg'}
     ];
     beat(layer,frames,{duration:arrival?650:520,delay:depth*32,fill:'backwards',easing:'cubic-bezier(.26,.66,.26,1)'});
   });
   beat(stage.querySelector('.currents'),[
     {translate:'0 0'},{translate:'-15px 8px',scale:'1.05 .88'},{translate:'0 0',scale:'1'}
   ],{duration:730});
   if(!arrival)beat(stage.querySelector('.whale-eye'),[
     {scale:'1 1'},{scale:'1 .12'},{scale:'1 1'}
   ],{delay:100,duration:185,easing:'ease-in-out'});
 }
 function brand(){
   const logo=document.querySelector('.brand');
   const greet=()=>{
     if(!canAnimate())return;
     beat(logo.querySelector('.brand-whale'),[
       {translate:'0 0',rotate:'0deg'},{translate:'0 4px',rotate:'-9deg',offset:.3},
       {translate:'0 -3px',rotate:'6deg',offset:.67},{translate:'0 0',rotate:'0deg'}
     ],{duration:480,easing:'ease-in-out'});
   };
   logo.addEventListener('pointerenter',e=>{if(fine.matches&&e.pointerType==='mouse')greet()});
   logo.addEventListener('focus',()=>{if(logo.matches(':focus-visible'))greet()});
   logo.addEventListener('click',()=>{
     if(location.hash==='#home')swim(document.querySelector('.palette'),true);
   });
 }
 brand();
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
     reveal(root.querySelector('.landing-copy'),{y:8,duration:260});
     const stage=root.querySelector('.palette');
     tilt(stage.querySelector('.palette-next'),stage.querySelector('.whale-art'));
     swim(stage,true);
     cards.forEach((card,i)=>{
       reveal(card,{y:9,delay:35+i*45,duration:290});
       tilt(card,card.querySelector('.landing-visual'));
     });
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
 window.KITMotion={page,swim,captureShell,shell,snapshotPreview,morphPreview,inspector,menu,dialog,theme};
})();
