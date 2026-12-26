import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import { Home, BookOpen, ClipboardList, ChartNoAxesColumn, UserRound, Settings, LogOut, Menu, Users, FolderKanban, FileCheck2, GraduationCap, Search, Bell, Plus, UploadCloud, Eye, EyeOff } from 'lucide-react'

const studentNav = [
  ['Dashboard','/student',Home],['Objektif Pembelajaran','/student/objectives',GraduationCap],
  ['Modul Pembelajaran','/student/modules',BookOpen],['Tugasan','/student/assignments',ClipboardList],
  ['Kemajuan Saya','/student/progress',ChartNoAxesColumn],['Profil Saya','/student/profile',UserRound]
]
const lecturerNav = [
  ['Dashboard','/lecturer',Home],['Urus Modul','/lecturer/modules',BookOpen],
  ['Urus Tugasan','/lecturer/assignments',ClipboardList],['Semakan Hantaran','/lecturer/review',FileCheck2],
  ['Pengurusan Pelajar','/lecturer/students',Users],['Laporan Kemajuan','/lecturer/reports',ChartNoAxesColumn],
  ['Profil Pensyarah','/lecturer/profile',UserRound]
]
function Login({onLogin}) {
  const [role,setRole]=useState('student'), [email,setEmail]=useState(''), [password,setPassword]=useState(''), [show,setShow]=useState(false), [busy,setBusy]=useState(false), [error,setError]=useState('')
  async function submit(e){e.preventDefault();setBusy(true);setError('')
    if(!supabase){setError('Sambungan Supabase belum ditetapkan. Sila lengkapkan fail .env.');setBusy(false);return}
    const {data,error}=await supabase.auth.signInWithPassword({email,password})
    if(error){setError(error.message);setBusy(false);return}
    const {data:profile}=await supabase.from('profiles').select('role,full_name').eq('id',data.user.id).single()
    if(!profile || profile.role!==role){await supabase.auth.signOut();setError('Peranan akaun tidak sepadan.');setBusy(false);return}
    onLogin(data.user,profile)
  }
  return <main className="login-wrap"><section className="login-card"><div className="brand-mark"><GraduationCap size={27}/></div><p className="eyebrow">PLATFORM PEMBELAJARAN DIGITAL</p><h1>Computer Explorer <span>LMS 2.0</span></h1><p className="muted">Sila log masuk untuk meneruskan pembelajaran.</p>
  <form onSubmit={submit}><label>Log masuk sebagai</label><div className="role-select"><button type="button" className={role==='student'?'selected':''} onClick={()=>setRole('student')}>Pelajar</button><button type="button" className={role==='lecturer'?'selected':''} onClick={()=>setRole('lecturer')}>Pensyarah</button></div>
  <label>Emel</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@contoh.com" required/>
  <label>Kata laluan</label><div className="password"><input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan kata laluan" required/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
  {error&&<p className="error">{error}</p>}<button className="primary full" disabled={busy}>{busy?'Sedang log masuk...':'Log Masuk'}</button>
  <button type="button" className="text-button" onClick={async()=>{if(!supabase||!email)return setError('Masukkan emel terlebih dahulu.');const {error}=await supabase.auth.resetPasswordForEmail(email);setError(error?error.message:'Pautan tetapan semula dihantar jika akaun wujud.')}}>Lupa kata laluan?</button></form>
  <p className="tiny">Akses dilindungi melalui pengesahan akaun.</p></section></main>
}
function Shell({profile,role,onLogout,children}) {
 const [open,setOpen]=useState(false), nav=role==='lecturer'?lecturerNav:studentNav
 return <div className="app-shell"><aside className={open?'sidebar open':'sidebar'}><div className="brand"><div className="brand-mark small"><GraduationCap/></div><div><b>Computer Explorer</b><small>LMS VERSION 2.0</small></div></div><div className="nav-label">MENU UTAMA</div>{nav.map(([label,path,Icon])=><NavLink end to={path} key={path} onClick={()=>setOpen(false)} className={({isActive})=>isActive?'nav-item active':'nav-item'}><Icon size={18}/>{label}</NavLink>)}<div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{(profile?.full_name||'U').slice(0,1).toUpperCase()}</div><div><b>{profile?.full_name||'Pengguna'}</b><small>{role==='lecturer'?'Pensyarah':'Pelajar'}</small></div></div><button className="nav-item logout" onClick={onLogout}><LogOut size={18}/>Log Keluar</button></div></aside>
 <section className="main-area"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setOpen(!open)}><Menu/></button><div><b>{role==='lecturer'?'Ruang Pensyarah':'Ruang Pelajar'}</b><small> / Computer Explorer LMS</small></div><div className="top-actions"><button className="icon-btn"><Bell size={19}/></button><div className="avatar">{(profile?.full_name||'U').slice(0,1).toUpperCase()}</div></div></header><main className="page">{children}</main></section></div>
}
function PageHead({kicker,title,desc,action}){return <div className="page-head"><div><p className="eyebrow">{kicker}</p><h1>{title}</h1><p className="muted">{desc}</p></div>{action}</div>}
function Stat({label,value,sub,icon:Icon}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={19}/></span></div><strong>{value}</strong><small>{sub}</small></div>}
function Dashboard({role,profile}){const lecturer=role==='lecturer';return <><PageHead kicker="RINGKASAN" title={`Selamat datang, ${profile?.full_name|| (lecturer?'Pensyarah':'Pelajar')}`} desc={lecturer?'Pantau pengurusan pembelajaran dan aktiviti pelajar.':'Teruskan pembelajaran dan semak tugasan anda.'}/><div className="stats-grid">{(lecturer?[['Jumlah Pelajar','0','Pelajar berdaftar',Users],['Modul Aktif','0','Modul diterbitkan',BookOpen],['Perlu Disemak','0','Hantaran menunggu',FileCheck2],['Tugasan Dinilai','0','Telah diberikan markah',ClipboardList]]:[['Jumlah Modul','0','Modul tersedia',BookOpen],['Modul Selesai','0','Modul ditandakan selesai',FolderKanban],['Tugasan Aktif','0','Tugasan perlu dihantar',ClipboardList],['Kemajuan','0%','Kemajuan pembelajaran',ChartNoAxesColumn]]).map(x=><Stat key={x[0]} label={x[0]} value={x[1]} sub={x[2]} icon={x[3]}/>)}</div><div className="content-grid"><section className="panel"><div className="panel-head"><h3>{lecturer?'Aktiviti Pengurusan':'Teruskan Pembelajaran'}</h3><span className="pill">Ringkasan</span></div><div className="empty"><div className="empty-icon"><BookOpen/></div><b>Belum ada rekod untuk dipaparkan</b><p>Data akan dipaparkan selepas modul dan tugasan dimasukkan ke dalam sistem.</p></div></section><section className="panel"><h3>Maklumat Sistem</h3><div className="notice"><b>Computer Explorer LMS 2.0</b><p>Platform pengurusan modul pembelajaran, tugasan, penghantaran dan pemantauan kemajuan.</p></div><div className="notice pale"><b>Tiada kuiz atau peperiksaan</b><p>Sistem ini memberi tumpuan kepada bahan pembelajaran dan pengurusan tugasan.</p></div></section></div></>}
function GenericPage({role,path}){const [items,setItems]=useState([]),[title,setTitle]=useState(''),[desc,setDesc]=useState(''),[message,setMessage]=useState('');const lecturer=role==='lecturer';const cfg={
 objectives:['OBJEKTIF PEMBELAJARAN','Objektif Pembelajaran','Pengenalan kursus dan hasil pembelajaran yang perlu dicapai.'],
 modules:lecturer?['PENGURUSAN KANDUNGAN','Urus Modul','Cipta, kemas kini dan terbitkan bahan pembelajaran.']:['PEMBELAJARAN','Modul Pembelajaran','Akses nota, PDF, video dan sumber pembelajaran.'],
 assignments:lecturer?['PENGURUSAN TUGASAN','Urus Tugasan','Tetapkan arahan, tarikh buka, tarikh tutup dan markah.']:['AKTIVITI AKADEMIK','Tugasan Saya','Semak arahan, tarikh akhir dan status penghantaran.'],
 progress:['ANALITIK','Kemajuan Saya','Pantau penyelesaian modul dan rekod tugasan.'],
 profile:['AKAUN','Profil Pengguna','Maklumat dan tetapan profil anda.'],
 review:['PENILAIAN','Semakan Hantaran','Semak fail yang dihantar, beri markah dan maklum balas.'],
 students:['PENGURUSAN','Pengurusan Pelajar','Cari pelajar dan lihat rekod pembelajaran.'],
 reports:['PELAPORAN','Laporan Kemajuan','Analisis kemajuan dan eksport laporan.']
 }[path]||['PENGURUSAN','Halaman','Maklumat sistem'];
 async function load(){if(!supabase)return;let q=path==='modules'?supabase.from('modules').select('*').order('created_at',{ascending:false}):path==='assignments'?supabase.from('assignments').select('*').order('created_at',{ascending:false}):null;if(q){const {data,error}=await q;if(error)setMessage(error.message);else setItems(data||[])}}
 useEffect(()=>{load()},[path]);
 async function add(e){e.preventDefault();if(!supabase){setMessage('Sambungan Supabase belum dikonfigurasi.');return}const table=path==='modules'?'modules':'assignments';const {error}=await supabase.from(table).insert({title,description:desc});if(error)setMessage(error.message);else{setTitle('');setDesc('');setMessage('Rekod berjaya ditambah.');load()}}
 return <><PageHead kicker={cfg[0]} title={cfg[1]} desc={cfg[2]}/>{lecturer&&(path==='modules'||path==='assignments')&&<form className="panel add-form" onSubmit={add}><h3>{path==='modules'?'Tambah Modul':'Cipta Tugasan'}</h3><div className="form-row"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Tajuk" required/><input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Penerangan ringkas"/></div><button className="primary"><Plus size={17}/> Simpan</button>{message&&<p className="muted">{message}</p>}</form>}
 {(path==='profile')?<section className="panel profile-panel"><div className="avatar large">U</div><h3>Profil Akaun</h3><p className="muted">Maklumat profil dipautkan kepada akaun Supabase.</p><p>Peranan: <b>{role==='lecturer'?'Pensyarah':'Pelajar'}</b></p></section>:null}
 {path==='progress'||path==='reports'?<section className="panel"><h3>Ringkasan Kemajuan</h3><div className="empty"><ChartNoAxesColumn/><b>Belum ada data analitik</b><p>Rekod akan dikira secara automatik apabila aktiviti pembelajaran direkodkan.</p></div></section>:null}
 {path==='review'||path==='students'||path==='objectives'?<section className="panel"><div className="empty"><FolderKanban/><b>Tiada rekod tersedia</b><p>Maklumat akan dipaparkan apabila data berkaitan dimasukkan.</p></div></section>:null}
 {(path==='modules'||path==='assignments')&&<section className="panel"><div className="panel-head"><h3>{lecturer?'Senarai Rekod':'Kandungan Tersedia'}</h3><span className="pill">{items.length} rekod</span></div>{items.length?items.map(it=><div className="record" key={it.id}><div className="record-icon">{path==='modules'?<BookOpen/>:<ClipboardList/>}</div><div><b>{it.title}</b><p>{it.description||'Tiada penerangan'}</p></div></div>):<div className="empty"><BookOpen/><b>Belum ada {path==='modules'?'modul':'tugasan'}</b><p>{lecturer?'Gunakan borang di atas untuk menambah rekod pertama.':'Rekod yang diterbitkan akan dipaparkan di sini.'}</p></div>}</section>}
 </>}
