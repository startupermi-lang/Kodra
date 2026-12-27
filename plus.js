const link=h=>`${location.origin}/#${h}`;
const share=async h=>{if(navigator.share)await navigator.share({url:link(h)}).catch(()=>{});else{await navigator.clipboard.writeText(link(h));toast('Link copied')}};
const face=p=>p.avatar_url?`<img src="${esc(p.avatar_url)}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover">`:'';
const basePost=submit.post;
submit.post=async v=>{if(v.file.type.startsWith('video')){const el=document.createElement('video');el.src=URL.createObjectURL(v.file);await new Promise((ok,no)=>{el.onloadedmetadata=ok;el.onerror=no});if(el.duration>60&&isFinite(el.duration))throw Error('Videos must be 1 minute or shorter.')}await basePost(v)};
const tags=t=>esc(t).replace(/(^|\s)([#@])([\p{L}\p{N}_]+)/gu,(m,s,k,w)=>`${s}<a href="#${k==='#'?'search':'u'}-${w}">${k}${w}</a>`);
const av=u=>`<span class="ring" translate="no">${u.avatar_url?`<img src="${esc(u.avatar_url)}" alt="">`:`<i>${esc(u.full_name?.[0]||'K')}</i>`}</span>`;
const card=i=>{const liked=i.post_likes.some(l=>l.user_id===me?.id),a=i.author;return `<article class="ig"><header><a href="#u-${esc(a.username)}">${av(a)}</a><a href="#u-${esc(a.username)}" translate="no"><b>${esc(a.username)}</b></a>${i.author_id!==me?.id?`<button class="fl" data-uid="${i.author_id}">Follow</button>`:''}${i.author_id===me?.id?`<details><summary>•••</summary>${form('edit',`<input type="hidden" name="id" value="${i.id}">`+input('caption','Caption','text',`value="${esc(i.caption)}"`),'Save')}<button data-a="del" data-id="${i.id}">Delete</button></details>`:''}</header>
${!i.media_url?'':i.type==='photo'?`<img class="media" src="${esc(i.media_url)}" alt="" loading="lazy">`:`<video class="media" src="${esc(i.media_url)}" controls playsinline preload="metadata"></video>`}
<div class="act"><button data-a="like" data-id="${i.id}" data-on="${liked?1:''}" class="${liked?'liked':''}" aria-label="Like">${liked?'♥':'♡'} ${i.post_likes.length}</button><label for="c${i.id}">💬 ${i.post_comments.length}</label><button data-x="share" data-id="u-${esc(a.username)}" aria-label="Share">➤</button></div>
<p>${tags(i.caption)}</p>${i.post_comments.slice(-3).map(c=>`<p><b translate="no">${esc(c.who?.username)}</b> ${tags(c.body)}</p>`).join('')}${me?form('comment',`<input type="hidden" name="post_id" value="${i.id}">`+input('body','Add a comment…','text',`required id="c${i.id}"`),'Post'):''}</article>`};
const posts=()=>db.from('posts').select('*,author:profiles!author_id(username,full_name,avatar_url),post_likes(user_id),post_comments(body,who:profiles(username))').order('created_at',{ascending:false}).limit(30);
pages.feed=pages.home=async()=>{const [ppl,all]=await Promise.all([db.from('profiles').select('username,full_name,avatar_url').limit(15),posts()]);
 return `<div class="col"><div class="stories"><a href="#${me?'create':'signup'}"><span class="ring"><i>＋</i></span>${me?'Create':'Join'}</a>${ok(ppl).map(p=>`<a href="#u-${esc(p.username)}">${av(p)}<span translate="no">${esc(p.username)}</span></a>`).join('')}</div>${list(ok(all),card,'No posts yet.')}</div>`};
pages.people=async()=>`<h2>Developers</h2>${list(ok(await db.from('profiles').select('*').limit(60)),p=>`<a class="card" href="#u-${esc(p.username)}">${face(p)}<h3 translate="no">${esc(p.full_name)}</h3>@${esc(p.username)}</a>`,'No members yet.')}`;
const profile=async name=>{const p=ok(await db.from('profiles').select('*').eq('username',name).single()),own=p.id===me?.id;
 const [fans,ing,mine,ppl]=await Promise.all([db.from('follows').select('*',{count:'exact',head:true}).eq('following_id',p.id),db.from('follows').select('*',{count:'exact',head:true}).eq('follower_id',p.id),posts().eq('author_id',p.id),db.from('profiles').select('id,username,full_name,avatar_url').neq('id',p.id).limit(8)]);
 const all=ok(mine),thumb=i=>i.type==='photo'?`<img src="${esc(i.media_url)}" alt="">`:`<video src="${esc(i.media_url)}#t=0.1" muted preload="metadata" controls></video>`;
 const grid=a=>a.length?`<div class="gal">${a.map(thumb).join('')}</div>`:'<p class="mut">Nothing here yet.</p>';
 return `<div class="col pro"><div class="ph"><b translate="no">${esc(p.full_name)}</b>${own?'<a href="#create" aria-label="New post">＋</a><a href="#settings" aria-label="Settings">☰</a>':''}</div>
 <div class="top">${av(p)}<div><b translate="no">@${esc(p.username)}</b><div class="stats"><span><b>${all.length}</b>posts</span><span><b>${fans.count||0}</b>followers</span><span><b>${ing.count||0}</b>following</span></div></div></div>
 <p style="white-space:pre-wrap">${tags([p.bio,p.story].filter(Boolean).join('\n'))}</p>
 <div class="acts">${own?'<a class="btn soft" href="#edit">Edit profile</a>':`<button class="fl" data-uid="${p.id}">Follow</button><a class="btn soft" href="#chat-${p.id}">Message</a>`}<button class="soft" data-x="share" data-id="u-${esc(p.username)}">Share profile</button></div>
 <h3>Discover people</h3><div class="disc">${ok(ppl).filter(u=>u.id!==me?.id).map(u=>`<div class="card"><a href="#u-${esc(u.username)}">${av(u)}<b translate="no">${esc(u.username)}</b></a><button class="fl" data-uid="${u.id}">Follow</button></div>`).join('')}</div>
 <div class="tabs"><button data-tab="grid" class="on" aria-label="Posts">▦</button><button data-tab="reels" aria-label="Reels">▶</button><button data-tab="list" aria-label="Feed">☰</button></div>
 <div data-pane="grid">${grid(all.filter(i=>i.media_url))}</div><div data-pane="reels" hidden>${grid(all.filter(i=>i.type==='short'))}</div><div data-pane="list" hidden>${list(all,card,'No posts yet.')}</div></div>`};
const eventCard=s=>`<a class="card ev" href="#s-${s.id}"><div class="ban"><span><b>${new Date(s.starts_at).getDate()}</b>${new Date(s.starts_at).toLocaleString('en',{month:'short'})}</span><em>${+s.price_etb?s.price_etb+' ETB':'Free'}</em></div><h3>${esc(s.title)}</h3><p>${av(s.host)} <span translate="no">${esc(s.host.full_name)}</span></p><small>🕒 ${when(s.starts_at)} · ${s.capacity} seats</small></a>`;
const events=kind=>async()=>{const m=kind==='mentorship';return `<div class="intro"><h2>${m?'Learn from builders':'Science exhibitions'}</h2><p>${m?'Book a live session with an Ethiopian developer.':'See new creations live, and show yours.'}</p></div>${list(ok(await db.from('mentorship_sessions').select('*,host:profiles!mentor_id(full_name,avatar_url)').eq('kind',kind).eq('status','scheduled').gt('ends_at',new Date().toISOString()).order('starts_at')),eventCard,'Nothing scheduled yet. Be the first host.')}<br>${me?`<details class="card"><summary>＋ Host your own</summary>${form('host',`<input type="hidden" name="kind" value="${kind}">`+input('title','Title')+input('starts','Starts','datetime-local')+input('capacity','Seats','number','required min="1"')+input('price','Price in ETB','number',m?'required min="1"':'required min="0"')+input('url','Meeting link (https://)','url','required pattern="https://.*"'),'Publish event')}</details>`:'<a href="#login">Log in to host</a>'}`};
pages.mentorship=events('mentorship');pages.exhibitions=events('exhibition');
const eventPage=async id=>{const s=ok(await db.from('mentorship_sessions').select('*,host:profiles!mentor_id(username)').eq('id',id).single());const l=me?ok(await db.from('session_links').select('url').eq('session_id',id))[0]:null;
 return `<div class="card narrow"><h2>${esc(s.title)}</h2><p><a href="#u-${esc(s.host.username)}">@${esc(s.host.username)}</a><br>${when(s.starts_at)}<br>${+s.price_etb?s.price_etb+' ETB':'Free'}</p>${l?`<a class="btn sun" href="${esc(l.url)}" target="_blank" rel="noopener">Join live</a>`:`<button class="sun" data-x="join" data-id="${id}" data-on="${+s.price_etb?1:''}">${+s.price_etb?'Pay and book':'Join free'}</button>`} <button data-x="share" data-id="s-${id}">Share link</button></div>`};
const chat=async other=>{if(need())return '';const m=ok(await db.from('messages').select('*,from:profiles!sender_id(id,username),to:profiles!recipient_id(id,username)').order('created_at'));
 if(!other){const c=new Map(m.map(x=>{const p=x.sender_id===me.id?x.to:x.from;return[p.id,p]}));return `<h2>Messages</h2>${list([...c.values()],p=>`<a class="card" href="#chat-${p.id}">@${esc(p.username)}</a>`,'Open a profile to start a chat.')}`}
 return `<h2>Chat</h2><div class="card">${m.filter(x=>[x.sender_id,x.recipient_id].includes(other)).map(x=>`<p><b>@${esc(x.from.username)}</b> ${esc(x.body)}</p>`).join('')}${form('msg',`<input type="hidden" name="recipient_id" value="${other}">`+input('body','Message'),'Send')}<button data-x="refresh">Check for new messages</button></div>`};
render=async function(){const k=location.hash.slice(1),[t,...r]=k.split('-'),id=r.join('-');
 $('#account').innerHTML=me?'<a href="#me">Profile</a> <a href="#dashboard">Dashboard</a> <button data-a="out">Log out</button>':'<a class="btn" href="#login">Log in</a>';
 try{if(k==='me'){if(need())return;location.hash='u-'+ok(await db.from('profiles').select('username').eq('id',me.id).single()).username;return}
 const h=t==='u'?await profile(id):t==='s'?await pages.event(id):t==='chat'?await chat(id):t==='search'?await pages.search(id):await (pages[k]||pages.home)();if(location.hash.slice(1)===k&&h!==undefined){if(!cached||seenPages[k]!==h)app.innerHTML=h;seenPages[k]=h;cached=false}}catch(e){console.error(e);app.innerHTML='<p>This page could not load. Please refresh.</p>'}};
Object.assign(submit,{
 comment:async v=>{ok(await db.from('post_comments').insert({...v,user_id:me.id}));render()},
 msg:async v=>{ok(await db.from('messages').insert({...v,sender_id:me.id}));render()},
 me:async v=>{const d={username:v.username,bio:v.bio,story:v.story};if(v.photo.size)d.avatar_url=db.storage.from('media').getPublicUrl(await upload('media',v.photo)).data.publicUrl;ok(await db.from('profiles').update(d).eq('id',me.id));toast('Saved');location.hash='u-'+v.username;render()},
 host:async v=>{const start=new Date(v.starts);const s=ok(await db.from('mentorship_sessions').insert({mentor_id:me.id,kind:v.kind,title:v.title,starts_at:start,ends_at:new Date(+start+36e5),capacity:v.capacity,price_etb:v.price}).select().single());ok(await db.from('session_links').insert({session_id:s.id,url:v.url}));location.hash='s-'+s.id}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-x]');if(!b)return;const{x,id,on}=b.dataset;try{
 if(x==='share')return share(id);if(x==='refresh')return render();if(need())return;
 if(x==='follow')ok(on?await db.from('follows').delete().match({follower_id:me.id,following_id:id}):await db.from('follows').insert({follower_id:me.id,following_id:id}));
 if(x==='join'){if(on){location.href=(await call('/pay/init',{session_id:id})).checkout_url;return}ok(await db.rpc('join_free',{sid:id}))}
 render()}catch(err){toast(err.message)}});
for(const k of ['login','signup']){const base=pages[k];pages[k]=()=>base().replace('<form','<button type="button" class="sun" data-g style="width:100%;margin-bottom:14px">Continue with Google</button><form')}
document.addEventListener('click',async e=>{if(!e.target.closest('[data-g]'))return;const{error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(error)toast(error.message)});
document.head.insertAdjacentHTML('beforeend',`<style>
#burger{display:none}
#account button{background:none;box-shadow:none;border:1px solid var(--line);padding:6px 14px;font-size:.85rem}
main{padding-top:20px}
@media(max-width:800px){
nav{flex-wrap:wrap;padding:8px 14px;gap:0;border-radius:18px}
#burger{display:block;background:none;box-shadow:none;font-size:1.4rem;padding:4px 8px}
nav>a,nav>select,#account{display:none}
nav.open>a,nav.open>select,nav.open #account{display:block;width:100%;padding:10px 4px}
nav.open #account a{display:block;padding:10px 0;margin:0}}
</style>`);
$('nav b').insertAdjacentHTML('afterend','<button id="burger" aria-label="Menu" aria-expanded="false">☰</button>');
const menu=o=>{$('nav').classList.toggle('open',o);$('#burger').setAttribute('aria-expanded',o)};
$('#burger').onclick=()=>menu(!$('nav').classList.contains('open'));
addEventListener('hashchange',()=>menu(false));
document.head.insertAdjacentHTML('beforeend',`<style>
.pro{max-width:600px;margin:auto}
.cover{height:170px;border-radius:24px;background:radial-gradient(ellipse at 50% 140%,#fff,#7a6bff 22%,#2a1bff 45%,#0c0f45 78%);background-size:140% 140%;animation:glow 8s ease-in-out infinite alternate}
.ava,.mini{display:grid;place-items:center;border-radius:50%;background:#4b3bff;overflow:hidden;border:4px solid #07082a}
.ava{width:140px;height:140px;margin:-80px 0 10px 16px;position:relative;font:3rem Michroma}
.ava img,.mini img{width:100%;height:100%;object-fit:cover;border-radius:0}
.count{color:var(--mut)}.count b{color:#fff}
.fans{display:flex;padding-left:10px}.mini{width:40px;height:40px;margin-left:-10px;border-width:2px;color:#fff}
.acts{display:flex;gap:10px;margin:16px 0}.acts>*{flex:1;border-radius:12px;text-align:center}
.soft,a.btn.soft{background:rgba(255,255,255,.12);box-shadow:none;color:#fff}
.tabs{display:flex;gap:6px;border-block:1px solid var(--line);padding:8px 0;margin-bottom:14px}
.tabs button{background:none;box-shadow:none;color:var(--mut);padding:8px 16px}.tabs button.on{background:rgba(122,107,255,.25);color:#fff}
.gal{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}.gal>*{aspect-ratio:1;width:100%;height:100%;object-fit:cover;border-radius:4px}
.go main>*,.go main .card{animation:rise .5s cubic-bezier(.16,1,.3,1) both}
[data-pane]:not([hidden]){animation:rise .35s both}
button,.btn,a.card{transition:transform .2s,filter .2s}button:active,.btn:active,a.card:active{transform:scale(.94)}
a.card:hover{transform:translateY(-4px)}.pop{animation:pop .4s}
#bar{display:none}
@media(max-width:800px){#bar{display:flex;position:fixed;bottom:0;left:0;right:0;z-index:2;justify-content:space-around;padding:8px 0 calc(8px + env(safe-area-inset-bottom));background:rgba(7,8,36,.92);backdrop-filter:blur(16px);border-top:1px solid var(--line)}#bar a{color:#fff;font-size:.7rem;text-align:center}#bar b{display:block;font-size:1.25rem}main{padding-bottom:90px}#toast{bottom:80px}}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}@keyframes pop{50%{transform:scale(1.3)}}@keyframes glow{to{background-position:100% 100%}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="bar">${[['home','⌂','Home'],['feed','◎','Community'],['exhibitions','✦','Events'],['chat','✉','Chat'],['me','☺','Profile']].map(([h,i,t])=>`<a href="#${h}"><b translate="no">${i}</b>${t}</a>`).join('')}</div>`);
const enter=()=>{document.body.classList.add('go');setTimeout(()=>document.body.classList.remove('go'),1200)};addEventListener('hashchange',enter);enter();
document.addEventListener('click',e=>{e.target.closest('[data-a="like"]')?.classList.add('pop');const t=e.target.closest('[data-tab]')?.dataset.tab;if(!t)return;
 document.querySelectorAll('[data-pane]').forEach(d=>d.hidden=d.dataset.pane!==t);document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t))});
