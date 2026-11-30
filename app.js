import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const app = document.querySelector("#app");
const toastBox = document.querySelector("#toast");
const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const modules = [
  {id:"intro",title:"Pengenalan Komputer",icon:"🖥️",desc:"Kenali komputer, perkakasan dan perisian.",body:"Komputer ialah peranti elektronik yang menerima data, memproses data dan menghasilkan maklumat. Sistem komputer terdiri daripada perkakasan (hardware) dan perisian (software).",points:["Monitor memaparkan maklumat.","Papan kekunci dan tetikus ialah peranti input.","CPU memproses arahan dan data."]},
  {id:"cpu",title:"CPU",icon:"🧠",desc:"Unit Pemprosesan Pusat.",body:"CPU ialah unit pemprosesan pusat dan sering dianggap sebagai otak komputer. CPU melaksanakan arahan, memproses data dan mengawal operasi komputer.",points:["Melaksanakan arahan program.","Memproses data.","Mengawal operasi komputer."]},
  {id:"ram",title:"RAM",icon:"💾",desc:"Memori capaian rawak.",body:"RAM menyimpan data dan arahan yang sedang digunakan oleh komputer buat sementara waktu. Kandungannya biasanya hilang apabila komputer dimatikan.",points:["Menyimpan data sementara.","Membantu program berjalan dengan lancar.","Bukan storan kekal."]},
  {id:"motherboard",title:"Papan Induk",icon:"🟩",desc:"Papan litar utama komputer.",body:"Papan induk ialah papan litar utama yang menghubungkan CPU, RAM, storan dan komponen lain supaya komponen boleh berkomunikasi.",points:["Menghubungkan komponen komputer.","Menyediakan laluan komunikasi.","Mengedarkan kuasa kepada komponen tertentu."]},
  {id:"storage",title:"HDD & SSD",icon:"🗄️",desc:"Peranti storan data.",body:"HDD dan SSD digunakan untuk menyimpan sistem operasi, aplikasi dan fail. HDD menggunakan cakera berputar, manakala SSD menggunakan memori flash.",points:["HDD mempunyai bahagian mekanikal bergerak.","SSD biasanya lebih pantas.","Kedua-duanya menyimpan data secara kekal."]}
];

const questions = [
 ["Apakah fungsi utama CPU?",["Menyimpan data secara kekal","Memproses data dan arahan","Memaparkan imej","Mencetak dokumen"],1],
 ["Apakah fungsi RAM?",["Menyimpan data sementara","Menyimpan fail secara kekal","Mengawal paparan monitor","Menyambung komputer ke internet"],0],
 ["Komponen manakah menghubungkan komponen komputer?",["Tetikus","Monitor","Papan induk","Pencetak"],2],
 ["Apakah kegunaan HDD dan SSD?",["Memproses arahan","Menyimpan data","Memaparkan video","Menaip teks"],1],
 ["Apakah contoh peranti input?",["Monitor","Pembesar suara","Papan kekunci","Projektor"],2],
 ["Apakah contoh peranti output?",["Tetikus","Pengimbas","Mikrofon","Monitor"],3],
 ["Data dalam RAM biasanya akan hilang apabila...",["Fail disimpan","Komputer dimatikan","Monitor ditutup sahaja","Tetikus dicabut"],1],
 ["Antara berikut, yang manakah ciri SSD?",["Menggunakan cakera berputar","Tiada memori flash","Menggunakan memori flash","Tidak boleh menyimpan fail"],2],
 ["Perisian komputer dikenali sebagai...",["Software","Hardware","Motherboard","Processor"],0],
 ["Komponen yang sering dianggap sebagai otak komputer ialah...",["RAM","CPU","HDD","Monitor"],1]
];