export default function App(){const [user,setUser]=useState(null),[profile,setProfile]=useState(null),[loading,setLoading]=useState(true),nav=useNavigate()
 useEffect(()=>{let active=true;async function init(){if(supabase){const {data}=await supabase.auth.getSession();if(data.session){const {data:p}=await supabase.from('profiles').select('role,full_name').eq('id',data.session.user.id).single();if(active&&p){setUser(data.session.user);setProfile(p)}}}if(active)setLoading(false)}init();if(supabase){const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{});return()=>{active=false;subscription.unsubscribe()}}return()=>{active=false}},[])
 async function logout(){if(supabase)await supabase.auth.signOut();setUser(null);setProfile(null);nav('/')}
 if(loading)return <div className="loading">Memuatkan Computer Explorer LMS...</div>
 if(!user)return <Login onLogin={(u,p)=>{setUser(u);setProfile(p);nav(p.role==='lecturer'?'/lecturer':'/student')}}/>
 const role=profile?.role==='lecturer'?'lecturer':'student',base=role==='lecturer'?'/lecturer':'/student'
 return <Shell profile={profile} role={role} onLogout={logout}><Routes><Route path="/" element={<Navigate to={base} replace/>}/><Route path="/student" element={role==='student'?<Dashboard role={role} profile={profile}/>:<Navigate to={base} replace/>}/><Route path="/lecturer" element={role==='lecturer'?<Dashboard role={role} profile={profile}/>:<Navigate to={base} replace/>}/>{['objectives','modules','assignments','progress','profile','review','students','reports'].map(p=><Route key={p} path={`/${role}/${p}`} element={<GenericPage role={role} path={p}/>}/>)}<Route path="*" element={<Navigate to={base} replace/>}/></Routes></Shell>
}