pages.search=async q=>{q=decodeURIComponent(q||'');const s=q.replace(/[^\p{L}\p{N}_ ]/gu,'');let people=[],found=[];
 if(s){people=ok(await db.from('profiles').select('*').or(`username.ilike.%${s}%,full_name.ilike.%${s}%`).limit(20));found=ok(await posts().ilike('caption',`%${s}%`))}
 return `<div class="col"><h2>Search</h2>${form('find',input('q','People, #tags or videos','search',`required value="${esc(q)}"`),'Search')}${people.map(p=>`<a class="row card" href="#u-${esc(p.username)}">${av(p)}<b translate="no">${esc(p.username)}</b></a>`).join('')}${s?list(found,card,'No matching posts.'):''}</div>`};
pages.create=()=>need()?'':`<div class="col"><h2>New post</h2>${form('post',`<label class="drop"><b>⬆</b>Tap to choose a photo or a video (1 min)<input name="file" type="file" accept="image/*,video/*" required hidden></label><div id="prev"></div><select name="look" aria-label="Photo filter"><option value="">Original</option><option value="brightness(1.15) saturate(1.3)">Bright</option><option value="grayscale(1)">Black and white</option><option value="sepia(.5)">Warm</option></select> <button type="button" data-add="#">#</button> <button type="button" data-add="@">@</button>`+input('caption','Caption with #tags and @mentions','text',''),'Share')}</div>`;
pages.reels=async()=>{const v=ok(await posts().eq('type','short'));return v.length?`<div class="reels">${v.map(i=>`<section><video src="${esc(i.media_url)}" loop muted playsinline></video><div class="side"><button data-x="rlike" data-id="${i.id}">♡<small>${i.post_likes.length}</small></button><button data-x="share" data-id="reels">➤</button></div><div class="info">${av(i.author)} <a href="#u-${esc(i.author.username)}" translate="no">${esc(i.author.username)}</a><p>${tags(i.caption)}</p></div></section>`).join('')}</div>`:'<p class="mut">No reels yet. Upload the first video.</p>'};
const post0=submit.post;submit.post=async v=>{if(v.look&&v.file.type.startsWith('image')){const b=await createImageBitmap(v.file),c=document.createElement('canvas'),k=Math.min(1,1600/b.width);c.width=b.width*k;c.height=b.height*k;const g=c.getContext('2d');g.filter=v.look;g.drawImage(b,0,0,c.width,c.height);v.file=new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.9))],'p.jpg',{type:'image/jpeg'})}await post0(v);location.hash='home'};
submit.edit=async v=>{ok(await db.from('posts').update({caption:v.caption}).eq('id',v.id));render()};
submit.find=async v=>{location.hash='search-'+encodeURIComponent(v.q.replace('#',''))};
document.addEventListener('change',e=>{const p=$('#prev');if(!p)return;if(e.target.name==='file'){const f=e.target.files[0];p.innerHTML=f?`<${f.type.startsWith('video')?'video controls':'img'} src="${URL.createObjectURL(f)}">`:''}if(p.firstChild)p.firstChild.style.filter=$('[name=look]').value});
document.addEventListener('click',async e=>{const add=e.target.dataset.add;if(add){const c=$('[name=caption]');c.value+=(c.value?' ':'')+add;c.focus()}
 if(e.target.matches('.reels video'))e.target.muted=!e.target.muted;
 const b=e.target.closest('[data-x="rlike"]');if(b&&!need()){const{error}=await db.from('post_likes').insert({post_id:b.dataset.id,user_id:me.id});if(!error){b.firstChild.textContent='♥';const n=b.querySelector('small');n.textContent=+n.textContent+1;b.classList.add('pop')}}});