let state = { user:null, profile:null, page:"home", selectedModule:"intro", quizIndex:0, answers:[], lastResult:null, demo:false };
let quizStarted = false;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials = s => (s || "PE").split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase();
function toast(msg){ toastBox.textContent=msg; toastBox.classList.add("show"); setTimeout(()=>toastBox.classList.remove("show"),3000); }
function setPage(page){ state.page=page; render(); }
function demoUser(role="student"){
  const u={id:"demo-"+role,email:role==="teacher"?"guru@computerexplorer.demo":"pelajar@computerexplorer.demo"};
  state.user=u; state.profile={id:u.id,full_name:role==="teacher"?"Guru Demo":"Pelajar Demo",role};
  state.demo=true; state.page="dashboard"; render();
}
async function loadProfile(user){
  const {data,error}=await supabase.from("profiles").select("*").eq("id",user.id).single();
  if(error){ console.error(error); state.profile={id:user.id,full_name:user.email,role:"student"}; }
  else state.profile=data;
}
async function boot(){
  if(configured){
    const {data:{session}}=await supabase.auth.getSession();
    if(session){state.user=session.user; await loadProfile(session.user); state.page="dashboard";}
    supabase.auth.onAuthStateChange(async (_event,session)=>{
      if(session){state.user=session.user; await loadProfile(session.user); state.page="dashboard";}
      else {state.user=null;state.profile=null;state.page="home";}
      render();
    });
  }
  render();
}
function header(){
 return `<header class="topbar"><a class="brand" href="#" data-page="home"><span class="brand-icon">🖥️</span><span>Computer <b>Explorer</b><small>LEARNING MANAGEMENT SYSTEM</small></span></a>
 <nav><button data-page="home">Utama</button><button data-page="objectives">Objektif</button><button data-page="modules">Modul</button><button data-page="quiz">Kuiz</button><button data-page="about">Tentang</button></nav>
 <div class="user-area">${state.user?`<span class="user-pill">${esc(state.profile?.full_name || state.user.email)} · ${state.profile?.role==="teacher"?"Guru":"Pelajar"}</span><button class="btn small outline" id="logout">Log Keluar</button>`:`<button class="btn small" data-page="auth">Log Masuk</button>`}</div></header>`;
}
function shell(content){
 app.innerHTML=`${header()}<main>${content}</main><footer>© 2026 Computer Explorer LMS · Pembelajaran Perkakasan Komputer</footer>`;
 app.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
 const logout=document.querySelector("#logout"); if(logout) logout.onclick=signOut;
}
function home(){
 shell(`<section class="hero"><div class="hero-copy"><span class="eyebrow">JOM TEROKA DUNIA KOMPUTER</span><h1>COMPUTER<br><em>EXPLORER</em></h1><p>Kenali komponen komputer dengan cara yang lebih menarik, mudah dan interaktif.</p><div class="actions"><button class="btn primary" data-page="objectives">MULA BELAJAR <span>→</span></button><button class="btn outline" data-page="modules">Lihat Modul</button></div><div class="hero-stats"><span>📚 5 Modul</span><span>✏️ 10 Soalan Kuiz</span><span>🏆 Sasaran 80%</span></div></div><div class="hero-art"><div class="orbit o1"></div><div class="monitor"><div class="screen"><div class="screen-face">⌁</div><span>HELLO!</span></div><div class="stand"></div></div><div class="float-chip chip1">CPU</div><div class="float-chip chip2">RAM</div><div class="float-chip chip3">SSD</div></div></section>
 <section class="section"><div class="section-heading"><div><span class="eyebrow">MULA DI SINI</span><h2>Terokai pembelajaran anda</h2></div><button class="text-btn" data-page="modules">Semua modul →</button></div><div class="feature-grid">${modules.slice(0,3).map(m=>`<article class="feature-card"><div class="feature-icon">${m.icon}</div><h3>${m.title}</h3><p>${m.desc}</p><button class="text-btn" data-module="${m.id}">Teroka modul →</button></article>`).join("")}</div></section>`);
 app.querySelectorAll("[data-module]").forEach(b=>b.onclick=()=>{state.selectedModule=b.dataset.module;setPage("lesson")});
}
function authPage(){
 shell(`<section class="auth-wrap"><div class="auth-aside"><span class="eyebrow">SELAMAT DATANG</span><h1>Mulakan perjalanan pembelajaran anda.</h1><p>Log masuk untuk menyambung pembelajaran dan melihat kemajuan anda.</p><div class="auth-illustration">🖥️</div></div><div class="auth-card"><div class="tabs"><button class="tab active" data-tab="login">Log Masuk</button><button class="tab" data-tab="register">Daftar Akaun</button></div><form id="auth-form"><label>E-mel<input type="email" name="email" placeholder="nama@email.com" required></label><label>Kata laluan<input type="password" name="password" minlength="6" placeholder="Sekurang-kurangnya 6 aksara" required></label><div id="name-field" class="hidden"><label>Nama penuh<input name="full_name" placeholder="Nama anda"></label></div><button class="btn primary full" type="submit" id="auth-submit">Log Masuk</button><p class="form-note" id="auth-note">${configured?"Gunakan akaun berdaftar atau cipta akaun baharu.":"Mod pratonton: sambungkan Supabase untuk mengaktifkan akaun sebenar."}</p></form><div class="demo-box"><b>Teroka tanpa konfigurasi</b><p>Gunakan akaun demo untuk menguji paparan guru dan pelajar.</p><div class="actions"><button class="btn outline small" id="demo-student">Demo Pelajar</button><button class="btn outline small" id="demo-teacher">Demo Guru</button></div></div></div></section>`);
 let mode="login"; const form=document.querySelector("#auth-form"), nameField=document.querySelector("#name-field"), submit=document.querySelector("#auth-submit");
 app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{mode=b.dataset.tab;app.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));nameField.classList.toggle("hidden",mode!=="register");submit.textContent=mode==="login"?"Log Masuk":"Daftar Akaun";});
 form.onsubmit=async e=>{e.preventDefault(); if(!configured){toast("Sambungkan Supabase dahulu untuk mengaktifkan pendaftaran sebenar.");return;}
  const fd=new FormData(form), email=fd.get("email"),password=fd.get("password");
  submit.disabled=true;submit.textContent="Sila tunggu...";
  if(mode==="login"){const {error}=await supabase.auth.signInWithPassword({email,password});if(error)toast(error.message);}
  else {const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:fd.get("full_name")||email.split("@")[0]}}});if(error)toast(error.message);else toast("Pendaftaran dihantar. Sahkan e-mel jika diminta.");}
  submit.disabled=false;submit.textContent=mode==="login"?"Log Masuk":"Daftar Akaun";
 };
 document.querySelector("#demo-student").onclick=()=>demoUser("student");
 document.querySelector("#demo-teacher").onclick=()=>demoUser("teacher");
}
function sidebar(active){
 const links=[["dashboard","▦","Dashboard"],["modules","▣","Kursus / Modul"],["activity","☷","Aktiviti"],["quiz","✎","Kuiz"],["reports","▤","Laporan"],["profile","◉","Profil"]];
 return `<aside class="sidebar"><div class="side-user"><div class="avatar">${initials(state.profile?.full_name)}</div><div><b>${esc(state.profile?.full_name||"Pengguna")}</b><small>${state.profile?.role==="teacher"?"Guru/Pensyarah":"Pelajar"}</small></div></div>${links.map(([p,i,t])=>`<button class="${active===p?"selected":""}" data-page="${p}"><span>${i}</span>${t}</button>`).join("")}</aside>`;
}
function dashboard(){
 const teacher=state.profile?.role==="teacher";
 shell(`<div class="workspace">${sidebar("dashboard")}<section class="work-content"><div class="welcome-row"><div><span class="eyebrow">${teacher?"RUANG PENGAJAR":"RUANG PEMBELAJAR"}</span><h1>Selamat datang, ${esc(state.profile?.full_name||"Pengguna")}!</h1><p>${teacher?"Urus kursus dan pantau perkembangan pelajar.":"Teruskan penerokaan anda dalam Computer Explorer."}</p></div><div class="welcome-graphic">🖥️</div></div><div class="stat-grid"><div class="stat-card blue"><span>📘</span><small>${teacher?"Jumlah Kursus":"Kursus Diikuti"}</small><b>1</b></div><div class="stat-card pink"><span>📝</span><small>${teacher?"Jumlah Pelajar":"Aktiviti"}</small><b>${teacher?"37":"3"}</b></div><div class="stat-card yellow"><span>🏆</span><small>${teacher?"Penyerahan":"Skor Kuiz Terkini"}</small><b>${teacher?"6":(state.lastResult?.score??"—")}</b></div></div><div class="panel"><div class="section-heading"><div><span class="eyebrow">KURSUS SAYA</span><h2>Computer Explorer</h2></div><span class="status">Sedang berlangsung</span></div><p>Perkakasan Komputer · Tahap 1</p><div class="progress-line"><span style="width:${state.lastResult?80:35}%"></span></div><div class="progress-meta"><span>Kemajuan pembelajaran</span><b>${state.lastResult?80:35}%</b></div><button class="btn primary" data-page="modules">Buka Kursus →</button></div>${teacher?`<div class="panel"><h2>Ringkasan kelas</h2><p>37 pelajar berdaftar · Gunakan menu Laporan untuk melihat prestasi dan keputusan kuiz.</p><button class="btn outline" data-page="reports">Lihat laporan kelas</button></div>`:`<div class="panel"><h2>Sambung pembelajaran</h2><div class="mini-modules">${modules.slice(0,3).map(m=>`<button data-module="${m.id}"><span>${m.icon}</span><b>${m.title}</b><small>${m.desc}</small></button>`).join("")}</div></div>`}</section></div>`);
 wireSide(); app.querySelectorAll("[data-module]").forEach(b=>b.onclick=()=>{state.selectedModule=b.dataset.module;setPage("lesson")});
}
function objectives(){
 shell(`<section class="narrow page-card"><span class="eyebrow">SEBELUM BERMULA</span><h1>Objektif Pembelajaran</h1><p class="lead">Selepas mengikuti Computer Explorer, anda dapat:</p><div class="objective-list">${["Menamakan komponen komputer.","Menerangkan fungsi setiap komponen.","Membezakan peranti storan HDD dan SSD.","Melengkapkan aktiviti interaktif.","Menjawab kuiz dengan sekurang-kurangnya 80% markah."].map((x,i)=>`<div class="objective"><b>${i+1}</b><span>${x}</span><span class="check">✓</span></div>`).join("")}</div><div class="actions"><button class="btn outline" data-page="home">← Kembali</button><button class="btn primary" data-page="modules">Seterusnya →</button></div></section>`);
}
function modulesPage(){
 shell(`<section class="section"><span class="eyebrow">KANDUNGAN KURSUS</span><h1>Pilih Topik Modul</h1><p class="lead">Pilih mana-mana topik untuk mula belajar.</p><div class="module-grid">${modules.map(m=>`<button class="module-card" data-module="${m.id}"><span class="module-emoji">${m.icon}</span><h3>${m.title}</h3><p>${m.desc}</p><span class="card-arrow">Teroka →</span></button>`).join("")}<button class="module-card quiz-card" data-page="quiz"><span class="module-emoji">📝</span><h3>Kuiz</h3><p>Uji pengetahuan anda.</p><span class="card-arrow">Mula kuiz →</span></button></div></section>`);
 app.querySelectorAll("[data-module]").forEach(b=>b.onclick=()=>{state.selectedModule=b.dataset.module;setPage("lesson")});
}
function lesson(){
 const m=modules.find(x=>x.id===state.selectedModule)||modules[0];
 shell(`<div class="workspace">${sidebar("modules")}<section class="work-content"><div class="breadcrumbs">Kursus <span>›</span> Modul <span>›</span> ${m.title}</div><div class="lesson-hero"><div><span class="eyebrow">MODUL PEMBELAJARAN</span><h1>${m.icon} ${m.title}</h1><p class="lead">${m.desc}</p></div><div class="lesson-art">${m.icon}</div></div><div class="panel lesson-panel"><h2>${m.title==="intro"?"Apakah Komputer?":m.title}</h2><p>${m.body}</p><h3>Perkara penting</h3><ul class="point-list">${m.points.map(p=>`<li>${p}</li>`).join("")}</ul><div class="tip">💡 <b>Ingat:</b> Fahami fungsi setiap komponen sebelum meneruskan aktiviti.</div><div class="actions"><button class="btn outline" data-page="modules">← Kembali ke modul</button><button class="btn primary" data-page="activity">Cuba aktiviti →</button></div></div></section></div>`);
 wireSide();
}
const pairs=[["CPU","Memproses data"],["RAM","Menyimpan data sementara"],["Papan Induk","Menghubungkan semua komponen"],["HDD / SSD","Menyimpan data secara kekal"]];
function activity(){
 shell(`<section class="narrow page-card"><span class="eyebrow">CABARAN INTERAKTIF</span><h1>Padankan Komponen dengan Fungsinya</h1><p class="lead">Pilih satu komponen, kemudian pilih fungsi yang sepadan.</p><div class="matching"><div><h3>Komponen</h3>${pairs.map((p,i)=>`<button class="match-item component" data-index="${i}">${["🧠","💾","🟩","🗄️"][i]} ${p[0]}</button>`).join("")}</div><div><h3>Fungsi</h3>${[2,0,3,1].map(i=>`<button class="match-item function" data-answer="${i}">${pairs[i][1]}</button>`).join("")}</div></div><p id="match-feedback" class="feedback">Pilih komponen dan fungsi yang sepadan.</p><div class="actions"><button class="btn outline" data-page="modules">Kembali</button><button class="btn primary" id="check-matches">Semak Jawapan</button></div></section>`);
 let selected=null, matched={}; app.querySelectorAll(".component").forEach(b=>b.onclick=()=>{selected=Number(b.dataset.index);app.querySelectorAll(".component").forEach(x=>x.classList.toggle("chosen",x===b));});
 app.querySelectorAll(".function").forEach(b=>b.onclick=()=>{if(selected===null){toast("Pilih komponen dahulu.");return;}matched[selected]=Number(b.dataset.answer);b.classList.add("chosen");});
 document.querySelector("#check-matches").onclick=()=>{let correct=pairs.filter((p,i)=>matched[i]===i).length;const f=document.querySelector("#match-feedback");f.textContent=`Anda mendapat ${correct}/4 padanan yang betul.`;f.className="feedback "+(correct===4?"good":"");toast(correct===4?"Hebat! Semua padanan betul.":"Cuba semak semula padanan anda.");};
}
function quiz(){
 state.quizIndex=Math.min(state.quizIndex,questions.length-1);
 const q=questions[state.quizIndex], answer=state.answers[state.quizIndex];
 shell(`<section class="narrow page-card quiz-page"><span class="eyebrow">UJI KEFAHAMAN</span><div class="quiz-top"><h1>Kuiz Computer Explorer</h1><b>Soalan ${state.quizIndex+1} daripada ${questions.length}</b></div><div class="progress-line"><span style="width:${(state.quizIndex+1)/questions.length*100}%"></span></div><h2>${q[0]}</h2><div class="answer-list">${q[1].map((a,i)=>`<button class="answer ${answer===i?"chosen":""}" data-answer="${i}"><b>${"ABCD"[i]}</b>${a}</button>`).join("")}</div><div class="actions between"><button class="btn outline" id="prev" ${state.quizIndex===0?"disabled":""}>← Sebelumnya</button><button class="btn primary" id="next">${state.quizIndex===questions.length-1?"Hantar Kuiz":"Seterusnya →"}</button></div></section>`);
 app.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{state.answers[state.quizIndex]=Number(b.dataset.answer);quiz()});
 document.querySelector("#prev").onclick=()=>{state.quizIndex--;quiz()};
 document.querySelector("#next").onclick=()=>{if(state.answers[state.quizIndex]===undefined){toast("Sila pilih satu jawapan.");return;}if(state.quizIndex<questions.length-1){state.quizIndex++;quiz();}else finishQuiz();};
}
async function finishQuiz(){
 const correct=questions.reduce((n,q,i)=>n+(state.answers[i]===q[2]?1:0),0), percent=Math.round(correct/questions.length*100);
 state.lastResult={score:correct,total:questions.length,percent,answers:[...state.answers]};
 if(configured && state.user && !state.demo){
   const {error}=await supabase.from("quiz_attempts").insert({user_id:state.user.id,quiz_title:"Kuiz Computer Explorer",score:correct,total_questions:questions.length,percentage:percent,answers:state.answers});
   if(error)toast("Keputusan dipaparkan tetapi belum disimpan: "+error.message);
 }
 setPage("result");
}
function result(){
 const r=state.lastResult||{score:0,total:10,percent:0,answers:[]};
 shell(`<section class="result-card"><div class="confetti">✦　✧　✦　✧　✦</div><div class="trophy">🏆</div><span class="eyebrow">KEPUTUSAN KUIZ</span><h1>${r.percent>=80?"Tahniah!":"Teruskan Usaha!"}</h1><p>${r.percent>=80?"Anda telah mencapai sasaran pembelajaran.":"Jangan putus asa. Ulang kaji modul dan cuba lagi."}</p><div class="score-box"><div><small>Markah Anda</small><b>${r.score} / ${r.total}</b></div><div><small>Peratus</small><b>${r.percent}%</b></div></div><div class="actions centered"><button class="btn outline" data-page="home">⌂ Menu Utama</button><button class="btn primary" id="retry">↻ Cuba Lagi</button><button class="btn outline" id="review">Lihat Jawapan</button></div></section>`);
 document.querySelector("#retry").onclick=()=>{state.answers=[];state.quizIndex=0;setPage("quiz")};
 document.querySelector("#review").onclick=()=>setPage("review");
}
function review(){
 const r=state.lastResult||{answers:[]};
 shell(`<section class="narrow page-card"><span class="eyebrow">SEMAKAN PEMBELAJARAN</span><h1>Semakan Jawapan</h1>${questions.map((q,i)=>`<div class="review-item"><b>${i+1}. ${q[0]}</b><p class="${r.answers[i]===q[2]?"correct":"wrong"}">Jawapan anda: ${esc(q[1][r.answers[i]]??"Tiada jawapan")}</p><p class="correct">Jawapan betul: ${q[1][q[2]]}</p></div>`).join("")}<button class="btn primary" data-page="modules">Kembali ke modul</button></section>`);
}
async function reports(){
 let attempts=[];
 if(configured && state.user && !state.demo){
   const query=state.profile?.role==="teacher"?supabase.from("quiz_attempts").select("*,profiles(full_name)").order("created_at",{ascending:false}).limit(100):supabase.from("quiz_attempts").select("*").eq("user_id",state.user.id).order("created_at",{ascending:false});
   const {data,error}=await query;if(!error)attempts=data||[];
 } else if(state.lastResult){attempts=[{score:state.lastResult.score,total_questions:state.lastResult.total,percentage:state.lastResult.percent,created_at:new Date().toISOString()}];}
 const teacher=state.profile?.role==="teacher";
 shell(`<div class="workspace">${sidebar("reports")}<section class="work-content"><span class="eyebrow">ANALITIK PEMBELAJARAN</span><h1>Laporan Kemajuan</h1><p class="lead">${teacher?"Ringkasan pencapaian kuiz pelajar.":"Pantau pencapaian pembelajaran anda."}</p><div class="stat-grid"><div class="stat-card blue"><span>📊</span><small>Jumlah percubaan</small><b>${attempts.length}</b></div><div class="stat-card green"><span>🏆</span><small>Purata markah</small><b>${attempts.length?Math.round(attempts.reduce((a,x)=>a+(x.percentage||0),0)/attempts.length):0}%</b></div><div class="stat-card yellow"><span>🎯</span><small>Capai 80%</small><b>${attempts.filter(x=>(x.percentage||0)>=80).length}</b></div></div><div class="panel"><h2>${teacher?"Rekod percubaan pelajar":"Sejarah kuiz saya"}</h2>${attempts.length?`<div class="table-wrap"><table><thead><tr>${teacher?"<th>Pelajar</th>":""}<th>Tarikh</th><th>Markah</th><th>Peratus</th><th>Status</th></tr></thead><tbody>${attempts.map(a=>`<tr>${teacher?`<td>${esc(a.profiles?.full_name||a.profiles?.email||"Pelajar")}</td>`:""}<td>${new Date(a.created_at).toLocaleDateString("ms-MY")}</td><td>${a.score}/${a.total_questions}</td><td>${a.percentage}%</td><td><span class="status ${a.percentage>=80?"pass":"retry"}">${a.percentage>=80?"Lulus":"Perlu ulang kaji"}</span></td></tr>`).join("")}</tbody></table></div>`:"<p class='empty'>Belum ada rekod kuiz. Jawab kuiz untuk mula merekod kemajuan.</p>"}</div></section></div>`);
 wireSide();
}
function about(){
 shell(`<section class="narrow page-card"><span class="eyebrow">TENTANG SISTEM</span><h1>Computer Explorer LMS</h1><p class="lead">Sistem Pengurusan Pembelajaran berasaskan modul pembelajaran interaktif perkakasan komputer.</p><div class="about-icon">🖥️</div><h2>Belajar dengan lebih menarik</h2><p>Computer Explorer membantu pelajar mengenali komponen asas komputer, memahami fungsi setiap komponen dan menguji pengetahuan melalui aktiviti serta kuiz.</p><div class="tip">Versi prototaip pendidikan · Bahasa Melayu</div></section>`);
}
function profile(){
 shell(`<div class="workspace">${sidebar("profile")}<section class="work-content"><span class="eyebrow">AKAUN SAYA</span><h1>Profil Pengguna</h1><div class="panel profile-panel"><div class="avatar big">${initials(state.profile?.full_name)}</div><h2>${esc(state.profile?.full_name||"Pengguna")}</h2><p>${esc(state.user?.email||"Akaun demo")}</p><span class="status">${state.profile?.role==="teacher"?"Guru/Pensyarah":"Pelajar"}</span><p class="muted">Peranan guru hanya boleh diberikan oleh pentadbir melalui Supabase.</p></div></section></div>`);
 wireSide();
}
function wireSide(){app.querySelectorAll(".sidebar [data-page]").forEach(b=>b.onclick=()=>setPage(b.dataset.page));}
async function signOut(){if(configured&&!state.demo)await supabase.auth.signOut();state.user=null;state.profile=null;state.demo=false;state.page="home";render();}
function render(){
 if(!state.page)state.page="home";
 if(!state.user && ["dashboard","lesson","activity","quiz","result","review","reports","profile"].includes(state.page))state.page="auth";
 switch(state.page){
  case "home":home();break;case "auth":authPage();break;case "dashboard":dashboard();break;case "objectives":objectives();break;case "modules":modulesPage();break;case "lesson":lesson();break;case "activity":activity();break;case "quiz":quiz();break;case "result":result();break;case "review":review();break;case "reports":reports();break;case "about":about();break;case "profile":profile();break;default:home();
 }
}
boot();
