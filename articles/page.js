// The script of the list of articles and of an article, one file for all of them. It loads in the head, before
// the body is read, so that the text of the first screen can wait unseen from the first paint on: the mark
// below stands on the root, which is there already, and base.css hides main under it. With no script, or
// with reduced motion, no mark stands and the page is plain text.
const still=matchMedia('(prefers-reduced-motion:reduce)');
if(!still.matches)document.documentElement.classList.add('wait');
const show=()=>document.documentElement.classList.remove('wait');

// The rest runs once, as soon as the page is read and before the counter of visits loads, so a slow counter
// holds no text unseen.
document.addEventListener('readystatechange',()=>{
try{
// The theme. The page follows the system until the first press of the sign, as the first page does.
{
  const root=document.documentElement,sign=document.querySelector('.sign'),
        bar=document.querySelector('[name=theme-color]'),
        system=matchMedia('(prefers-color-scheme:dark)'),still=matchMedia('(prefers-reduced-motion:reduce)');
  let turns=0,busy=false;
  const dark=()=>root.dataset.theme?root.dataset.theme==='dark':system.matches;
  const mark=()=>{
    sign.setAttribute('aria-pressed',dark());
    bar.content=getComputedStyle(root).backgroundColor;
  };
  const flip=()=>{
    turns+=dark()?-1:1;
    root.dataset.theme=dark()?'light':'dark';
    root.style.setProperty('--full-turn',turns*360+'deg');
    mark();
  };
  mark();system.addEventListener('change',mark);
  sign.addEventListener('click',()=>{
    if(busy)return;
    if(!document.startViewTransition||still.matches)return flip();
    const r=sign.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,s=root.style;
    s.setProperty('--x',x+'px');s.setProperty('--y',y+'px');s.setProperty('--r0',r.width/2+'px');
    s.setProperty('--r',Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+'px');
    root.classList.toggle('closing',dark());
    busy=true;
    document.startViewTransition(flip).finished.finally(()=>{busy=false;});
  });
  // the key G draws the modules
  addEventListener('keydown',e=>{
    if(e.code==='KeyG'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)root.classList.toggle('show-grid');
  });
}
}finally{try{
// The page appears as the first page does: the text of the first screen gathers from scattered letters
// and then is plain text again. A reader of the screen and a search robot keep each text once, whole.
// The lines are measured in the font of the page, so the text waits for it unseen, half a second at the
// most; a font that is later than that finds plain text and no motion.
if(!still.matches){
  const TIMES=[.25,.5,1],DELAYS=[0,.125,.25],FAINT=[.125,.25],SLOWEST=1250;
  const main=document.querySelector('main'),reach=2*parseFloat(getComputedStyle(document.documentElement).fontSize);
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const make=(cls,text)=>{const el=document.createElement('span');el.className=cls;el.textContent=text;return el;};
  const gather=()=>{
    const seen=[],parts=[],box=document.createRange(),walk=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
    while(walk.nextNode()){
      const text=walk.currentNode;
      if(!text.data.trim()||text.parentElement.closest('svg'))continue;
      box.selectNodeContents(text);
      const r=box.getBoundingClientRect();
      if(!(r.bottom>0&&r.top<innerHeight))continue;
      // the words that open a line: letters in boxes are a little wider than the text, so the lines are kept
      const opens=new Set();
      let top=null;
      for(const word of text.data.matchAll(/\S+/g)){
        box.setStart(text,word.index);box.setEnd(text,word.index+1);
        const at=box.getBoundingClientRect().top;
        // a new line stands a whole line lower, a unit at least, so 4 px lets a smaller difference pass
        if(top!==null&&at-top>4)opens.add(word.index);
        top=at;
      }
      seen.push([text,opens]);
    }
    for(const [text,opens] of seen){
      const whole=make('scat',''),see=make('see','');
      see.setAttribute('aria-hidden','true');
      let place=0;
      for(const part of text.data.split(/(\s+)/)){
        const next=place+part.length;
        if(!part.trim()){if(part)see.append(opens.has(next)?document.createElement('br'):' ');place=next;continue;}
        place=next;
        const word=see.appendChild(make('w',''));
        for(const c of part){
          const m=word.appendChild(make('m','')),s=m.style;
          m.dataset.c=c;
          s.setProperty('--t',pick(TIMES)+'s');s.setProperty('--d',pick(DELAYS)+'s');s.setProperty('--o',pick(FAINT));
          s.setProperty('--x',((Math.random()*2-1)*reach).toFixed(1));s.setProperty('--y',((Math.random()*2-1)*reach).toFixed(1));
        }
      }
      whole.append(make('hear',text.data),see);
      text.replaceWith(whole);
      parts.push([whole,text]);
    }
    const plain=()=>{for(const [whole,text] of parts.splice(0))whole.replaceWith(text);};
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.body.classList.add('live');
      for(const [whole] of parts)whole.classList.remove('scat');
      setTimeout(plain,SLOWEST);
    }));
    setTimeout(plain,3000);   // a page that is not drawn, as in a tab behind, is plain text all the same
  };
  Promise.race([document.fonts.load('1rem "Noto Sans"').then(fonts=>fonts.length>0,()=>false),
                new Promise(done=>setTimeout(done,500,false))])
    .then(ready=>{if(ready)gather();}).finally(show);
}
}catch(fault){show();throw fault;}}   // a fault in either part leaves no text unseen
},{once:true});
