import { useState, useEffect, useRef, useCallback } from 'react'
import { adminApi, bookingApi, chatApi, portfolioApi, reviewApi, WS_URL } from '../api/client'

const fmt = (iso) => iso ? new Date(iso).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '—'
const fmtTime = (iso) => iso ? new Date(iso).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : ''

const STATUS_COLORS = {
  pending:   { bg:'rgba(244,196,48,0.15)',  text:'#f4c430', border:'rgba(244,196,48,0.3)' },
  confirmed: { bg:'rgba(0,201,167,0.15)',   text:'#00c9a7', border:'rgba(0,201,167,0.3)' },
  completed: { bg:'rgba(124,131,253,0.15)', text:'#7c83fd', border:'rgba(124,131,253,0.3)' },
  cancelled: { bg:'rgba(255,107,107,0.15)', text:'#ff6b6b', border:'rgba(255,107,107,0.3)' },
}
const Badge = ({ status }) => {
  const c = STATUS_COLORS[status] || STATUS_COLORS.pending
  return <span style={{ background:c.bg, color:c.text, border:`1px solid ${c.border}`, padding:'4px 12px', borderRadius:20, fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>{status}</span>
}
const TABS  = ['Dashboard','Bookings','Live Chat','Email','Schedule','Templates','Portfolio','Reviews']
const ICONS = ['📊','📋','💬','✉️','📅','📝','🖼️','⭐']

/* ── Login ── */
function LoginScreen({ onLogin }) {
  const [u,setU]=useState(''); const [p,setP]=useState(''); const [err,setErr]=useState(''); const [loading,setLoading]=useState(false)
  const inp = { width:'100%', padding:'14px 18px', borderRadius:12, background:'rgba(17,34,64,0.8)', border:'1px solid rgba(204,214,246,0.12)', color:'#f8f9fa', fontSize:14, outline:'none', boxSizing:'border-box' }
  const submit = async () => {
    if(!u||!p) return; setLoading(true); setErr('')
    try { const r=await adminApi.login(u,p); localStorage.setItem('kk_token',r.data.access_token); onLogin() }
    catch { setErr('Invalid credentials.') } finally { setLoading(false) }
  }
  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#0a1628,#112240)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ width:420, background:'rgba(17,34,64,0.7)', border:'1px solid rgba(0,201,167,0.2)', borderRadius:24, padding:48, backdropFilter:'blur(20px)', boxShadow:'0 32px 80px rgba(0,0,0,0.5)' }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ fontSize:44, marginBottom:12 }}>🔐</div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:28, color:'#f8f9fa', marginBottom:6 }}>Admin Portal</h1>
          <p style={{ color:'#8892b0', fontSize:13 }}>Kixx Kleen Company Limited</p>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            <label htmlFor="adm-user" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Username</label>
            <input id="adm-user" name="username" autoComplete="username" placeholder="admin" value={u} onChange={e=>setU(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} style={inp}/>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            <label htmlFor="adm-pass" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Password</label>
            <input id="adm-pass" name="password" type="password" autoComplete="current-password" placeholder="••••••••" value={p} onChange={e=>setP(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} style={inp}/>
          </div>
          {err && <p style={{ color:'#ff6b6b', fontSize:13, margin:0 }}>⚠ {err}</p>}
          <button onClick={submit} disabled={loading} style={{ background:'linear-gradient(135deg,#00c9a7,#00a98a)', border:'none', borderRadius:12, padding:'16px', color:'#0a1628', fontWeight:700, fontSize:15, cursor:loading?'not-allowed':'pointer', marginTop:8 }}>{loading?'Signing in...':'Sign In'}</button>
        </div>
      </div>
    </div>
  )
}

/* ── Dashboard ── */
function DashboardTab({ stats, bookings }) {
  const tiles = [
    { label:'Total Bookings', value:stats?.total_bookings??'—', icon:'📋', color:'#7c83fd' },
    { label:'Pending',        value:stats?.pending??'—',        icon:'⏳', color:'#f4c430' },
    { label:'Confirmed',      value:stats?.confirmed??'—',      icon:'✅', color:'#00c9a7' },
    { label:'Completed',      value:stats?.completed??'—',      icon:'🏆', color:'#25D366' },
    { label:'Active Chats',   value:stats?.active_chats??'—',   icon:'💬', color:'#00c9a7' },
    { label:'Unread Emails',  value:stats?.unread_emails??'—',  icon:'✉️', color:'#ff6b6b' },
    { label:'Est. Revenue',   value:stats?`₦${(stats.total_revenue_estimate||0).toLocaleString()}`:'—', icon:'💰', color:'#f4c430' },
    { label:'Cancelled',      value:stats?.cancelled??'—',      icon:'❌', color:'#ff6b6b' },
  ]
  return (
    <div>
      <h2 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:26, marginBottom:28 }}>Dashboard Overview</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:18, marginBottom:40 }}>
        {tiles.map(t=>(
          <div key={t.label} style={{ background:'rgba(17,34,64,0.6)', border:`1px solid ${t.color}22`, borderRadius:16, padding:'24px 20px', transition:'transform 0.2s' }}
            onMouseEnter={e=>e.currentTarget.style.transform='translateY(-4px)'} onMouseLeave={e=>e.currentTarget.style.transform='translateY(0)'}>
            <div style={{ fontSize:28, marginBottom:12 }}>{t.icon}</div>
            <div style={{ fontSize:32, fontWeight:900, color:t.color, fontFamily:'var(--font-display)' }}>{t.value}</div>
            <div style={{ fontSize:12, color:'#8892b0', marginTop:6, textTransform:'uppercase', letterSpacing:1 }}>{t.label}</div>
          </div>
        ))}
      </div>
      <h3 style={{ color:'#ccd6f6', fontSize:18, marginBottom:16 }}>Recent Bookings</h3>
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead><tr style={{ borderBottom:'1px solid rgba(204,214,246,0.1)' }}>
            {['Client','Service','Date','Status'].map(h=><th key={h} style={{ padding:'10px 14px', textAlign:'left', color:'#8892b0', fontSize:11, textTransform:'uppercase', letterSpacing:1 }}>{h}</th>)}
          </tr></thead>
          <tbody>{(bookings||[]).slice(0,8).map(b=>(
            <tr key={b.id} style={{ borderBottom:'1px solid rgba(204,214,246,0.05)' }}>
              <td style={{ padding:'12px 14px', color:'#f8f9fa', fontSize:14 }}>{b.name}</td>
              <td style={{ padding:'12px 14px', color:'#8892b0', fontSize:13 }}>{b.service}</td>
              <td style={{ padding:'12px 14px', color:'#8892b0', fontSize:13 }}>{b.date}</td>
              <td style={{ padding:'12px 14px' }}><Badge status={b.status}/></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}

/* ── Bookings ── */
function BookingsTab({ bookings, onStatusChange, onDelete, loading }) {
  const [filter,setFilter]=useState('all')
  const filtered = filter==='all' ? bookings : bookings.filter(b=>b.status===filter)
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h2 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:26, margin:0 }}>Bookings</h2>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {['all','pending','confirmed','completed','cancelled'].map(s=>(
            <button key={s} onClick={()=>setFilter(s)} style={{ padding:'8px 16px', borderRadius:20, background:filter===s?'linear-gradient(135deg,#00c9a7,#00a98a)':'rgba(17,34,64,0.6)', border:filter===s?'none':'1px solid rgba(204,214,246,0.1)', color:filter===s?'#0a1628':'#8892b0', fontSize:12, fontWeight:filter===s?700:500, cursor:'pointer', textTransform:'capitalize' }}>{s}</button>
          ))}
        </div>
      </div>
      {loading ? <p style={{ color:'#8892b0', textAlign:'center', padding:40 }}>Loading bookings...</p>
      : filtered.length===0 ? <p style={{ color:'#8892b0', textAlign:'center', padding:40 }}>No bookings found.</p>
      : <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {filtered.map(b=>(
            <div key={b.id} style={{ background:'rgba(17,34,64,0.6)', border:'1px solid rgba(204,214,246,0.08)', borderRadius:16, padding:'20px 24px', display:'grid', gridTemplateColumns:'1fr auto', gap:16, alignItems:'start' }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
                  <span style={{ color:'#f8f9fa', fontWeight:700, fontSize:16 }}>{b.name}</span>
                  <Badge status={b.status}/>
                </div>
                <div style={{ display:'flex', gap:20, flexWrap:'wrap' }}>
                  {[['🧹',b.service],['📅',b.date+(b.time?` @ ${b.time}`:'')],['✉️',b.email],b.phone&&['📞',b.phone],b.address&&['📍',b.address],b.budget&&['💰',`₦${Number(b.budget).toLocaleString()}`]].filter(Boolean).map(([icon,val])=>(
                    <span key={val} style={{ color:'#8892b0', fontSize:13 }}>{icon} {val}</span>
                  ))}
                </div>
                {b.notes&&<p style={{ color:'#8892b0', fontSize:12, marginTop:8, fontStyle:'italic' }}>Note: {b.notes}</p>}
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8, minWidth:140 }}>
                <select value={b.status} onChange={e=>onStatusChange(b.id,e.target.value)} style={{ padding:'8px 12px', borderRadius:10, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(0,201,167,0.25)', color:'#f8f9fa', fontSize:12, cursor:'pointer', outline:'none' }}>
                  {['pending','confirmed','completed','cancelled'].map(s=><option key={s} value={s} style={{ background:'#112240', textTransform:'capitalize' }}>{s}</option>)}
                </select>
                <button onClick={()=>onDelete(b.id)} style={{ padding:'7px', background:'rgba(255,107,107,0.1)', border:'1px solid rgba(255,107,107,0.3)', borderRadius:10, color:'#ff6b6b', fontSize:12, cursor:'pointer', fontWeight:600 }}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>}
    </div>
  )
}

/* ── Live Chat ── */
function LiveChatTab() {
  const [sessions,setSessions]=useState([]); const [active,setActive]=useState(null)
  const [messages,setMessages]=useState([]); const [reply,setReply]=useState('')
  const [wsConn,setWsConn]=useState(false)
  const wsRef=useRef(null); const bottomRef=useRef(null)
  useEffect(()=>{ chatApi.sessions().then(r=>setSessions(r.data)).catch(()=>{}) },[])
  useEffect(()=>{
    const ws=new WebSocket(`${WS_URL.replace(/^http/,'ws')}/api/chat/ws/admin/live`)
    ws.onopen=()=>setWsConn(true); ws.onclose=()=>setWsConn(false)
    ws.onmessage=(e)=>{
      try {
        const d=JSON.parse(e.data)
        if(d.type==='new_message'){
          setSessions(prev=>{ const ex=prev.find(s=>s.id===d.session_id); if(ex) return prev.map(s=>s.id===d.session_id?{...s,message_count:(s.message_count||0)+1}:s); return [{id:d.session_id,name:d.name,email:d.email,is_active:true,created_at:new Date().toISOString(),message_count:1},...prev] })
          if(active===d.session_id) setMessages(prev=>[...prev,{id:d.id,sender:'user',text:d.text,created_at:d.created_at}])
        }
        if(d.type==='admin_reply'&&active===d.session_id) setMessages(prev=>[...prev,{id:d.id,sender:'admin',text:d.text,created_at:d.created_at}])
      } catch{}
    }
    wsRef.current=ws; return()=>ws.close()
  },[active])
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth'}) },[messages])
  const sel=async(id)=>{ setActive(id); try{ const r=await chatApi.messages(id); setMessages(r.data) }catch{} }
  const sendReply=()=>{ const t=reply.trim(); if(!t||!active||wsRef.current?.readyState!==WebSocket.OPEN) return; wsRef.current.send(JSON.stringify({session_id:active,text:t})); setReply('') }
  return (
    <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:20, height:600 }}>
      <div style={{ background:'rgba(17,34,64,0.5)', borderRadius:16, border:'1px solid rgba(204,214,246,0.08)', overflowY:'auto' }}>
        <div style={{ padding:'12px 16px', borderBottom:'1px solid rgba(204,214,246,0.08)', display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ width:8,height:8,borderRadius:'50%',background:wsConn?'#25D366':'#ff6b6b',display:'inline-block' }}/>
          <span style={{ color:wsConn?'#25D366':'#ff6b6b', fontSize:12, fontWeight:600 }}>{wsConn?'Live':'Disconnected'}</span>
        </div>
        {sessions.length===0?<p style={{ color:'#8892b0', fontSize:13, padding:20, textAlign:'center' }}>No sessions yet.</p>
        :sessions.map(s=>(
          <div key={s.id} onClick={()=>sel(s.id)} style={{ padding:'14px 16px', cursor:'pointer', background:active===s.id?'rgba(0,201,167,0.1)':'transparent', borderLeft:active===s.id?'3px solid #00c9a7':'3px solid transparent', borderBottom:'1px solid rgba(204,214,246,0.05)', transition:'all 0.2s' }}>
            <div style={{ display:'flex', justifyContent:'space-between' }}>
              <span style={{ color:'#f8f9fa', fontSize:14, fontWeight:600 }}>{s.name||'Visitor'}</span>
              <span style={{ width:8,height:8,borderRadius:'50%',background:s.is_active?'#25D366':'#8892b0' }}/>
            </div>
            <div style={{ color:'#8892b0', fontSize:11, marginTop:2 }}>{s.email||'No email'} · {s.message_count} msgs</div>
          </div>
        ))}
      </div>
      <div style={{ background:'rgba(17,34,64,0.5)', borderRadius:16, border:'1px solid rgba(204,214,246,0.08)', display:'flex', flexDirection:'column' }}>
        {!active?<div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center' }}><p style={{ color:'#8892b0' }}>← Select a session</p></div>:(
          <>
            <div style={{ padding:'14px 18px', borderBottom:'1px solid rgba(204,214,246,0.08)' }}>
              <span style={{ color:'#f8f9fa', fontWeight:700 }}>{sessions.find(s=>s.id===active)?.name||'Visitor'}</span>
              <span style={{ color:'#8892b0', fontSize:12, marginLeft:10 }}>{sessions.find(s=>s.id===active)?.email||''}</span>
            </div>
            <div style={{ flex:1, overflowY:'auto', padding:'16px', display:'flex', flexDirection:'column', gap:10, minHeight:320, maxHeight:420 }}>
              {messages.map((m,i)=>(
                <div key={m.id||i} style={{ display:'flex', justifyContent:m.sender==='admin'?'flex-end':'flex-start' }}>
                  <div style={{ maxWidth:'72%', padding:'10px 14px', borderRadius:14, background:m.sender==='admin'?'linear-gradient(135deg,#00c9a7,#00a98a)':m.sender==='bot'?'rgba(124,131,253,0.15)':'rgba(10,22,40,0.8)', color:m.sender==='admin'?'#0a1628':'#ccd6f6', fontSize:13, lineHeight:1.6, borderWidth:m.sender!=='admin'?'1px':'0', borderStyle:'solid', borderColor:'rgba(204,214,246,0.08)', borderBottomRightRadius:m.sender==='admin'?4:14, borderBottomLeftRadius:m.sender==='admin'?14:4 }}>
                    <div style={{ fontSize:10, color:m.sender==='admin'?'rgba(10,22,40,0.6)':'#8892b0', marginBottom:3, textTransform:'capitalize' }}>{m.sender} · {fmtTime(m.created_at)}</div>
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={bottomRef}/>
            </div>
            <div style={{ padding:'12px 14px', borderTop:'1px solid rgba(204,214,246,0.08)', display:'flex', gap:10 }}>
              <label htmlFor="chat-reply" style={{ display:'none' }}>Reply message</label>
              <input id="chat-reply" name="chat_reply" value={reply} onChange={e=>setReply(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendReply()} placeholder="Type reply..." style={{ flex:1, padding:'11px 14px', borderRadius:10, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(0,201,167,0.2)', color:'#f8f9fa', fontSize:13, outline:'none' }}/>
              <button onClick={sendReply} style={{ padding:'11px 20px', background:'linear-gradient(135deg,#00c9a7,#00a98a)', border:'none', borderRadius:10, color:'#0a1628', fontWeight:700, cursor:'pointer' }}>Send</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ── Email ── */
function EmailTab() {
  const [emails,setEmails]=useState([]); const [loading,setLoading]=useState(false)
  const [compose,setCompose]=useState(false); const [form,setForm]=useState({to:'',subject:'',body:'',tag:'sent'})
  const [selected,setSelected]=useState(null); const [sending,setSending]=useState(false)
  const load=useCallback(async()=>{ setLoading(true); try{const r=await adminApi.emails();setEmails(r.data)}catch{} setLoading(false)},[])
  useEffect(()=>{ load() },[load])
  const markRead=async(id)=>{ await adminApi.markRead(id); setEmails(prev=>prev.map(e=>e.id===id?{...e,is_read:true}:e)) }
  const del=async(id)=>{ await adminApi.deleteEmail(id); setEmails(prev=>prev.filter(e=>e.id!==id)); if(selected?.id===id)setSelected(null) }
  const send=async()=>{ if(!form.to||!form.subject||!form.body) return; setSending(true); try{ await adminApi.sendEmail(form); setCompose(false); setForm({to:'',subject:'',body:'',tag:'sent'}); load() }catch(err){ alert(err.response?.data?.detail||'Send failed.') } setSending(false) }
  const inp={ width:'100%', padding:'12px 16px', borderRadius:10, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(204,214,246,0.12)', color:'#f8f9fa', fontSize:13, outline:'none', boxSizing:'border-box' }
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <h2 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:26, margin:0 }}>Email Inbox</h2>
        <button onClick={()=>setCompose(c=>!c)} style={{ background:'linear-gradient(135deg,#00c9a7,#00a98a)', border:'none', borderRadius:10, padding:'11px 22px', color:'#0a1628', fontWeight:700, fontSize:13, cursor:'pointer' }}>✉ Compose</button>
      </div>
      {compose&&(
        <div style={{ background:'rgba(17,34,64,0.7)', border:'1px solid rgba(0,201,167,0.2)', borderRadius:16, padding:28, marginBottom:24 }}>
          <h3 style={{ color:'#f8f9fa', marginBottom:20, fontSize:18 }}>Compose Email</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div><label htmlFor="em-to" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:6 }}>To</label><input id="em-to" name="email_to" type="email" placeholder='Email or "all-clients@broadcast" for bulk' value={form.to} onChange={e=>setForm(f=>({...f,to:e.target.value}))} style={inp}/></div>
            <div><label htmlFor="em-subj" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:6 }}>Subject</label><input id="em-subj" name="email_subject" type="text" placeholder="Email subject" value={form.subject} onChange={e=>setForm(f=>({...f,subject:e.target.value}))} style={inp}/></div>
            <div><label htmlFor="em-body" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:6 }}>Body</label><textarea id="em-body" name="email_body" rows={8} placeholder="Message body..." value={form.body} onChange={e=>setForm(f=>({...f,body:e.target.value}))} style={{ ...inp, resize:'vertical' }}/></div>
            <div style={{ display:'flex', gap:12 }}>
              <button onClick={send} disabled={sending} style={{ background:'linear-gradient(135deg,#00c9a7,#00a98a)', border:'none', borderRadius:10, padding:'12px 28px', color:'#0a1628', fontWeight:700, cursor:sending?'not-allowed':'pointer' }}>{sending?'Sending...':'Send Email'}</button>
              <button onClick={()=>setCompose(false)} style={{ background:'transparent', border:'1px solid rgba(204,214,246,0.2)', borderRadius:10, padding:'12px 20px', color:'#8892b0', cursor:'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:selected?'1fr 1fr':'1fr', gap:20 }}>
        <div>
          {loading?<p style={{ color:'#8892b0', padding:20 }}>Loading...</p>
          :emails.length===0?<p style={{ color:'#8892b0', padding:20 }}>No emails yet.</p>
          :emails.map(e=>(
            <div key={e.id} onClick={()=>{ setSelected(e); !e.is_read&&markRead(e.id) }} style={{ padding:'16px 18px', cursor:'pointer', background:selected?.id===e.id?'rgba(0,201,167,0.08)':'rgba(17,34,64,0.4)', borderLeft:`3px solid ${e.is_read?'transparent':'#00c9a7'}`, borderBottom:'1px solid rgba(204,214,246,0.06)', transition:'all 0.2s' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ color:e.is_read?'#8892b0':'#f8f9fa', fontWeight:e.is_read?400:700, fontSize:14 }}>{e.is_inbound?e.from_name||e.to_email:`→ ${e.to_email}`}</span>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span style={{ fontSize:10, color:'#8892b0' }}>{fmt(e.created_at)}</span>
                  <button onClick={ev=>{ ev.stopPropagation(); del(e.id) }} style={{ background:'none', border:'none', color:'#ff6b6b', cursor:'pointer', fontSize:14 }}>🗑</button>
                </div>
              </div>
              <div style={{ color:'#ccd6f6', fontSize:13, marginTop:2, fontWeight:e.is_read?400:600 }}>{e.subject}</div>
              <div style={{ color:'#8892b0', fontSize:12, marginTop:2 }}>{e.body.substring(0,80)}...</div>
            </div>
          ))}
        </div>
        {selected&&(
          <div style={{ background:'rgba(17,34,64,0.5)', border:'1px solid rgba(204,214,246,0.08)', borderRadius:16, padding:28 }}>
            <h4 style={{ color:'#f8f9fa', marginBottom:8, fontSize:17 }}>{selected.subject}</h4>
            <p style={{ color:'#8892b0', fontSize:12, marginBottom:20 }}>{selected.is_inbound?`From: ${selected.from_name||selected.to_email}`:`To: ${selected.to_email}`} · {fmt(selected.created_at)} {fmtTime(selected.created_at)}</p>
            <div style={{ color:'#ccd6f6', fontSize:14, lineHeight:1.8, whiteSpace:'pre-wrap' }}>{selected.body}</div>
            <button onClick={()=>{ setCompose(true); setForm(f=>({...f,to:selected.to_email,subject:`Re: ${selected.subject}`})); setSelected(null) }} style={{ marginTop:20, background:'linear-gradient(135deg,#00c9a7,#00a98a)', border:'none', borderRadius:10, padding:'10px 22px', color:'#0a1628', fontWeight:700, cursor:'pointer', fontSize:13 }}>↩ Reply</button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Schedule ── */
function ScheduleTab() {
  const [entries,setEntries]=useState([]); const [loading,setLoading]=useState(true)
  useEffect(()=>{ bookingApi.schedule().then(r=>setEntries(r.data)).catch(()=>{}).finally(()=>setLoading(false)) },[])
  const byDate=entries.reduce((a,e)=>{ a[e.date]=a[e.date]||[]; a[e.date].push(e); return a },{})
  return (
    <div>
      <h2 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:26, marginBottom:28 }}>Service Schedule</h2>
      {loading?<p style={{ color:'#8892b0', padding:20 }}>Loading...</p>
      :Object.keys(byDate).length===0?<p style={{ color:'#8892b0', padding:20 }}>No scheduled entries yet.</p>
      :Object.entries(byDate).sort().map(([date,items])=>(
        <div key={date} style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
            <div style={{ background:'linear-gradient(135deg,#00c9a7,#00a98a)', borderRadius:10, padding:'6px 16px', color:'#0a1628', fontWeight:800, fontSize:13 }}>{date}</div>
            <div style={{ flex:1, height:1, background:'rgba(0,201,167,0.15)' }}/>
          </div>
          {items.map(e=>(
            <div key={e.id} style={{ background:'rgba(17,34,64,0.6)', borderLeft:`4px solid ${e.color}`, borderRadius:12, padding:'16px 20px', marginBottom:10, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
              <div>
                <div style={{ color:'#f8f9fa', fontWeight:700, fontSize:15 }}>{e.client}</div>
                <div style={{ color:'#8892b0', fontSize:13, marginTop:4 }}>{e.service} · {e.time}{e.address&&` · ${e.address}`}</div>
              </div>
              <Badge status={e.status}/>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/* ── Templates ── */
function TemplatesTab() {
  const [templates,setTemplates]=useState([]); const [loading,setLoading]=useState(true)
  useEffect(()=>{ adminApi.templates().then(r=>setTemplates(r.data)).catch(()=>{}).finally(()=>setLoading(false)) },[])
  const toggle=async(id,val)=>{ try{ const r=await adminApi.toggleTemplate(id,val); setTemplates(prev=>prev.map(t=>t.id===id?r.data:t)) }catch{} }
  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:26, margin:0 }}>Email Templates</h2>
        <p style={{ color:'#8892b0', fontSize:14, marginTop:8 }}>Auto-emails triggered at key booking stages. Toggle on/off as needed.</p>
      </div>
      {loading?<p style={{ color:'#8892b0', padding:20 }}>Loading...</p>
      :templates.map(t=>(
        <div key={t.id} style={{ background:'rgba(17,34,64,0.6)', border:'1px solid rgba(204,214,246,0.08)', borderRadius:16, padding:24, marginBottom:16, opacity:t.is_active?1:0.55, transition:'opacity 0.3s' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
            <div>
              <h3 style={{ color:'#f8f9fa', fontSize:17, margin:0 }}>{t.name}</h3>
              <span style={{ fontSize:11, color:'#00c9a7', fontWeight:700, letterSpacing:1, textTransform:'uppercase' }}>Trigger: {t.trigger}</span>
            </div>
            <button onClick={()=>toggle(t.id,!t.is_active)} style={{ padding:'8px 18px', borderRadius:20, background:t.is_active?'linear-gradient(135deg,#00c9a7,#00a98a)':'rgba(17,34,64,0.8)', border:t.is_active?'none':'1px solid rgba(204,214,246,0.2)', color:t.is_active?'#0a1628':'#8892b0', fontSize:12, fontWeight:700, cursor:'pointer' }}>{t.is_active?'✓ Active':'Inactive'}</button>
          </div>
          <p style={{ color:'#8892b0', fontSize:13, marginBottom:12 }}>{t.description}</p>
          <div style={{ background:'rgba(10,22,40,0.6)', borderRadius:10, padding:'14px 16px', border:'1px solid rgba(204,214,246,0.06)' }}>
            <div style={{ color:'#00c9a7', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:1, marginBottom:6 }}>Subject: <span style={{ color:'#ccd6f6', fontWeight:400 }}>{t.subject}</span></div>
            <pre style={{ color:'#8892b0', fontSize:12, lineHeight:1.7, margin:0, whiteSpace:'pre-wrap', fontFamily:'inherit' }}>{t.body}</pre>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Reviews Tab ── */
function ReviewsTab() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { const r = await reviewApi.adminAll(); setReviews(r.data) } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const toggle = async (id) => {
    try { const r = await reviewApi.approve(id); setReviews(prev => prev.map(rv => rv.id===id ? r.data : rv)) } catch {}
  }
  const del = async (id) => {
    if (!confirm('Delete this review?')) return
    try { await reviewApi.delete(id); setReviews(prev => prev.filter(rv => rv.id!==id)) } catch {}
  }

  const Stars = ({ n }) => (
    <span>{Array.from({length:5},(_,i)=>(
      <span key={i} style={{ color:i<n?'#f4c430':'rgba(204,214,246,0.2)', fontSize:14 }}>★</span>
    ))}</span>
  )

  const pending   = reviews.filter(r => !r.is_approved).length
  const approved  = reviews.filter(r =>  r.is_approved).length

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:26, margin:0 }}>Client Reviews</h2>
          <p style={{ color:'#8892b0', fontSize:13, marginTop:4 }}>
            <span style={{ color:'#f4c430', fontWeight:700 }}>{pending} pending</span>
            {' · '}
            <span style={{ color:'#00c9a7', fontWeight:700 }}>{approved} approved</span>
            {' · '}
            {reviews.length} total
          </p>
        </div>
        <button onClick={load} style={{ background:'rgba(0,201,167,0.1)', border:'1px solid rgba(0,201,167,0.25)', borderRadius:10, padding:'9px 18px', color:'#00c9a7', fontSize:13, cursor:'pointer', fontWeight:600 }}>↻ Refresh</button>
      </div>

      {loading ? <p style={{ color:'#8892b0', padding:20 }}>Loading reviews...</p>
      : reviews.length === 0 ? <p style={{ color:'#8892b0', padding:20 }}>No reviews submitted yet.</p>
      : <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {reviews.map(r => (
            <div key={r.id} style={{
              background:'rgba(17,34,64,0.6)', border:`1px solid ${r.is_approved?'rgba(0,201,167,0.2)':'rgba(244,196,48,0.2)'}`,
              borderRadius:16, padding:'20px 24px',
              display:'grid', gridTemplateColumns:'1fr auto', gap:16, alignItems:'start',
            }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8, flexWrap:'wrap' }}>
                  <span style={{ color:'#f8f9fa', fontWeight:700, fontSize:16 }}>{r.name}</span>
                  <Stars n={r.rating}/>
                  <span style={{
                    fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:1,
                    padding:'3px 10px', borderRadius:12,
                    background: r.is_approved?'rgba(0,201,167,0.15)':'rgba(244,196,48,0.15)',
                    color: r.is_approved?'#00c9a7':'#f4c430',
                    border: `1px solid ${r.is_approved?'rgba(0,201,167,0.3)':'rgba(244,196,48,0.3)'}`,
                  }}>
                    {r.is_approved ? '✓ Approved' : '⏳ Pending'}
                  </span>
                </div>
                <p style={{ color:'#ccd6f6', fontSize:14, lineHeight:1.7, fontStyle:'italic', margin:'0 0 8px' }}>
                  "{r.text}"
                </p>
                <div style={{ color:'#8892b0', fontSize:12 }}>
                  {r.service && <span>{r.service} · </span>}
                  {r.email && <span>{r.email} · </span>}
                  {r.created_at}
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8, minWidth:110 }}>
                <button onClick={()=>toggle(r.id)} style={{
                  padding:'8px 14px',
                  background: r.is_approved?'rgba(255,107,107,0.1)':'rgba(0,201,167,0.1)',
                  border: `1px solid ${r.is_approved?'rgba(255,107,107,0.3)':'rgba(0,201,167,0.3)'}`,
                  borderRadius:10, color:r.is_approved?'#ff6b6b':'#00c9a7',
                  fontSize:12, cursor:'pointer', fontWeight:700,
                }}>
                  {r.is_approved ? '✕ Unapprove' : '✓ Approve'}
                </button>
                <button onClick={()=>del(r.id)} style={{
                  padding:'8px 14px', background:'rgba(255,107,107,0.08)',
                  border:'1px solid rgba(255,107,107,0.2)', borderRadius:10,
                  color:'#ff6b6b', fontSize:12, cursor:'pointer', fontWeight:600,
                }}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>}
    </div>
  )
}

/* ── Portfolio Tab ── */
function PortfolioTab() {
  const [items,    setItems]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [uploading,setUploading]= useState(false)
  const [mode,     setMode]     = useState(null) // null | 'single' | 'ba'
  const [form,     setForm]     = useState({ title:'', tag:'General', description:'', is_featured:false })
  const [files,    setFiles]    = useState({ image:null, before:null, after:null })
  const [previews, setPreviews] = useState({ image:null, before:null, after:null })
  const [err,      setErr]      = useState('')

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
  const imgSrc = (url) => !url ? null
    : url.startsWith('http') || url.startsWith('/assets') || url.startsWith('blob:') ? url : `${API_BASE}${url}`

  const load = useCallback(async () => {
    setLoading(true)
    try { const r = await portfolioApi.adminList(); setItems(r.data) } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const pickFile = (key) => (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFiles(f => ({ ...f, [key]: file }))
    setPreviews(p => ({ ...p, [key]: URL.createObjectURL(file) }))
  }

  const reset = () => {
    setMode(null); setForm({ title:'', tag:'General', description:'', is_featured:false })
    setFiles({ image:null, before:null, after:null }); setPreviews({ image:null, before:null, after:null }); setErr('')
  }

  const submit = async () => {
    if (!form.title) { setErr('Title is required'); return }
    if (mode === 'single' && !files.image) { setErr('Please select an image'); return }
    if (mode === 'ba' && (!files.before || !files.after)) { setErr('Please select both Before and After images'); return }
    setUploading(true); setErr('')
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('tag', form.tag)
      fd.append('description', form.description)
      fd.append('is_featured', form.is_featured)
      if (mode === 'single') {
        fd.append('image', files.image)
        await portfolioApi.uploadSingle(fd)
      } else {
        fd.append('before', files.before)
        fd.append('after',  files.after)
        await portfolioApi.uploadBA(fd)
      }
      reset(); load()
    } catch (e) {
      setErr(e.response?.data?.detail || 'Upload failed. Check file size (<8MB) and format (JPG/PNG/WebP).')
    }
    setUploading(false)
  }

  const del = async (id) => {
    if (!confirm('Delete this portfolio item?')) return
    try { await portfolioApi.delete(id); setItems(prev => prev.filter(i => i.id !== id)) } catch {}
  }

  const toggleFeatured = async (id) => {
    try { const r = await portfolioApi.toggleFeatured(id); setItems(prev => prev.map(i => i.id===id ? r.data : i)) } catch {}
  }

  const inp = { width:'100%', padding:'12px 16px', borderRadius:10, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(204,214,246,0.12)', color:'#f8f9fa', fontSize:13, outline:'none', boxSizing:'border-box' }
  const fileBox = (key, label) => (
    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
      <label htmlFor={`pf-${key}`} style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>{label}</label>
      <label htmlFor={`pf-${key}`} style={{
        aspectRatio:'4/3', borderRadius:12, border:'2px dashed rgba(0,201,167,0.3)',
        background: previews[key] ? 'transparent' : 'rgba(10,22,40,0.6)',
        display:'flex', alignItems:'center', justifyContent:'center',
        cursor:'pointer', overflow:'hidden', position:'relative', transition:'border-color 0.2s',
      }}
        onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(0,201,167,0.6)'}
        onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(0,201,167,0.3)'}
      >
        {previews[key]
          ? <img src={previews[key]} alt={label} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
          : <div style={{ textAlign:'center', color:'#8892b0' }}><div style={{ fontSize:32, marginBottom:8 }}>📷</div><div style={{ fontSize:12 }}>Click to upload {label}</div><div style={{ fontSize:10, marginTop:4, color:'#64748b' }}>JPG, PNG or WebP · Max 8MB</div></div>
        }
      </label>
      <input id={`pf-${key}`} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile(key)} style={{ display:'none' }}/>
    </div>
  )

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:26, margin:0 }}>Portfolio Manager</h2>
          <p style={{ color:'#8892b0', fontSize:13, marginTop:4 }}>{items.length} items · visible on the website with load-more pagination</p>
        </div>
        {!mode && (
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={()=>setMode('single')} style={{ background:'linear-gradient(135deg,#00c9a7,#00a98a)', border:'none', borderRadius:10, padding:'11px 20px', color:'#0a1628', fontWeight:700, fontSize:13, cursor:'pointer' }}>+ Single Image</button>
            <button onClick={()=>setMode('ba')} style={{ background:'linear-gradient(135deg,#f4c430,#e8a800)', border:'none', borderRadius:10, padding:'11px 20px', color:'#0a1628', fontWeight:700, fontSize:13, cursor:'pointer' }}>+ Before / After</button>
          </div>
        )}
      </div>

      {/* Upload Form */}
      {mode && (
        <div style={{ background:'rgba(17,34,64,0.7)', border:'1px solid rgba(0,201,167,0.2)', borderRadius:16, padding:28, marginBottom:32 }}>
          <h3 style={{ color:'#f8f9fa', marginBottom:20, fontSize:17 }}>
            {mode==='single' ? '📷 Upload Single Image' : '🔄 Upload Before & After Pair'}
          </h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:20 }}>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              <label htmlFor="pf-title" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Title *</label>
              <input id="pf-title" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Office Deep Clean" style={inp}/>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              <label htmlFor="pf-tag" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Category</label>
              <select id="pf-tag" value={form.tag} onChange={e=>setForm(f=>({...f,tag:e.target.value}))} style={{ ...inp, cursor:'pointer' }}>
                {['General','Before & After','Upholstery','Floors & Stairs'].map(t => <option key={t} value={t} style={{ background:'#112240' }}>{t}</option>)}
              </select>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              <label htmlFor="pf-desc" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Description</label>
              <input id="pf-desc" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Short description..." style={inp}/>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:10, paddingTop:24 }}>
              <input id="pf-feat" type="checkbox" checked={form.is_featured} onChange={e=>setForm(f=>({...f,is_featured:e.target.checked}))} style={{ width:18, height:18, cursor:'pointer' }}/>
              <label htmlFor="pf-feat" style={{ color:'#f4c430', fontSize:13, fontWeight:700, cursor:'pointer' }}>⭐ Featured</label>
            </div>
          </div>

          {mode === 'single' ? (
            <div style={{ maxWidth:320 }}>{fileBox('image', 'Image')}</div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:20 }}>
              {fileBox('before', 'Before Image')}
              {fileBox('after',  'After Image')}
            </div>
          )}

          {err && <p style={{ color:'#ff6b6b', fontSize:13, marginTop:12 }}>⚠ {err}</p>}

          <div style={{ display:'flex', gap:12, marginTop:20 }}>
            <button onClick={submit} disabled={uploading} style={{ background: uploading?'rgba(0,201,167,0.4)':'linear-gradient(135deg,#00c9a7,#00a98a)', border:'none', borderRadius:10, padding:'13px 28px', color:'#0a1628', fontWeight:700, fontSize:14, cursor:uploading?'not-allowed':'pointer' }}>
              {uploading ? '⏳ Uploading...' : '✓ Upload'}
            </button>
            <button onClick={reset} style={{ background:'transparent', border:'1px solid rgba(204,214,246,0.2)', borderRadius:10, padding:'13px 20px', color:'#8892b0', cursor:'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Items grid */}
      {loading ? <p style={{ color:'#8892b0', padding:20 }}>Loading...</p>
      : items.length === 0 ? <p style={{ color:'#8892b0', padding:20 }}>No portfolio items yet. Upload your first one above.</p>
      : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:20 }}>
          {items.map(item => (
            <div key={item.id} style={{ background:'rgba(17,34,64,0.6)', border:'1px solid rgba(204,214,246,0.08)', borderRadius:16, overflow:'hidden' }}>
              <div style={{ position:'relative', aspectRatio:'4/3', background:'rgba(10,22,40,0.8)' }}>
                {item.type === 'before_after' ? (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', height:'100%' }}>
                    <img src={imgSrc(item.before_url)} alt="Before" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                    <img src={imgSrc(item.after_url)}  alt="After"  style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                    <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
                      <span style={{ background:'rgba(0,0,0,0.6)', color:'#fff', padding:'4px 12px', borderRadius:20, fontSize:11, fontWeight:700 }}>BEFORE / AFTER</span>
                    </div>
                  </div>
                ) : imgSrc(item.image_url) ? (
                  <img src={imgSrc(item.image_url)} alt={item.title} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                ) : (
                  <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:40 }}>🧹</div>
                )}
                {item.is_featured && (
                  <span style={{ position:'absolute', top:10, left:10, background:'rgba(244,196,48,0.9)', color:'#0a1628', padding:'3px 10px', borderRadius:12, fontSize:10, fontWeight:700 }}>⭐ FEATURED</span>
                )}
              </div>
              <div style={{ padding:'14px 16px' }}>
                <div style={{ color:'#f8f9fa', fontWeight:700, fontSize:14, marginBottom:4 }}>{item.title}</div>
                <div style={{ color:'#8892b0', fontSize:11, marginBottom:12 }}>{item.tag} · {item.type === 'before_after' ? 'Before/After' : 'Single'}</div>
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={()=>toggleFeatured(item.id)} title="Toggle featured" style={{ flex:1, padding:'7px', background:'rgba(244,196,48,0.1)', border:'1px solid rgba(244,196,48,0.25)', borderRadius:8, color:'#f4c430', fontSize:12, cursor:'pointer', fontWeight:600 }}>
                    {item.is_featured ? '★ Unfeature' : '☆ Feature'}
                  </button>
                  <button onClick={()=>del(item.id)} title="Delete" style={{ flex:1, padding:'7px', background:'rgba(255,107,107,0.1)', border:'1px solid rgba(255,107,107,0.25)', borderRadius:8, color:'#ff6b6b', fontSize:12, cursor:'pointer', fontWeight:600 }}>🗑 Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Root ── */
export default function AdminPage() {
  const [authed,setAuthed]=useState(!!localStorage.getItem('kk_token'))
  const [tab,setTab]=useState('Dashboard')
  const [stats,setStats]=useState(null); const [bookings,setBookings]=useState([]); const [bLoading,setBLoading]=useState(false)
  const loadStats=useCallback(async()=>{ try{const r=await adminApi.stats();setStats(r.data)}catch{} },[])
  const loadBookings=useCallback(async()=>{ setBLoading(true); try{const r=await bookingApi.list();setBookings(r.data)}catch{} setBLoading(false) },[])
  useEffect(()=>{ if(!authed) return; loadStats(); loadBookings(); const iv=setInterval(loadStats,30000); return()=>clearInterval(iv) },[authed,loadStats,loadBookings])
  const handleStatusChange=async(id,status)=>{ try{ await bookingApi.updateStatus(id,status); setBookings(prev=>prev.map(b=>b.id===id?{...b,status}:b)); loadStats() }catch{} }
  const handleDelete=async(id)=>{ if(!confirm('Delete this booking?')) return; try{ await bookingApi.delete(id); setBookings(prev=>prev.filter(b=>b.id!==id)); loadStats() }catch{} }
  if(!authed) return <LoginScreen onLogin={()=>setAuthed(true)}/>
  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#0a1628,#112240)', fontFamily:'var(--font-body)' }}>
      <div style={{ background:'rgba(7,15,30,0.95)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(0,201,167,0.1)', padding:'0 5%', height:64, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:22 }}>🧹</span>
          <span style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontWeight:800, fontSize:17 }}>Kixx Kleen Admin</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <a href="/" style={{ color:'#8892b0', fontSize:13, textDecoration:'none' }}>← View Site</a>
          <button onClick={()=>{ localStorage.removeItem('kk_token'); setAuthed(false) }} style={{ background:'rgba(255,107,107,0.12)', border:'1px solid rgba(255,107,107,0.25)', borderRadius:20, padding:'7px 16px', color:'#ff6b6b', fontSize:12, cursor:'pointer', fontWeight:600 }}>Sign Out</button>
        </div>
      </div>
      <div style={{ display:'flex', minHeight:'calc(100vh - 64px)' }}>
        <div style={{ width:220, background:'rgba(7,15,30,0.7)', borderRight:'1px solid rgba(204,214,246,0.06)', padding:'24px 0', flexShrink:0 }}>
          {TABS.map((t,i)=>(
            <button key={t} onClick={()=>setTab(t)} style={{ width:'100%', textAlign:'left', padding:'13px 24px', background:tab===t?'rgba(0,201,167,0.12)':'transparent', borderTop:'none', borderRight:'none', borderBottom:'none', borderLeft:tab===t?'3px solid #00c9a7':'3px solid transparent', color:tab===t?'#00c9a7':'#8892b0', fontSize:14, fontWeight:tab===t?700:400, cursor:'pointer', transition:'all 0.2s' }}>
              {ICONS[i]} {t}
              {t==='Bookings'&&bookings.filter(b=>b.status==='pending').length>0&&(
                <span style={{ marginLeft:8, background:'#f4c430', color:'#0a1628', borderRadius:10, padding:'1px 7px', fontSize:10, fontWeight:900 }}>{bookings.filter(b=>b.status==='pending').length}</span>
              )}
            </button>
          ))}
        </div>
        <div style={{ flex:1, padding:'36px 5%', overflowX:'auto' }}>
          {tab==='Dashboard'&&<DashboardTab stats={stats} bookings={bookings}/>}
          {tab==='Bookings' &&<BookingsTab bookings={bookings} onStatusChange={handleStatusChange} onDelete={handleDelete} loading={bLoading}/>}
          {tab==='Live Chat'&&<LiveChatTab/>}
          {tab==='Email'    &&<EmailTab/>}
          {tab==='Schedule' &&<ScheduleTab/>}
          {tab==='Templates'&&<TemplatesTab/>}
          {tab==='Portfolio'&&<PortfolioTab/>}
          {tab==='Reviews'  &&<ReviewsTab/>}
        </div>
      </div>
    </div>
  )
}
