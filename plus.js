const link=h=>`${location.origin}/#${h}`;
const share=async h=>{if(navigator.share)await navigator.share({url:link(h)}).catch(()=>{});else{await navigator.clipboard.writeText(link(h));toast('Link copied')}};
const face=p=>p.avatar_url?`<img src="${esc(p.avatar_url)}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover">`:'';
const basePost=submit.post;
submit.post=async v=>{if(v.file.type.startsWith('video')){const el=document.createElement('video');el.src=URL.createObjectURL(v.file);await new Promise((ok,no)=>{el.onloadedmetadata=ok;el.onerror=no});if(el.duration>60)throw Error('Videos must be 1 minute or shorter.')}await basePost(v)};
const card=i=>{const liked=i.post_likes.some(l=>l.user_id===me?.id);return `<div class="card"><a href="#u-${esc(i.author.username)}" translate="no">@${esc(i.author.username)}</a>${!i.media_url?'':i.type==='photo'?`<img src="${esc(i.media_url)}" alt="">`:`<video src="${esc(i.media_url)}" controls></video>`}<p>${esc(i.caption)}</p><button data-a="like" data-id="${i.id}" data-on="${liked?1:''}">${liked?'♥':'♡'} ${i.post_likes.length}</button> <button data-x="share" data-id="u-${esc(i.author.username)}">Share</button>${i.post_comments.map(c=>`<p><b translate="no">@${esc(c.who?.username)}</b> ${esc(c.body)}</p>`).join('')}${me?form('comment',`<input type="hidden" name="post_id" value="${i.id}">`+input('body','Write a comment'),'Comment'):''}</div>`};
const posts=()=>db.from('posts').select('*,author:profiles!author_id(username),post_likes(user_id),post_comments(body,who:profiles(username))').order('created_at',{ascending:false}).limit(30);
pages.feed=async()=>`<h2>Community</h2><p><a href="#people">Find people</a> · <a href="#chat">Messages</a></p>${me?`<div class="card">${form('post',input('caption','Share something','text','')+input('file','Photo or video','file','required accept="image/*,video/*"'),'Publish')}</div><br>`:''}${list(ok(await posts()),card,'No posts yet.')}`;
pages.people=async()=>`<h2>Developers</h2>${list(ok(await db.from('profiles').select('*').limit(60)),p=>`<a class="card" href="#u-${esc(p.username)}">${face(p)}<h3 translate="no">${esc(p.full_name)}</h3>@${esc(p.username)}</a>`,'No members yet.')}`;
const profile=async name=>{const p=ok(await db.from('profiles').select('*').eq('username',name).single()),own=p.id===me?.id;
 const [fans,following,mine]=await Promise.all([db.from('follows').select('follower_id,who:profiles!follower_id(username,full_name,avatar_url)',{count:'exact'}).eq('following_id',p.id).limit(50),db.from('follows').select('*',{count:'exact',head:true}).eq('follower_id',p.id),posts().eq('author_id',p.id)]);
 const on=ok(fans).some(f=>f.follower_id===me?.id),all=ok(mine);
 const pic=(u,cls)=>`<span class="${cls}" translate="no">${u.avatar_url?`<img src="${esc(u.avatar_url)}" alt="">`:esc(u.full_name[0])}</span>`;
 const grid=type=>{const m=all.filter(i=>i.type===type&&i.media_url);return m.length?`<div class="gal">${m.map(i=>type==='photo'?`<img src="${esc(i.media_url)}" alt="${esc(i.caption)}" loading="lazy">`:`<video src="${esc(i.media_url)}" controls preload="metadata"></video>`).join('')}</div>`:'<p class="mut">Nothing here yet.</p>'};
 return `<div class="pro"><div class="cover"></div>${pic(p,'ava')}<h2 translate="no">${esc(p.full_name)}</h2>
 <p class="count"><b>${fans.count||0}</b> followers • <b>${following.count||0}</b> following • <b>${all.length}</b> posts</p>
 <div class="fans">${fans.data.slice(0,8).map(f=>`<a href="#u-${esc(f.who.username)}">${pic(f.who,'mini')}</a>`).join('')}</div>
 <div class="acts">${own?'<button data-tab="edit">✎ Edit profile</button>':`<button data-x="follow" data-id="${p.id}" data-on="${on?1:''}">${on?'✓ Following':'+ Follow'}</button><a class="btn soft" href="#chat-${p.id}">Message</a>`}<button class="soft" data-x="share" data-id="u-${esc(p.username)}" aria-label="Share profile">↗</button></div>
 <div class="tabs">${['posts','about','photos','reels'].map((t,i)=>`<button data-tab="${t}" class="${i?'':'on'}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div>
 <div data-pane="posts">${p.bio?`<p>💼 ${esc(p.bio)}</p>`:''}${list(all,card,'No posts yet.')}</div>
 <div data-pane="about" hidden><p translate="no">@${esc(p.username)}</p><p>${esc(p.bio)}</p><p style="white-space:pre-wrap">${esc(p.story)}</p></div>
 <div data-pane="photos" hidden>${grid('photo')}</div><div data-pane="reels" hidden>${grid('short')}</div>
 ${own?`<div data-pane="edit" hidden class="card">${form('me',input('username','Username','text',`required pattern="[a-z0-9_]{3,30}" value="${esc(p.username)}"`)+input('bio','Bio','text',`maxlength="500" value="${esc(p.bio)}"`)+`<textarea name="story" rows="4" placeholder="Your story">${esc(p.story)}</textarea>`+input('photo','Profile photo','file','accept="image/*"'),'Save changes')}</div>`:''}</div>`};
const eventCard=s=>`<div class="card"><small>${s.kind}</small><h3>${esc(s.title)}</h3><p>${when(s.starts_at)}<br>${+s.price_etb?s.price_etb+' ETB':'Free'}</p><a class="btn" href="#s-${s.id}">View</a></div>`;
const events=kind=>async()=>`<h2>${kind==='mentorship'?'Mentorship':'Science exhibitions'}</h2>${list(ok(await db.from('mentorship_sessions').select('*').eq('kind',kind).eq('status','scheduled').gt('ends_at',new Date().toISOString())),eventCard,'Nothing scheduled yet.')}<br>${me?`<div class="card"><h3>Host your own</h3>${form('host',`<input type="hidden" name="kind" value="${kind}">`+input('title','Title')+input('starts','Starts','datetime-local')+input('capacity','Seats','number','required min="1"')+input('price','Price in ETB (0 = free)','number',kind==='mentorship'?'required min="1"':'required min="0"')+input('url','Meeting link (https://)','url','required pattern="https://.*"'),'Publish event')}</div>`:'<a href="#login">Log in to host</a>'}`;
pages.mentorship=events('mentorship');pages.exhibitions=events('exhibition');
const eventPage=async id=>{const s=ok(await db.from('mentorship_sessions').select('*,host:profiles!mentor_id(username)').eq('id',id).single());const l=me?ok(await db.from('session_links').select('url').eq('session_id',id))[0]:null;
 return `<div class="card narrow"><h2>${esc(s.title)}</h2><p><a href="#u-${esc(s.host.username)}">@${esc(s.host.username)}</a><br>${when(s.starts_at)}<br>${+s.price_etb?s.price_etb+' ETB':'Free'}</p>${l?`<a class="btn sun" href="${esc(l.url)}" target="_blank" rel="noopener">Join live</a>`:`<button class="sun" data-x="join" data-id="${id}" data-on="${+s.price_etb?1:''}">${+s.price_etb?'Pay and book':'Join free'}</button>`} <button data-x="share" data-id="s-${id}">Share link</button></div>`};
const chat=async other=>{if(need())return '';const m=ok(await db.from('messages').select('*,from:profiles!sender_id(id,username),to:profiles!recipient_id(id,username)').order('created_at'));
 if(!other){const c=new Map(m.map(x=>{const p=x.sender_id===me.id?x.to:x.from;return[p.id,p]}));return `<h2>Messages</h2>${list([...c.values()],p=>`<a class="card" href="#chat-${p.id}">@${esc(p.username)}</a>`,'Open a profile to start a chat.')}`}
 return `<h2>Chat</h2><div class="card">${m.filter(x=>[x.sender_id,x.recipient_id].includes(other)).map(x=>`<p><b>@${esc(x.from.username)}</b> ${esc(x.body)}</p>`).join('')}${form('msg',`<input type="hidden" name="recipient_id" value="${other}">`+input('body','Message'),'Send')}<button data-x="refresh">Check for new messages</button></div>`};
render=async function(){const k=location.hash.slice(1),[t,...r]=k.split('-'),id=r.join('-');
 $('#account').innerHTML=me?'<a href="#me">Profile</a> <a href="#dashboard">Dashboard</a> <button data-a="out">Log out</button>':'<a class="btn" href="#login">Log in</a>';
 try{if(k==='me'){if(need())return;location.hash='u-'+ok(await db.from('profiles').select('username').eq('id',me.id).single()).username;return}
 const h=t==='u'?await profile(id):t==='s'?await eventPage(id):t==='chat'?await chat(id):await (pages[k]||pages.home)();if(location.hash.slice(1)===k&&h!==undefined)app.innerHTML=h}catch(e){console.error(e);app.innerHTML='<p>This page could not load. Please refresh.</p>'}};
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
.acts{display:flex;gap:10px;margin:16px 0}.acts>*{flex:1;border-radius:12px;text-align:center}.acts>:last-child:not(:first-child){flex:0 0 56px}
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