const seen=new IntersectionObserver(a=>a.forEach(x=>x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()),{threshold:.7});
new MutationObserver(()=>document.querySelectorAll('.reels video').forEach(v=>seen.observe(v))).observe(app,{childList:true});
$('nav b').insertAdjacentHTML('afterend','<a id="find" href="#search" aria-label="Search">🔍 <span>Search Kodra</span></a>');
$('#account').insertAdjacentHTML('beforebegin','<a href="#reels">Reels</a><a href="#create">⬆ Upload</a>');
$('#bar').innerHTML=[['home','⌂','Home'],['reels','▶','Reels'],['create','⊕','Upload'],['exhibitions','✦','Events'],['me','☺','Profile']].map(([h,i,t])=>`<a href="#${h}"><b translate="no">${i}</b>${t}</a>`).join('');
document.head.insertAdjacentHTML('beforeend',`<style>
#find{margin-right:auto;background:rgba(255,255,255,.08);border-radius:99px;padding:6px 14px}nav b{margin-right:8px}
.col{max-width:540px;margin:auto}.row{display:flex;gap:12px;align-items:center;margin:8px 0}
.stories{display:flex;gap:14px;overflow-x:auto;padding-bottom:14px}.stories a{display:grid;justify-items:center;font-size:.72rem;color:var(--ink);max-width:70px;overflow:hidden}
.ring{display:inline-grid;width:42px;height:42px;padding:2px;border-radius:50%;background:linear-gradient(45deg,#4b3bff,#c46bff,#fff);vertical-align:middle;flex:none}.ring>*{width:100%;height:100%!important;border-radius:50%;object-fit:cover;background:#12143a;display:grid;place-items:center;font-style:normal}.stories .ring{width:62px;height:62px}
.ig{margin:0 -20px 22px;border-bottom:1px solid var(--line);padding-bottom:14px}.ig>*:not(.media){padding-inline:14px}.ig header{display:flex;gap:10px;align-items:center;padding-block:10px}.ig details{margin:0 0 0 auto}
.ig .media{width:100%;border-radius:0;max-height:560px;object-fit:cover;background:#000;display:block}.ig p{margin:4px 0}
.act{display:flex;gap:20px;align-items:center;padding-block:6px}.act button{background:none;box-shadow:none;padding:4px 0;font-size:1.3rem}.act .liked{color:#ff4d6d}
.ig form{display:flex;gap:8px}.ig form input{margin:0}
.drop{display:grid;place-items:center;gap:8px;padding:44px 16px;border:2px dashed var(--pri);border-radius:24px;cursor:pointer;margin-bottom:12px;text-align:center}.drop b{font-size:2.6rem;animation:up 1.6s ease-in-out infinite}@keyframes up{50%{transform:translateY(-10px)}}
#prev{margin-bottom:10px}
.intro{padding:26px 20px;border-radius:24px;margin-bottom:18px;background:linear-gradient(120deg,#2a1bff,#8b5cf6,#0c0f45);background-size:200% 200%;animation:glow 6s infinite alternate}
.ev{color:var(--ink);padding:0 16px 16px;overflow:hidden}.ev .ban{margin:0 -16px 14px;height:110px;padding:12px;display:flex;justify-content:space-between;align-items:start;background:radial-gradient(circle at 80% 120%,#e9ddff,#4b3bff 40%,#12143a)}.ban span,.ban em{background:#fff;color:#06071e;border-radius:12px;padding:6px 12px;text-align:center;font-style:normal;font-weight:600}.ban b{display:block;font-size:1.4rem}
.reels{height:75vh;overflow-y:auto;scroll-snap-type:y mandatory;max-width:460px;margin:auto;border-radius:20px}.reels section{height:100%;scroll-snap-align:start;position:relative;background:#000}.reels video{height:100%;object-fit:cover;border-radius:0}
.side{position:absolute;right:10px;bottom:90px;display:grid;gap:14px}.side button{background:rgba(0,0,0,.35);box-shadow:none;font-size:1.5rem;padding:10px 14px}.side small{display:block;font-size:.7rem}.info{position:absolute;left:12px;bottom:12px;right:70px;text-shadow:0 1px 4px #000}
#splash{position:fixed;inset:0;z-index:9;display:grid;place-content:center;justify-items:center;gap:22px;background:#04051a;transition:opacity .5s}#splash i{width:110px;height:110px;animation:pop 1.2s infinite;background:center/contain no-repeat}#splash b{width:140px;height:3px;background:linear-gradient(90deg,transparent,#a996ff,transparent);animation:slide 1s infinite}@keyframes slide{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@media(max-width:800px){#find span{display:none}#find{margin-left:auto;margin-right:8px}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="splash" translate="no"><i></i><b></b></div>');
$('#splash i').style.backgroundImage=`url(${$('link[rel=icon]').href})`;
setTimeout(()=>{$('#splash').style.opacity=0;setTimeout(()=>$('#splash').remove(),500)},3200);
const mine=async()=>ok(await db.from('profiles').select('*').eq('id',me.id).single());
const field=(label,html)=>`<label class="fd"><small>${label}</small>${html}</label>`;
pages.edit=async()=>{if(need())return;const p=await mine();return `<div class="col"><h2><a href="#me">←</a> Edit profile</h2>${form('me',`<div class="pick">${av(p)}<label>Edit picture<input type="file" name="photo" accept="image/*" hidden></label></div>`+field('Name',`<input name="full_name" required value="${esc(p.full_name)}">`)+field('Username',`<input name="username" required pattern="[a-z0-9_]{3,30}" value="${esc(p.username)}">`)+field('Bio',`<input name="bio" maxlength="500" value="${esc(p.bio)}">`)+field('Story',`<textarea name="story" rows="4">${esc(p.story)}</textarea>`),'Save')}</div>`};
pages.settings=async()=>{if(need())return;const p=await mine(),row=(h,i,t)=>`<a class="set" href="#${h}"><span>${i} ${t}</span>›</a>`,sw=(k,t)=>`<label class="set"><span>${t}</span><input type="checkbox" data-set="${k}" ${p[k]?'checked':''}></label>`;
 return `<div class="col"><h2><a href="#me">←</a> Settings and privacy</h2>${row('edit','👤','Edit profile')}${row('dashboard','📊','My activity and payments')}${row('chat','✉','Messages')}<h3>Privacy</h3>${sw('is_private','🔒 Only followers see my posts')}${sw('dm_followed_only','💬 Only people I follow can message me')}<h3>Account</h3>${form('pass',input('password','New password (8+ characters)','password','required minlength="8"'),'Change password')}<br>${row('support','❓','Help and support')}<button class="set" data-a="out">Log out</button></div>`};
submit.me=async v=>{const d={full_name:v.full_name,username:v.username,bio:v.bio,story:v.story};if(v.photo.size)d.avatar_url=db.storage.from('media').getPublicUrl(await upload('media',v.photo)).data.publicUrl;ok(await db.from('profiles').update(d).eq('id',me.id));toast('Saved');location.hash='u-'+v.username};
submit.pass=async v=>{ok(await db.auth.updateUser({password:v.password}));toast('Password changed');render()};
const spk=q=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="#fff"/>${q?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>'}</svg>`;
let quiet=true;
const paint=(uid,on)=>document.querySelectorAll(`.fl[data-uid="${uid}"]`).forEach(b=>{b.dataset.on=on?1:'';b.textContent=on?'Following':'Follow'});
const decorate=async()=>{app.querySelectorAll('.ig video,.reels video').forEach(v=>{if(v.dataset.s)return;v.dataset.s=1;v.controls=false;v.loop=v.playsInline=true;v.muted=quiet;const w=document.createElement('div');w.className='vw';v.before(w);w.append(v);w.insertAdjacentHTML('beforeend',`<button class="snd" aria-label="Sound">${spk(quiet)}</button>`);seen.observe(v)});
 if(!me||!app.querySelector('.fl'))return;const {data}=await db.from('follows').select('following_id').eq('follower_id',me.id);data?.forEach(f=>paint(f.following_id,true))};
new MutationObserver(decorate).observe(app,{childList:true});
document.addEventListener('click',async e=>{const t=e.target;
 if(t.closest('.snd')||t.matches('.ig video,.reels video')){quiet=!quiet;app.querySelectorAll('video[data-s]').forEach(v=>v.muted=quiet);app.querySelectorAll('.snd').forEach(b=>b.innerHTML=spk(quiet));return}
 if(t.matches('img.media')){location.hash=t.closest('article').querySelector('a[href^="#u-"]').hash;return}
 const b=t.closest('.fl');if(!b||need())return;const on=!!b.dataset.on,id=b.dataset.uid;b.disabled=true;
 const{error}=on?await db.from('follows').delete().match({follower_id:me.id,following_id:id}):await db.from('follows').insert({follower_id:me.id,following_id:id});b.disabled=false;error?toast(error.message):paint(id,!on)});
document.addEventListener('change',async e=>{const k=e.target.dataset.set;if(k){const{error}=await db.from('profiles').update({[k]:e.target.checked}).eq('id',me.id);toast(error?error.message:'Saved')}if(e.target.name==='photo'&&e.target.files[0]){const i=$('.pick .ring');if(i)i.innerHTML=`<img src="${URL.createObjectURL(e.target.files[0])}" alt="">`}});
document.head.insertAdjacentHTML('beforeend',`<style>
.ph{display:flex;gap:18px;font-size:1.3rem;padding-bottom:12px}.ph b{margin-right:auto}
.top{display:flex;gap:18px;align-items:center}.top .ring{width:92px;height:92px}.top>div{flex:1}.pro .stats{border:0;margin:6px 0;padding:0;text-align:left}
.disc{display:flex;gap:10px;overflow-x:auto;padding-bottom:12px}.disc .card{flex:0 0 140px;text-align:center;padding:14px}.disc a{display:grid;justify-items:center;gap:6px;margin-bottom:8px;color:var(--ink);overflow:hidden}.disc .ring{width:70px;height:70px}
.tabs button{flex:1;font-size:1.2rem}.fl[data-on="1"]{background:rgba(255,255,255,.12);box-shadow:none}
.ig header .fl{margin-left:auto;background:none;border:1px solid var(--line);box-shadow:none;padding:5px 16px;border-radius:10px}.ig header .fl+details{margin-left:0}
.vw{position:relative;padding:0!important}.reels .vw{height:100%}.vw .snd{position:absolute;right:12px;bottom:12px;background:rgba(0,0,0,.6);box-shadow:none;padding:6px 10px;z-index:1}.reels .snd{top:12px;bottom:auto}
.pick{display:grid;justify-items:center;gap:10px;margin-bottom:16px}.pick .ring{width:110px;height:110px}.pick label{color:var(--pri);font-weight:600;cursor:pointer}
.fd{display:block;border:1px solid var(--line);border-radius:14px;padding:8px 14px;margin-bottom:12px}.fd small{display:block}.fd input,.fd textarea{border:0;background:none;padding:4px 0;margin:0}
.set{display:flex;width:100%;justify-content:space-between;align-items:center;background:rgba(255,255,255,.08);box-shadow:none;border-radius:16px;padding:16px;margin-bottom:8px;color:var(--ink)}.set input{width:22px;height:22px;accent-color:#4b3bff}
</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.ring{display:inline-block!important;aspect-ratio:1;overflow:hidden;box-sizing:border-box}
.ring>*{display:grid;width:100%;height:100%!important;min-height:0;object-fit:cover!important;border-radius:50%!important}
.top .ring{flex:0 0 92px;width:92px;height:92px}
.pro .stats{display:flex!important;gap:20px;flex-wrap:wrap}.pro .stats span{display:grid;text-align:center;font-size:.85rem}
.ph b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#splash{align-content:center}#splash strong{font:400 2rem Michroma,sans-serif;color:#fff;animation:rise .8s both}
#splash p{margin:0;min-height:1.6em;color:#cfc6ff;text-align:center;padding:0 20px}#splash p span{display:inline-block;opacity:0;margin:0 .18em;animation:rise .5s forwards}
</style>`);
$('#splash i')?.insertAdjacentHTML('afterend',`<strong>Kodra</strong><p>${'Dream big. Build boldly. Shine together.'.split(' ').map((w,i)=>`<span style="animation-delay:${.5+i*.28}s">${w}</span>`).join('')}</p>`);
const stamp=(g,w,h,user,logo)=>{const u=Math.min(w,h)/20,x=w-u,y=h-u*2;g.save();g.textAlign='right';g.textBaseline='alphabetic';g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=u/3;
 g.drawImage(logo,x-u*2,y-u*3.4,u*2,u*2);g.font=`bold ${u}px sans-serif`;g.fillText('Kodra',x,y);g.font=`${u*.75}px sans-serif`;g.fillText('@'+user,x,y+u);g.restore()};
const give=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
const save=async(src,user,isVideo,ac)=>{const logo=new Image();logo.src=$('link[rel=icon]').href;await logo.decode();
 const res=await fetch(src);if(!res.ok)throw Error('Download failed. Please try again.');const url=URL.createObjectURL(await res.blob()),c=document.createElement('canvas'),g=c.getContext('2d');
 if(!isVideo){const im=new Image();im.src=url;await im.decode();c.width=im.naturalWidth;c.height=im.naturalHeight;g.drawImage(im,0,0);stamp(g,c.width,c.height,user,logo);give(await new Promise(r=>c.toBlob(r,'image/jpeg',.92)),`kodra-${user}.jpg`);return}
 const v=document.createElement('video');v.src=url;v.playsInline=true;await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(Error('This video cannot be saved on this phone.'))});
 const k=Math.min(1,720/Math.min(v.videoWidth,v.videoHeight));c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);
 const out=ac.createMediaStreamDestination();ac.createMediaElementSource(v).connect(out);
 const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
 const rec=new MediaRecorder(new MediaStream([...c.captureStream(30).getTracks(),...out.stream.getTracks()]),{mimeType:type}),parts=[];rec.ondataavailable=e=>parts.push(e.data);
 const draw=()=>{g.drawImage(v,0,0,c.width,c.height);stamp(g,c.width,c.height,user,logo);if(!v.ended)requestAnimationFrame(draw)};
 const done=new Promise(r=>rec.onstop=r);v.onended=()=>rec.stop();await v.play();rec.start();draw();await done;
 give(new Blob(parts,{type}),`kodra-${user}.${type.includes('mp4')?'mp4':'webm'}`)};
