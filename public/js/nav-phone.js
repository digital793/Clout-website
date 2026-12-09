/* Cloutgency nav menu phone.
   The full-screen menu (views/partials/navbar.ejs) shows a 3D phone next to the links; hovering a link
   switches the phone to that section. Everything inside the phone lives in a shadow root, so page styles
   can't reach it and its styles can't reach the page. Built on first open, so pages don't load any of the
   phone's videos until someone opens the menu.
   Generated from public/menu-feed-demo.html. */
(function(){
'use strict';
const host=document.getElementById('navPhoneHost');
const overlay=document.getElementById('navOverlay');
if(!host||!overlay||!host.attachShadow)return;
const ghost=document.getElementById('npGhost');
const HTML="      <div class=\"beam\"></div><div class=\"glow\"></div><div class=\"ring\"><svg viewBox=\"0 0 700 700\"><defs><path id=\"rp\" d=\"M350 350m-318 0a318 318 0 1 1 636 0a318 318 0 1 1-636 0\"/></defs><circle cx=\"350\" cy=\"350\" r=\"346\"/><circle class=\"dash\" cx=\"350\" cy=\"350\" r=\"290\"/><text class=\"rt-m\"><textPath href=\"#rp\" textLength=\"1990\" lengthAdjust=\"spacing\">MAKE BRANDS IMPOSSIBLE TO IGNORE ✦ CLOUTGENCY ✦ CHENNAI ✦</textPath></text><text class=\"rt-d\"><textPath href=\"#rp\">MAKE BRANDS IMPOSSIBLE TO IGNORE ✦ CLOUTGENCY ✦ CHENNAI ✦ MAKE BRANDS IMPOSSIBLE TO IGNORE ✦ CLOUTGENCY ✦ CHENNAI ✦</textPath></text></svg></div><div class=\"floor\"></div><div class=\"float\"><div class=\"phone\" id=\"phone\"><span class=\"btn-side\" style=\"top:150px;height:70px\"></span><span class=\"btn-side l\" style=\"top:120px;height:34px\"></span><span class=\"btn-side l\" style=\"top:170px;height:56px\"></span><div class=\"glare\" id=\"glare\"></div><div class=\"island\"></div><div class=\"scr\"><div class=\"ntf\" id=\"ntf\"><img src=\"/images/group-c-logo.svg\" alt=\"\"><div id=\"ntfText\"></div></div><div class=\"hz\" id=\"hz\"></div><!-- ABOUT: profile --><div class=\"app\" id=\"app-about\"><div class=\"ab-cover\"><video id=\"abCover\" muted loop playsinline preload=\"metadata\" poster=\"/images/4.webp\" src=\"/videos/superchennai_website_2_mp4.mp4\"></video></div><div class=\"sb\"><span>9:41</span><span>cloutgency ▾</span><span>☰</span></div><div class=\"ab-body\"><div class=\"pf-top\"><div class=\"pf-av\"><img src=\"/images/group-c-logo.svg\" alt=\"\"><span class=\"pf-live\">LIVE</span></div><div class=\"pf-st\" id=\"pfSt\"><div><b data-n=\"20\">0</b>works</div><div><b data-n=\"38\">0</b>team</div><div><b data-n=\"30\" data-s=\"+\">0</b>brands</div></div></div><div class=\"pf-name\">cloutgency<svg viewBox=\"0 0 24 24\"><path fill=\"#f5c300\" d=\"M12 1.5l2.5 2 3.2-.3.9 3.1 2.9 1.5-1 3.1 1 3.1-2.9 1.5-.9 3.1-3.2-.3-2.5 2-2.5-2-3.2.3-.9-3.1-2.9-1.5 1-3.1-1-3.1 2.9-1.5.9-3.1 3.2.3z\"/><path d=\"m7.8 12.2 2.8 2.8 5.6-5.8\" fill=\"none\" stroke=\"#111\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></div><div class=\"pf-cat\">Creative &amp; marketing agency</div><div class=\"pf-bio\">Making consumer brands <mark>impossible to ignore</mark> 🎯<br>Branding · Social · Content · Performance · Web<br>📍 HM Centre, Nungambakkam, Chennai</div><div class=\"pf-btns\"><a class=\"f\" href=\"https://www.instagram.com/cloutgency/\" target=\"_blank\" rel=\"noopener\">Follow</a><a href=\"/contact-us\">Message</a><a class=\"i\" href=\"/about-us\" aria-label=\"Team\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"><circle cx=\"9\" cy=\"8\" r=\"4\"/><path d=\"M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6\"/></svg></a></div><div class=\"hl\" id=\"hl\"></div></div><div class=\"pf-tabs\"><i class=\"on\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18\"/></svg></i><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><path d=\"m10 9 5 3-5 3z\"/></svg></i><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4 4-6 8-6s8 2 8 6\"/></svg></i></div><div class=\"gwin\" id=\"gwin\"><div class=\"grid3\" id=\"teamGrid\"></div></div></div><!-- SERVICES: card deck --><div class=\"app\" id=\"app-services\"><div class=\"sb\"><span>9:41</span><span></span><span>●●●</span></div><div class=\"sv-h\"><h3>What we<br><span>do best</span></h3><small><b id=\"svN\">01</b> / 05</small></div><div class=\"sv-pills\"><div class=\"sv-pt\" id=\"svPt\"></div></div><div class=\"deck\" id=\"deck\"></div><a class=\"sv-cta\" href=\"/contact-us\">Get a free strategy call <span>→</span></a></div><!-- WORK: reels --><div class=\"app reel\" id=\"app-work\"><video id=\"rvbg\" class=\"rv-bg\" muted playsinline preload=\"auto\" aria-hidden=\"true\"></video><video id=\"rv\" muted playsinline preload=\"auto\"></video><div class=\"segs\" id=\"segs\"></div><div class=\"rl-shade\"></div><div class=\"rl-info\"><div class=\"rl-who\"><img src=\"/images/group-c-logo.svg\" alt=\"\">cloutgency <em>Follow</em></div><div class=\"rl-big\" id=\"rlBig\"></div><div class=\"rl-t\" id=\"rlT\"></div></div><div class=\"rl-rail\"><div><svg viewBox=\"0 0 24 24\" fill=\"#fff\"><path d=\"M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z\"/></svg><span id=\"likes\">0</span></div><div><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z\"/></svg>2,184</div><div><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"><path d=\"M22 3 11 14M22 3l-7 19-4-8-8-4z\"/></svg>Share</div></div></div><!-- BLOG: feed --><div class=\"app\" id=\"app-blog\"><div class=\"sb\"><span>9:41</span><span></span><span>●●●</span></div><div class=\"bl-h\"><h3>The<br><span>Journal</span></h3><i><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.2\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg></i></div><div class=\"bl-hero\" id=\"blHero\"><div class=\"bl-segs\" id=\"blSegs\"></div><span class=\"bl-tag\">FEATURED · CASE STUDY</span><div class=\"bl-txt\"><h4 id=\"blT\"></h4><div class=\"bl-meta\"><img src=\"/images/group-c-logo.svg\" alt=\"\">cloutgency · <span id=\"blR\"></span><em id=\"blL\"></em></div></div></div><div class=\"bl-sec\"><span>Latest reads</span><b id=\"blN\">01 / 03</b></div><div class=\"bl-list\" id=\"blList\"></div></div><!-- CAREERS: DMs --><div class=\"app\" id=\"app-careers\"><div class=\"sb\"><span>9:41</span><span></span><span>●●●</span></div><div class=\"dm-h\"><span style=\"font-size:20px\">‹</span><img src=\"/images/group-c-logo.svg\" alt=\"\"><div><b>cloutgency<svg viewBox=\"0 0 24 24\"><path fill=\"#f5c300\" d=\"M12 1.5l2.5 2 3.2-.3.9 3.1 2.9 1.5-1 3.1 1 3.1-2.9 1.5-.9 3.1-3.2-.3-2.5 2-2.5-2-3.2.3-.9-3.1-2.9-1.5 1-3.1-1-3.1 2.9-1.5.9-3.1 3.2.3z\"/><path d=\"m7.8 12.2 2.8 2.8 5.6-5.8\" fill=\"none\" stroke=\"#111\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></b><small><i></i>Active now</small></div><span class=\"dm-ic\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"><path d=\"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2\"/></svg><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"><rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"3\"/><path d=\"m16 10 6-3v10l-6-3\"/></svg></span></div><div class=\"cr-ban\"><span class=\"cr-pill\"><i></i>Hiring paused</span><em><b>0</b> open roles</em></div><div class=\"msgs\" id=\"msgs\"></div><div class=\"dm-in\"><span id=\"dmIn\">Message…</span><a href=\"/careers\">Send portfolio</a></div></div><div class=\"tabbar\" id=\"tabbar\"><svg data-t=\"about\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M3 11 12 3l9 8v10h-6v-6H9v6H3z\"/></svg><svg data-t=\"services\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg><svg data-t=\"work\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><path d=\"m10 9 5 3-5 3z\"/></svg><svg data-t=\"blog\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M4 4h16v16H4zM8 9h8M8 13h8M8 17h5\"/></svg><svg data-t=\"careers\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M22 3 11 14M22 3l-7 19-4-8-8-4z\"/></svg></div></div></div></div>";
let R=null,built=false,api={};

function build(){if(built)return;built=true;
R=host.attachShadow({mode:'open'});
const link=document.createElement('link');link.rel='stylesheet';link.href='/css/nav-phone-shadow.css?v=1';
host.style.visibility='hidden';link.onload=link.onerror=()=>{host.style.visibility='';fit()};
R.appendChild(link);
const box=document.createElement('div');box.innerHTML=HTML;while(box.firstChild)R.appendChild(box.firstChild);

/* Real site content (from the local CMS: Our Work, Services, Team, Blogs) */
const WORKS=[
 ['Super Chennai','1.2M','followers','/images/4.webp','/videos/superchennai_website_2_mp4.mp4','Grew SuperChennai to 1.2M followers'],
 ['Dr.B','60K','followers','/images/6_2.png','/videos/dr.b-website_combine_loop_mp4.mp4','Grew Dr B to 60K followers'],
 ['DRA','7x','growth','/images/dra-p-1080.png','/videos/DRA-websites_3-1_mp4.mp4','Scaled DRA 7x across social platforms'],
 ['Naturals','Offline','campaigns','/images/9.webp','/videos/naturals_1-1_mp4.mp4','Brought Naturals customer-first campaigns to life'],
 ['Soft Serve','Local','buzz','/images/16.webp','/videos/softserve-website-1_mp4.mp4','Transformed Soft Serve into a local buzz'],
 ['KKIX','Cult','brand','/images/2.webp','/videos/KKIX_Customs_1_hqjhgc-1_mp4.mp4','Built KKIX Customs from idea to cult brand'],
 ['Everealth','Launch','day one','/images/5.webp','/videos/Everealth-motion_mp4.mp4','Launched Everealth with a strong foundation']];
const TEAM=[['Karan','/images/Karan.png'],['Tanzeel','/images/Tanzeel.png'],['Kubhear','/images/kubhear.png'],['Ayisha','/images/Ayisha.png'],['Pavin','/images/Pavin.png'],['Vyshali','/images/Vyshali.png'],['Kots','/images/Kots-default.png'],['Michael','/images/Michael-Raja.png'],['Ashwin','/images/Ashwin.png'],['Sreenath','/images/Sreenath.png'],['Samuel','/images/Samuel.png'],['Gladson','/images/Gladson.png'],['Kowshik','/images/Kowshik.png'],['Naresh','/images/Naresh.png'],['Riyaz','/images/Riyaz.png']];
const BLOGS=[['Chã Wellness × Cloutgency: how a matcha brand built Chennai\'s most loyal wellness community','/images/1.webp','2.4k'],['Decorgeous × Cloutgency: building Chennai\'s most recognised luxury interior brand','/images/13.webp','1.9k'],['DRA × Cloutgency: 1 year, 1 brand, and a real estate market that took notice','/images/dra-p-1080.png','3.1k']];
const NOTES={about:'<b>cloutgency</b> · now<br>38 humans. 1 obsession. Tap to meet them',services:'<b>cloutgency</b> · now<br>5 ways we make brands impossible to ignore',work:'<b>cloutgency</b> · now<br>Your reel just passed 1.2M views 🔥',blog:'<b>cloutgency</b> · now<br>New post: how we built Chã Wellness',careers:'<b>cloutgency</b> · now<br>1 new message request'};

const $=id=>R.getElementById(id);
/* about */
$('hl').innerHTML=TEAM.slice(0,6).map((t,i)=>`<div style="transition-delay:${.25+i*.06}s"><span><img src="${t[1]}" alt=""></span>${t[0]}</div>`).join('');
const REEL='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="m10 9 5 3-5 3z" fill="#fff"/></svg>';
const GRID=[['w',0],['t',6],['w',1],['t',7],['t',8],['w',2],['t',9],['w',3],['t',10],['t',11],['w',4],['t',12],['w',5],['t',13],['t',14],['w',6],['t',0],['t',1]];
$('teamGrid').innerHTML=GRID.map(([k,i],n)=>{const d=`style="transition-delay:${.3+n*.045}s"`;
 if(k==='t'){const t=TEAM[i];return `<div class="t tm" ${d}><img src="${t[1]}" alt="${t[0]}"><b>${t[0]}</b></div>`}
 const w=WORKS[i];const media=i<3?`<video muted loop playsinline preload="metadata" poster="${w[3]}" src="${w[4]}"></video>`:`<img src="${w[3]}" alt="${w[0]}">`;
 return `<div class="t" ${d}>${media}${REEL}<em><u>${w[1]}</u> ${w[0]}</em></div>`}).join('');
function countUp(){R.querySelectorAll('#pfSt b').forEach(b=>{const n=+b.dataset.n,sx=b.dataset.s||'';let t0=null;const f=ts=>{if(t0===null)t0=ts;const q=Math.min(1,(ts-t0)/1100),e=1-Math.pow(1-q,3);b.textContent=Math.round(n*e)+sx;if(q<1)requestAnimationFrame(f)};b.textContent='0'+sx;setTimeout(()=>requestAnimationFrame(f),350)})}
function aboutStart(){const g=$('teamGrid');g.style.setProperty('--gmax',Math.min(0,$('gwin').clientHeight-g.scrollHeight)+'px');countUp();$('app-about').querySelectorAll('video').forEach(v=>v.play().catch(()=>{}))}
function aboutStop(){$('app-about').querySelectorAll('video').forEach(v=>v.pause())}
/* services: the HD videos, one-liners and points from the home page services cube */
const CUBE=[
 ['Branding','/videos/clout-SEO_mp4.mp4','/videos/clout-SEO_poster.0000000.jpg','Identity *built to convert*, not just look pretty.',['Identity','Strategy','Positioning','Guidelines']],
 ['Digital Marketing','/videos/digital-marketing_1_mp4.mp4','/videos/digital-marketing_1_poster.0000000.jpg','Culture moves fast. We build presence that *keeps pace*.',['Social Media','Strategy','Content Calendar','Community']],
 ['Content Creation','/videos/softserve-website_mp4.mp4','/videos/softserve-website_poster.0000000.jpg','Scroll speed is brutal. Our content *survives it*.',['Video','Photography','Motion Graphics','Copywriting']],
 ['Performance Marketing','/videos/performace-marketing_mp4.mp4','/videos/performace-marketing_poster.0000000.jpg','Anyone can get clicks. *We get customers.*',['Meta & Google Ads','Funnels','E-Commerce','AI Automation']],
 ['Web Design','/videos/Web_mp4.mp4','/videos/Web_poster.0000000.jpg','Your site is judged in *3 seconds*. We make them count.',['UI/UX','Development','CRO','SEO']]];
$('deck').innerHTML=CUBE.map((c,i)=>`<div class="card p${i}"><div class="v"><video muted loop playsinline preload="metadata" poster="${c[2]}" src="${c[1]}"></video><span class="n">0${i+1}</span><span class="tag">Now playing</span></div><div class="pg"><b></b></div><div class="b"><h4>${c[0]}</h4><p>${c[3].replace(/\*(.+?)\*/g,'<i>$1</i>')}</p><div class="chips">${c[4].map(x=>`<span>${x}</span>`).join('')}</div></div><div class="gl"></div></div>`).join('');
$('svPt').innerHTML=CUBE.map((c,i)=>`<i data-i="${i}">${c[0]}</i>`).join('');
let ci=0,carT=null,chipT=[],held=false;const DUR=4800;
$('app-services').style.setProperty('--dur',DUR/1000+'s');
function chipWalk(card){chipT.forEach(clearTimeout);chipT=[];const ch=[...card.querySelectorAll('.chips span')];R.querySelectorAll('#deck .chips span').forEach(x=>x.classList.remove('lit'));
 ch.forEach((x,k)=>chipT.push(setTimeout(()=>{ch.forEach(y=>y.classList.remove('lit'));x.classList.add('lit')},700+k*(DUR-1100)/ch.length)))}
function carGo(i){const cards=[...$('deck').children],N=cards.length,prev=ci;ci=(i+N)%N;
 cards.forEach((c,k)=>{const pos=(k-ci+N)%N,v=c.querySelector('video');
  if(k===prev&&prev!==ci){c.className='card out';setTimeout(()=>{c.style.transition='none';c.className='card p'+((k-ci+N)%N);void c.offsetWidth;c.style.transition=''},570)}
  else c.className='card p'+pos;
  if(pos===0){v.currentTime=0;v.play().catch(()=>{});const g=c.querySelector('.pg b');g.style.transition='none';g.style.width='0';void g.offsetWidth;g.style.transition='';g.style.width=''}else v.pause()});
 $('svN').textContent='0'+(ci+1);
 const pt=$('svPt'),on=pt.children[ci];[...pt.children].forEach(x=>x.classList.remove('on'));void on.offsetWidth;on.classList.add('on');
 pt.style.transform=`translateX(-${Math.max(0,Math.min(on.offsetLeft-40,pt.scrollWidth-pt.parentElement.clientWidth))}px)`;
 chipWalk(cards[ci]);arm()}
function arm(){clearTimeout(carT);if(!held&&cur==='services')carT=setTimeout(()=>carGo(ci+1),DUR)}
function carStart(){held=false;$('deck').classList.remove('hold');carGo(ci)}
function carStop(){clearTimeout(carT);chipT.forEach(clearTimeout);$('deck').querySelectorAll('video').forEach(v=>v.pause())}
$('deck').addEventListener('click',()=>carGo(ci+1));
$('svPt').addEventListener('click',e=>{const i=e.target.dataset.i;if(i!==undefined)carGo(+i)});
/* hovering the deck pauses the auto-play so people can read; leaving resumes it */
$('deck').addEventListener('mouseenter',()=>{held=true;clearTimeout(carT);$('deck').classList.add('hold')});
$('deck').addEventListener('mouseleave',()=>{held=false;$('deck').classList.remove('hold');carGo(ci)});
/* blog: featured story rotates through the posts on its own; tap a row or the story to jump */
const READ=['5 min read','4 min read','6 min read'];
$('blHero').insertAdjacentHTML('afterbegin',BLOGS.map(b=>`<img src="${b[1]}" alt="">`).join(''));
$('blSegs').innerHTML=BLOGS.map(()=>'<i><b></b></i>').join('');
$('blList').innerHTML=BLOGS.map((b,i)=>`<div class="bl-row" data-i="${i}" style="transition-delay:${.2+i*.08}s"><img src="${b[1]}" alt=""><p>${b[0]}<small>Case study · ${READ[i]}</small></p><b>0${i+1}</b></div>`).join('');
let bi=0,blT=null;const BDUR=4200;
function blogGo(i){bi=(i+BLOGS.length)%BLOGS.length;const b=BLOGS[bi];
 [...$('blHero').querySelectorAll(':scope>img')].forEach((im,k)=>im.classList.toggle('on',k===bi));
 const t=$('blT');t.classList.add('swap');setTimeout(()=>{t.textContent=b[0];$('blR').textContent=READ[bi];$('blL').textContent='♥ '+b[2];t.classList.remove('swap')},180);
 [...$('blSegs').children].forEach((sg,k)=>{const x=sg.firstChild;x.style.transition='none';x.style.width=k<bi?'100%':'0%'});
 const cb=$('blSegs').children[bi].firstChild;requestAnimationFrame(()=>requestAnimationFrame(()=>{cb.style.transition=`width ${BDUR}ms linear`;cb.style.width='100%'}));
 [...$('blList').children].forEach((r,k)=>r.classList.toggle('on',k===bi));$('blN').textContent=`0${bi+1} / 0${BLOGS.length}`;
 clearTimeout(blT);if(cur==='blog')blT=setTimeout(()=>blogGo(bi+1),BDUR)}
function blogStop(){clearTimeout(blT)}
$('blHero').addEventListener('click',()=>blogGo(bi+1));
$('blList').addEventListener('click',e=>{const r=e.target.closest('.bl-row');if(r)blogGo(+r.dataset.i)});
$('segs').innerHTML=WORKS.map(()=>'<i><b></b></i>').join('');

/* reels */
let ri=0,likeT=null,reelOn=false,segT=null;
const rv=$('rv');
function playReel(i){ri=(i+WORKS.length)%WORKS.length;const w=WORKS[ri];const bg=$('rvbg');rv.poster=w[3];rv.src=w[4];rv.currentTime=0;rv.play().catch(()=>{});
 rv.onloadedmetadata=()=>{const wide=rv.videoWidth/rv.videoHeight>1.2;$('app-work').classList.toggle('wide',wide);if(wide){bg.src=w[4];bg.currentTime=0;bg.play().catch(()=>{})}else{bg.pause();bg.removeAttribute('src')}};
 $('rlBig').textContent=w[1];$('rlT').innerHTML=`<b>${w[0]}</b> · ${w[5]}`;
 [...$('segs').children].forEach((s,k)=>{const b=s.firstChild;b.style.transition='none';b.style.width=k<ri?'100%':'0%'});
 const cur=$('segs').children[ri].firstChild;requestAnimationFrame(()=>requestAnimationFrame(()=>{cur.style.transition='width 5s linear';cur.style.width='100%'}));
 let n=Math.round(800+Math.random()*900)*100;clearInterval(likeT);likeT=setInterval(()=>{n+=Math.round(300+Math.random()*900);$('likes').textContent=n>=1e6?(n/1e6).toFixed(1)+'M':(n/1000).toFixed(1)+'k'},90);
 clearTimeout(segT);segT=setTimeout(()=>{if(reelOn)playReel(ri+1)},5000);}
$('app-work').addEventListener('click',()=>playReel(ri+1));

/* dms: the visitor asks, we answer "no openings", then invite a portfolio. Loops while Careers is open. */
let dmT=[];
const CARD='<small>CAREERS AT CLOUTGENCY</small><h5>No openings <span>currently</span></h5><div class="cr-roles"><span>Design</span><span>Video</span><span>Social</span><span>Performance</span><span>Web</span></div><p>Every seat is filled right now. New roles get posted here first 👀</p>';
const FILE='<span class="pdf">PDF</span><div>my-portfolio.pdf<small>2.4 MB</small></div>';
const DM=[['r','yo, are you guys hiring? 👀'],['t',1100],['l','not right now 🙅'],['card'],['t',900],['l',"but we're always scouting cracked people ⚡"],['l',"drop your portfolio. when a seat opens, you're first in line 🪑"],['r','sending my portfolio →'],['file'],['seen']];
function dmAdd(html,cls){const m=document.createElement('div');m.className='m '+cls;m.innerHTML=html;$('msgs').appendChild(m);requestAnimationFrame(()=>requestAnimationFrame(()=>m.classList.add('show')));return m}
function playDM(){dmT.forEach(clearTimeout);dmT=[];$('msgs').innerHTML='';const inp=$('dmIn');inp.textContent='Message…';inp.classList.remove('typ');let t=500;
 const at=(ms,f)=>dmT.push(setTimeout(()=>{if(cur==='careers')f()},ms));
 DM.forEach(([k,v])=>{
  if(k==='r'){const ch=Array.from(v);ch.forEach((_,i)=>at(t+i*38,()=>{inp.classList.add('typ');inp.textContent=ch.slice(0,i+1).join('')}));
   t+=ch.length*38+350;at(t,()=>{inp.classList.remove('typ');inp.textContent='Message…';dmAdd(v,'r')});t+=800}
  else if(k==='t'){let el;at(t,()=>{el=dmAdd('<i></i><i></i><i></i>','l typing')});t+=v;at(t,()=>el&&el.remove())}
  else if(k==='l'){at(t,()=>dmAdd(v,'l'));t+=1000}
  else if(k==='card'){at(t,()=>dmAdd(CARD,'l job'));t+=1600}
  else if(k==='file'){at(t,()=>dmAdd(FILE,'r file'));t+=800}
  else if(k==='seen'){at(t,()=>dmAdd('Seen just now','seen'));t+=3800}});
 at(t,playDM)}

/* hearts */
const HEART='<svg viewBox="0 0 24 24" fill="#ff3b5c"><path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z"/></svg>';
function hearts(c){for(let k=0;k<c;k++)setTimeout(()=>{const h=document.createElement('div');h.className='heart';h.innerHTML=HEART;h.style.setProperty('--dx',(Math.random()*80-50)+'px');h.style.setProperty('--r',(Math.random()*40-20)+'deg');$('hz').appendChild(h);setTimeout(()=>h.remove(),1500)},k*90)}

/* switching */
let cur=null,nT=null;
const LABEL={about:'About Us',services:'Our Services',work:'Our Work',blog:'Blogs',careers:'Careers'};
function show(k){if(k===cur)return;cur=k;
 R.querySelectorAll('.app').forEach(a=>a.classList.toggle('on',a.id==='app-'+k));
 R.querySelectorAll('#tabbar svg').forEach(s=>s.classList.toggle('act',s.dataset.t===k));
 document.querySelectorAll('#navLinks li').forEach(l=>l.classList.toggle('np-on',l.dataset.preview===k));
 ghost&&(ghost.textContent=(LABEL[k]+' · ').repeat(8));
 reelOn=k==='work';if(reelOn)playReel(ri);else{rv.pause();$('rvbg').pause();clearTimeout(segT);clearInterval(likeT)}
 if(k==='careers')playDM();
 if(k==='services')carStart();else carStop();
 if(k==='about')aboutStart();else aboutStop();
 if(k==='blog')blogGo(0);else blogStop();
 const n=$('ntf');n.classList.remove('in');clearTimeout(nT);nT=setTimeout(()=>{$('ntfText').innerHTML=NOTES[k];n.classList.add('in');nT=setTimeout(()=>n.classList.remove('in'),2600)},250);
 hearts(k==='work'?9:5);}
R.querySelectorAll('#tabbar svg').forEach(s=>s.addEventListener('click',()=>show(s.dataset.t)));
$('phone').addEventListener('dblclick',()=>hearts(14));


/* 3D tilt toward the cursor */
const ph=$('phone');let tiltOn=false;
overlay.addEventListener('mousemove',e=>{if(!tiltOn)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
 ph.style.setProperty('--ry',(-16+x*18).toFixed(2)+'deg');ph.style.setProperty('--rx',(6-y*10).toFixed(2)+'deg');$('glare').style.setProperty('--ga',(115+x*60).toFixed(0)+'deg')});
overlay.addEventListener('mouseleave',()=>{ph.style.setProperty('--ry','-16deg');ph.style.setProperty('--rx','6deg')});

/* stop every video and timer when the menu closes */
function stopAll(){cur=null;reelOn=false;rv.pause();$('rvbg').pause();clearTimeout(segT);clearInterval(likeT);carStop();aboutStop();blogStop();dmT.forEach(clearTimeout);clearTimeout(nT);
 R.querySelectorAll('.app').forEach(a=>a.classList.remove('on'));document.querySelectorAll('#navLinks li').forEach(l=>l.classList.remove('np-on'))}
let openT=null,liveT=null;
api.show=k=>{if(LABEL[k])show(k)};
api.open=()=>{fit();ph.classList.remove('live');tiltOn=false;clearTimeout(liveT);liveT=setTimeout(()=>{ph.classList.add('live');tiltOn=true},1500);
 requestAnimationFrame(()=>requestAnimationFrame(()=>host.classList.add('open')));
 clearTimeout(openT);openT=setTimeout(()=>{if(!cur)show(pageKey())},700)};
api.close=()=>{clearTimeout(openT);clearTimeout(liveT);host.classList.remove('open');stopAll()};
}

/* open on the section the visitor is already on */
function pageKey(){const p=location.pathname;
 if(p.indexOf('/about')===0)return 'about';if(p.indexOf('/our-services')===0)return 'services';
 if(p.indexOf('/blog')===0)return 'blog';if(p.indexOf('/career')===0)return 'careers';return 'work'}

/* size the phone to whatever space the window leaves, and keep the ring clear of the links */
function fit(){if(!built)return;const w=innerWidth,h=innerHeight,inn=document.querySelector('#navOverlay .nav-overlay-inner'),st=host;let s,gap;
 st.classList.remove('noring');
 if(w>900){const L=document.getElementById('navLinks').offsetWidth,room=w*.9-L;
  s=Math.min(1.12,(h-320)/660,(room-40)/660);gap=160*s+40;              /* ring reaches 160px past the phone on each side */
  if(s<.66){st.classList.add('noring');s=Math.min(1.12,(h-320)/660,(room-70)/340);gap=70}
  s=Math.max(.5,s);inn.style.gap=Math.round(gap)+'px'}
 else{inn.style.gap='';const lb=document.getElementById('navLinks').offsetHeight;s=Math.max(.4,Math.min(1,(h-96-lb-110)/690,(w-40)/340,(w-16)/450))}
 st.style.setProperty('--ps',s.toFixed(3))}
addEventListener('resize',fit);

/* start building a moment before the menu opens */
const toggle=document.getElementById('navToggle');
if(toggle){toggle.addEventListener('mouseenter',build,{once:true});toggle.addEventListener('touchstart',build,{once:true,passive:true})}

window.NavPhone={
 open(){build();api.open()},
 close(){if(built)api.close()},
 show(k){if(built)api.show(k)}
};
})();