const addDl=()=>app.querySelectorAll('.ig .act,.reels .side').forEach(n=>{if(!n.querySelector('[data-dl]')&&n.closest('article,section').querySelector('video,img.media'))n.insertAdjacentHTML('beforeend','<button data-dl aria-label="Download">⬇</button>')});
new MutationObserver(addDl).observe(app,{childList:true});addDl();
document.addEventListener('click',async e=>{const b=e.target.closest('[data-dl]');if(!b)return;const box=b.closest('article,section'),m=box.querySelector('video,img.media'),isVideo=m.tagName==='VIDEO',user=box.querySelector('a[href^="#u-"]').hash.slice(3),ac=isVideo?new AudioContext():null;
 b.disabled=true;b.textContent='⏳';toast(isVideo?'Preparing your video. Keep this screen open.':'Preparing your photo…');
 try{await ac?.resume();await save(m.currentSrc||m.src,user,isVideo,ac);toast('Saved to Downloads')}catch(x){toast(x.message)}ac?.close();b.disabled=false;b.textContent='⬇'});
pages.about=()=>`<div class="col"><div class="intro"><h2>About Kodra</h2><p>Where Ethiopian builders shine.</p></div>
<div class="card"><h3>The platform</h3><p>Ethiopian developers have creative minds that can build world-changing things, but many struggle alone with little money, support or resources. Kodra gives them one place to share their work, find an audience, teach, host exhibitions and get hired.</p></div><br>
<div class="card"><h3>The creator</h3><p><b translate="no">Ermias Tigistu</b>, founder of Kodra, built it so that skill and passion from any background can be seen.</p></div>
<h3 style="margin-top:22px">Contact</h3>${[['https://www.linkedin.com/search/results/people/?keywords=Ermias%20Tigistu','LinkedIn','Ermias Tigistu'],['https://t.me/blue_rain21','Telegram','@blue_rain21'],['mailto:startupermi@gmail.com','Gmail','startupermi@gmail.com']].map(([h,t,v])=>`<a class="set" href="${h}" target="_blank" rel="noopener"><span><b>${t}</b><br><small translate="no">${v}</small></span>↗</a>`).join('')}</div>`;
$('#account').insertAdjacentHTML('beforebegin','<a href="#about">About us</a>');
document.head.insertAdjacentHTML('beforeend',`<style>
.vw .snd,.reels .snd{display:grid;place-items:center;width:42px;height:42px;padding:0;border-radius:50%;background:rgba(10,10,30,.45);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(10px);box-shadow:0 4px 18px rgba(0,0,0,.35)}
body:has(.reels) nav{display:none}body:has(.reels) main{padding:0;max-width:none}
.reels{position:fixed;inset:0;height:auto;max-width:520px;border-radius:0;background:#000;z-index:1;scrollbar-width:none}
.go main>.reels{animation:none}.reels video{width:100%;height:100%;object-fit:cover}.reels .snd{top:calc(14px + env(safe-area-inset-top,0px));right:14px}
@media(max-width:800px){.reels{bottom:calc(62px + env(safe-area-inset-bottom,0px))}
nav>a[href="#reels"],nav>a[href="#create"],nav #account a[href="#me"],nav #account [data-a="out"]{display:none!important}
nav>#find,nav.open>#find{display:block;width:auto;padding:6px 14px;margin:0 8px 0 auto}nav.open>a:not(#find),nav.open>select,nav.open>#account{order:2}}
</style>`);
let camStream=null,camRec=null,camFacing='environment',camVideo=false,camTry=0;
const camStop=()=>{camTry++;if(camRec?.state==='recording'){camRec.onstop=null;camRec.stop()}camStream?.getTracks().forEach(t=>t.stop());camStream=camRec=null};
const camClose=()=>{camStop();$('#cam')?.remove()};
const camUse=file=>{camClose();const i=$('.drop input');if(!i)return;const d=new DataTransfer();d.items.add(file);i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))};
const camStart=async()=>{camStop();const id=camTry,note=$('#cam p');
 try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:camFacing,width:{ideal:1280},height:{ideal:720}},audio:camVideo});
  if(id!==camTry||!$('#cam')){s.getTracks().forEach(t=>t.stop());return}camStream=s;const v=$('#cam video');v.srcObject=s;v.style.transform=camFacing==='user'?'scaleX(-1)':'';note.textContent=''}
 catch{if(note)note.textContent='Camera is not available. Allow camera access in Chrome, or choose from your gallery.'}};
const camOpen=()=>{if(!me||$('#cam'))return;
 document.body.insertAdjacentHTML('beforeend',`<div id="cam"><video autoplay muted playsinline></video><p></p><button data-c="close" class="cx" aria-label="Close">✕</button><div class="cbar"><div class="modes"><button data-c="photo" class="on">PHOTO</button><button data-c="video">VIDEO</button></div><div class="ctl"><button data-c="gallery" aria-label="Gallery">🖼<small>Gallery</small></button><button data-c="shot" class="shot" aria-label="Capture"></button><button data-c="flip" aria-label="Switch camera">⟲<small>Flip</small></button></div></div></div>`);camVideo=false;camStart()};
const camShot=()=>{if(!camStream)return;const v=$('#cam video'),b=$('#cam .shot');
 if(!camVideo){if(!v.videoWidth)return;const c=document.createElement('canvas'),g=c.getContext('2d');c.width=v.videoWidth;c.height=v.videoHeight;if(camFacing==='user'){g.translate(c.width,0);g.scale(-1,1)}g.drawImage(v,0,0);c.toBlob(x=>camUse(new File([x],'camera.jpg',{type:'image/jpeg'})),'image/jpeg',.92);return}
 if(camRec){camRec.stop();return}
 const type=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),parts=[];const rec=camRec=new MediaRecorder(camStream,{mimeType:type});
 rec.ondataavailable=e=>parts.push(e.data);rec.onstop=()=>camUse(new File(parts,'camera.'+type.split('/')[1],{type}));rec.start();b.classList.add('rec');setTimeout(()=>{if(rec.state==='recording')rec.stop()},59000)};
document.addEventListener('click',e=>{if(e.target.closest('a[href="#create"]')&&location.hash==='#create')camOpen();
 const a=e.target.closest('[data-c]')?.dataset.c;if(!a)return;
 if(a==='close')camClose();if(a==='shot')camShot();if(a==='gallery'){$('.drop input')?.click();camClose()}
 if(camRec)return;
 if(a==='flip'){camFacing=camFacing==='user'?'environment':'user';camStart()}
 if(a==='photo'||a==='video'){camVideo=a==='video';document.querySelectorAll('.modes button').forEach(x=>x.classList.toggle('on',x.dataset.c===a));camStart()}});
addEventListener('hashchange',()=>location.hash==='#create'?camOpen():camClose());
setTimeout(()=>{if(location.hash==='#create')camOpen()},1500);
document.head.insertAdjacentHTML('beforeend',`<style>
#cam{position:fixed;inset:0;z-index:8;background:#000}#cam video{width:100%;height:100%;object-fit:cover}
#cam p{position:absolute;top:40%;left:24px;right:24px;text-align:center;color:#fff}#cam button{background:none;box-shadow:none;color:#fff}
#cam .cx{position:absolute;top:14px;left:12px;font-size:1.6rem;text-shadow:0 1px 6px #000}
.cbar{position:absolute;left:0;right:0;bottom:0;padding:10px 0 calc(22px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,rgba(0,0,0,.75))}
.modes{display:flex;justify-content:center;gap:6px}#cam .modes button{font-size:.85rem;opacity:.55}#cam .modes .on{opacity:1}
.ctl{display:flex;justify-content:space-around;align-items:center}.ctl small{display:block;font-size:.7rem}.ctl button{font-size:1.6rem;min-width:80px}
#cam .shot{width:78px;height:78px;min-width:78px;padding:0;border-radius:50%;background:#fff;border:5px solid #000;outline:4px solid #fff}
#cam .shot.rec{background:#ff3b5c;transform:scale(.85);animation:pop 1s infinite}
</style>`);
const ic=(d,f)=>`<svg viewBox="0 0 24 24" width="28" height="28" fill="${f||'none'}" stroke="${f||'#fff'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const HEART='M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z',CHAT='M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4z',MARK='M6 3h12v18l-6-4-6 4z',SEND='M22 2 11 13M22 2l-7 20-4-9-9-4z';
pages.reels=async()=>{const v=ok(await posts().eq('type','short')),saved=me?((await db.from('saved_posts').select('post_id')).data||[]).map(x=>x.post_id):[];
 return v.length?`<div class="reels">${v.map(i=>{const l=i.post_likes.some(x=>x.user_id===me?.id),s=saved.includes(i.id);return `<section><video src="${esc(i.media_url)}" loop muted playsinline preload="metadata"></video><b class="rt">Reels</b>
 <div class="side"><button data-r="l" data-id="${i.id}" data-on="${l?1:''}" aria-label="Like">${ic(HEART,l&&'#ff3b5c')}<small>${i.post_likes.length}</small></button><button data-r="c" data-id="${i.id}" aria-label="Comments">${ic(CHAT)}<small>${i.post_comments.length}</small></button><button data-x="share" data-id="reels" aria-label="Share">${ic(SEND)}</button><button data-r="s" data-id="${i.id}" data-on="${s?1:''}" aria-label="Favourite">${ic(MARK,s&&'#ffc233')}</button></div>
 <div class="info">${av(i.author)} <a href="#u-${esc(i.author.username)}" translate="no">${esc(i.author.username)}</a>${i.author_id!==me?.id?` <button class="fl" data-uid="${i.author_id}">Follow</button>`:''}<p>${tags(i.caption)}</p></div><i class="prog"></i></section>`}).join('')}</div>`:'<p class="mut">No reels yet. Upload the first video.</p>'};
const sheet=async id=>{const c=ok(await db.from('post_comments').select('body,who:profiles(username,full_name,avatar_url)').eq('post_id',id).order('created_at'));$('#sheet')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<div id="sheet"><button data-r="x" aria-label="Close">✕</button><h3>Comments</h3><div class="cl">${c.map(x=>`<p>${av(x.who)} <b translate="no">${esc(x.who.username)}</b> ${tags(x.body)}</p>`).join('')||'<p class="mut">Be the first to comment.</p>'}</div>${me?form('rc',`<input type="hidden" name="post_id" value="${id}">`+input('body','Add a comment…'),'Post'):'<a href="#login">Log in to comment</a>'}</div>`)};
submit.rc=async v=>{ok(await db.from('post_comments').insert({...v,user_id:me.id}));const n=app.querySelector(`[data-r="c"][data-id="${v.post_id}"] small`);if(n)n.textContent=+n.textContent+1;await sheet(v.post_id)};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-r]');if(!b)return;const{r,id,on}=b.dataset;
 if(r==='x')return $('#sheet').remove();if(r==='c')return sheet(id).catch(x=>toast(x.message));if(need())return;
 const set=v=>{b.dataset.on=v?1:'';b.querySelector('svg').outerHTML=r==='l'?ic(HEART,v&&'#ff3b5c'):ic(MARK,v&&'#ffc233');const n=b.querySelector('small');if(n)n.textContent=+n.textContent+(v?1:-1);b.classList.toggle('pop',v)};
 b.disabled=true;set(!on);const t=db.from(r==='l'?'post_likes':'saved_posts'),row={post_id:id,user_id:me.id};const{error}=on?await t.delete().match(row):await t.insert(row);if(error){set(!!on);toast(error.message)}b.disabled=false});
document.addEventListener('timeupdate',e=>{const p=e.target.closest?.('.reels section')?.querySelector('.prog');if(p)p.style.width=e.target.currentTime/e.target.duration*100+'%'},true);
pages.saved=async()=>{if(need())return;const s=ok(await db.from('saved_posts').select('post_id'));const a=s.length?ok(await posts().in('id',s.map(x=>x.post_id))):[];return `<div class="col"><h2>Favourites</h2>${list(a,card,'Nothing saved yet.')}</div>`};
const setPage=pages.settings;pages.settings=async()=>(await setPage())?.replace('<h3>Privacy</h3>','<a class="set" href="#saved"><span>🔖 Favourites</span>›</a><h3>Privacy</h3>');
const seenPages={};let cached=false;
addEventListener('hashchange',()=>{const k=location.hash.slice(1);$('#sheet')?.remove();cached=!!seenPages[k];app.innerHTML=seenPages[k]||'<div class="spin"></div>';scrollTo(0,0)});
document.head.insertAdjacentHTML('beforeend',`<style>
.go main>*,.go main .card,[data-pane]:not([hidden]){animation:none!important}
.spin{width:38px;height:38px;margin:30vh auto;border-radius:50%;border:3px solid var(--line);border-top-color:#a996ff;animation:turn .7s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}
.reels{scroll-behavior:smooth;overscroll-behavior:contain}.reels section{scroll-snap-stop:always}
.side{bottom:30px!important;right:6px!important;gap:6px!important}.side button{background:none!important;box-shadow:none;padding:6px 10px!important;filter:drop-shadow(0 1px 4px #000)}
.rt{position:absolute;top:18px;left:16px;font:400 1.1rem Michroma;color:#fff;text-shadow:0 1px 6px #000}.info .fl{background:none;border:1px solid #fff;box-shadow:none;padding:4px 14px;border-radius:10px;margin-left:8px}
.prog{position:absolute;left:0;bottom:0;height:3px;width:0;background:#fff}
#sheet{position:fixed;left:0;right:0;bottom:0;max-width:520px;margin:auto;height:65vh;z-index:7;display:flex;flex-direction:column;padding:16px;border-radius:24px 24px 0 0;background:#10122f;border-top:1px solid var(--line);animation:rise .25s}
#sheet>button{position:absolute;right:8px;top:8px;background:none;box-shadow:none}#sheet .cl{flex:1;overflow-y:auto}#sheet h3{text-align:center}
</style>`);
const CATS=['Web','Mobile','AI','Robotics','Design','Science'],etb=s=>+s.price_etb?s.price_etb+' ETB':'Free';
const hostForm=k=>{const m=k==='mentorship';return me?`<details class="card make" id="make"><summary>＋ ${m?'Create a mentorship':'Create an exhibition'}</summary>${form('host',`<input type="hidden" name="kind" value="${k}">`+input('title','Title')+area('description',m?'What will people learn?':'What will you show?')+`<select name="category">${CATS.map(c=>`<option>${c}</option>`).join('')}</select> `+(m?'':input('works','How many works will you show?','number','required min="1"'))+input('starts','Date and time','datetime-local')+input('capacity','Seats','number','required min="1"')+input('price',m?'Price in ETB':'Price in ETB (0 = free)','number',`required min="${m?1:0}"`)+input('pay_telebirr','Your Telebirr number (paid events)','tel','')+input('pay_cbe','Your CBE account (paid events)','text','')+input('url','Meeting link (https://)','url','required pattern="https://.*"')+'<label class="agree"><input type="checkbox" required> I own this work and accept the rules. Kodra takes 2% of paid sales.</label>','Complete and get my link')}</details>`:'<a class="btn" href="#signup">Sign up to host</a>'};
const load=async k=>ok(await db.from('mentorship_sessions').select('*,host:profiles!mentor_id(username,full_name,avatar_url)').eq('kind',k).eq('status','scheduled').gt('ends_at',new Date().toISOString()).order('starts_at'));
pages.mentorship=async()=>{const d=await load('mentorship');return `<section class="mh"><div><h2>Learn from builders who have done it</h2><p>Small live sessions, taught by Ethiopian developers. Your fee supports their work.</p></div><img src="mentor.jpg" alt="A mentor teaching a group of students"></section>
<div class="steps"><span><b>1</b>Pick a session</span><span><b>2</b>Pay by Telebirr or CBE</span><span><b>3</b>Join live</span></div>${d.map(s=>`<a class="mrow" href="#s-${s.id}">${av(s.host)}<div><h3>${esc(s.title)}</h3><small translate="no">${esc(s.host.full_name)}</small><small>${when(s.starts_at)}</small></div><em>${etb(s)}</em></a>`).join('')||'<p class="mut">No sessions yet. Be the first mentor.</p>'}<br>${hostForm('mentorship')}`};
pages.exhibitions=async()=>{const d=await load('exhibition');return `<section class="xh"><h2>Science and Innovation Expo</h2><p>Show what you built. Win supporters, clients and orders.</p></section>
<div class="chips">${['All',...CATS].map((c,i)=>`<button data-cat="${c}" class="${i?'':'on'}">${c}</button>`).join('')}</div><div class="grid">${d.map(s=>`<a class="xc" data-k="${esc(s.category)}" href="#s-${s.id}"><img src="expo.jpg" alt=""><em>${etb(s)}</em><div><small>${esc(s.category)} · ${s.works||1} works</small><h3>${esc(s.title)}</h3><small>${when(s.starts_at)}</small></div></a>`).join('')||'<p class="mut">No exhibitions yet. Open the first one.</p>'}</div>
<div class="card rules"><h3>Rules</h3><ol><li>Show only work you made or helped make, and credit your team.</li><li>No harmful, stolen or misleading content.</li><li>Start on time and deliver what the description says.</li><li>Refund buyers if you cancel.</li><li>Kodra takes 2% of paid tickets.</li></ol></div>${hostForm('exhibition')}`};
pages.event=async id=>{const s=ok(await db.from('mentorship_sessions').select('*,host:profiles!mentor_id(username,full_name,avatar_url)').eq('id',id).single()),m=s.kind==='mentorship',own=s.mentor_id===me?.id;
 const l=me?ok(await db.from('session_links').select('url').eq('session_id',id))[0]:null,book=me?ok(await db.from('bookings').select('id').eq('session_id',id).eq('learner_id',me.id).eq('status','confirmed'))[0]:null,pr=me?ok(await db.from('payment_proofs').select('*,buyer:profiles!buyer_id(username)').eq('session_id',id)):[];
 const mine=pr.find(p=>p.buyer_id===me?.id);let act;
 if(!me){sessionStorage.back='s-'+id;act='<a class="btn sun" href="#signup">Sign up to book</a> <a href="#login">Log in</a>'}
 else if(l)act=`${book?`<p>Your ticket code: <b translate="no">KDR-${esc(String(book.id).slice(0,8).toUpperCase())}</b></p>`:''}<a class="btn sun" href="${esc(l.url)}" target="_blank" rel="noopener">Join live</a>`;
 else if(!+s.price_etb)act=`<button class="sun" data-x="join" data-id="${id}" data-on="">Join free and get my code</button>`;
 else if(mine&&mine.status==='pending')act='<p>✅ Payment sent. The host is checking it.</p>';
 else if(mine)act='<p>Your payment was not accepted. Contact the host.</p>';
 else act=`<h3>Pay ${s.price_etb} ETB</h3>${s.pay_telebirr?`<p>Telebirr: <b translate="no">${esc(s.pay_telebirr)}</b></p>`:''}${s.pay_cbe?`<p>CBE: <b translate="no">${esc(s.pay_cbe)}</b></p>`:''}${form('proof',`<input type="hidden" name="session_id" value="${id}"><select name="method"><option value="telebirr">Telebirr</option><option value="cbe">CBE</option></select>`+input('tx_ref','Transaction number','text','required minlength="6"')+input('shot','Screenshot','file','required accept="image/*"'),'Send payment proof')}`;
 const ap=pr.filter(p=>p.status==='approved'),sum=k=>ap.reduce((a,p)=>a+ +p[k],0).toFixed(2);
 return `<div class="col ev1"><img class="cov" src="${m?'mentor':'expo'}.jpg" alt=""><div class="card"><small>${m?'Mentorship':'Exhibition'} · ${esc(s.category)}</small><h2>${esc(s.title)}</h2><p><a href="#u-${esc(s.host.username)}">${av(s.host)} <span translate="no">${esc(s.host.full_name)}</span></a></p><p style="white-space:pre-wrap">${esc(s.description)}</p><p>🗓 ${when(s.starts_at)}<br>🎟 ${s.capacity} seats · ${etb(s)}</p>${act} <button data-x="share" data-id="s-${id}">Share link</button></div>
 ${own?`<div class="card"><h3>Payments</h3><p>Received ${sum('amount')} ETB · Kodra 2% due ${sum('fee')} ETB</p><p class="mut">Check your own Telebirr or CBE message before approving.</p>${pr.map(p=>`<p><b translate="no">@${esc(p.buyer.username)}</b> ${esc(p.method)} <span translate="no">${esc(p.tx_ref)}</span> · ${esc(p.status)}<br><button data-shot="${esc(p.shot)}">View screenshot</button>${p.status==='pending'?` <button class="sun" data-rv="${p.id}" data-ok="1">Approve</button> <button data-rv="${p.id}">Reject</button>`:''}</p>`).join('')||'<p>No payments yet.</p>'}</div>`:''}</div>`};
submit.host=async v=>{const paid=+v.price>0;if(paid&&!v.pay_telebirr&&!v.pay_cbe)throw Error('Add your Telebirr number or CBE account.');const start=new Date(v.starts);if(start<new Date())throw Error('Choose a future date.');
 const s=ok(await db.from('mentorship_sessions').insert({mentor_id:me.id,kind:v.kind,title:v.title,description:v.description,category:v.category,works:v.works||null,starts_at:start,ends_at:new Date(+start+36e5),capacity:v.capacity,price_etb:v.price,pay_telebirr:v.pay_telebirr||null,pay_cbe:v.pay_cbe||null}).select().single());ok(await db.from('session_links').insert({session_id:s.id,url:v.url}));toast('Published. Share your link.');location.hash='s-'+s.id};
submit.proof=async v=>{const shot=await upload('proofs',v.shot);ok(await db.from('payment_proofs').insert({session_id:v.session_id,method:v.method,tx_ref:v.tx_ref,shot}));render()};
document.addEventListener('click',async e=>{const c=e.target.closest('[data-cat]')?.dataset.cat;if(c){app.querySelectorAll('.xc').forEach(x=>x.hidden=c!=='All'&&x.dataset.k!==c);app.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('on',x.dataset.cat===c))}
 const sh=e.target.closest('[data-shot]')?.dataset.shot,rv=e.target.closest('[data-rv]');try{if(sh)location.href=ok(await db.storage.from('proofs').createSignedUrl(sh,120)).signedUrl;if(rv){ok(await db.rpc('review_proof',{pid:rv.dataset.rv,approve:!!rv.dataset.ok}));render()}}catch(x){toast(x.message)}});
addEventListener('hashchange',()=>{const b=sessionStorage.back;if(b&&me&&location.hash==='#dashboard'){delete sessionStorage.back;location.hash=b}});
document.head.insertAdjacentHTML('beforeend',`<style>
.mh{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;align-items:center;background:#fff7e8;color:#2b1d08;border-radius:28px;padding:22px}.mh img,.cov{width:100%;border-radius:20px;animation:rise .7s both}
.steps{display:flex;gap:8px;margin:16px 0}.steps span{flex:1;text-align:center;font-size:.75rem}.steps b{display:grid;place-items:center;width:34px;height:34px;margin:0 auto 6px;border-radius:50%;background:#ffc233;color:#2b1d08}
.mrow{display:flex;gap:14px;align-items:center;color:var(--ink);padding:14px;margin-bottom:10px;border-left:4px solid #ffc233;border-radius:14px;background:var(--card);animation:rise .5s both}.mrow div{flex:1}.mrow small{display:block}.mrow em{font-style:normal;color:#ffc233;font-weight:600}
.xh{min-height:300px;display:flex;flex-direction:column;justify-content:end;padding:24px;border-radius:28px;background:linear-gradient(rgba(10,6,40,.1),rgba(20,4,50,.92)),url(expo.jpg) center/cover;animation:rise .7s both}
.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 0}.chips button{background:none;box-shadow:none;border:1px solid #d946ef;white-space:nowrap}.chips .on{background:#d946ef}
.xc{position:relative;color:#fff;background:#160a33;border-radius:22px;overflow:hidden;border:1px solid rgba(217,70,239,.4);animation:rise .6s both}.xc[hidden]{display:none}.xc img{height:170px;object-fit:cover;border-radius:0}.xc em{position:absolute;top:12px;right:12px;background:#d946ef;border-radius:99px;padding:4px 14px;font-style:normal}.xc div{padding:14px}
.rules{margin:18px 0}.make summary{cursor:pointer;font-weight:600}.agree{display:flex;gap:8px;margin-bottom:10px;font-size:.85rem}.agree input{width:auto;margin:0}.ev1 .card{margin-top:14px}
</style>`);
