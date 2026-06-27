import { useState, useEffect, useRef, useCallback } from 'react'
import { WS_URL } from '../api/client'

const SESSION_KEY = 'kk_chat_session'

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(SESSION_KEY, id)
  }
  return id
}

export default function LiveChat() {
  const [open,       setOpen]       = useState(false)
  const [messages,   setMessages]   = useState([])
  const [input,      setInput]      = useState('')
  const [connected,  setConnected]  = useState(false)
  const [nameModal,  setNameModal]  = useState(true) // ask name first
  const [visitorInfo,setVisitorInfo]= useState({ name:'', email:'' })
  const wsRef    = useRef(null)
  const bottomRef= useRef(null)
  const sessionId= useRef(getSessionId())

  // ── Connect WebSocket ──────────────────────────────────────────────────────
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    const ws = new WebSocket(`${WS_URL.replace(/^http/, 'ws')}/api/chat/ws/${sessionId.current}`)

    ws.onopen = () => {
      setConnected(true)
      // Inject welcome message locally
      setMessages([{
        id: 'welcome', sender: 'bot',
        text: `👋 Hello${visitorInfo.name ? ', ' + visitorInfo.name : ''}! Welcome to **Kixx Kleen**.\n\nHow can we help you today?`,
        ts: new Date().toISOString(),
      }])
    }

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)
        if (data.type === 'message') {
          setMessages(prev => [...prev, {
            id:     data.id,
            sender: data.sender,
            text:   data.text,
            ts:     data.created_at,
          }])
        }
      } catch {}
    }

    ws.onclose = () => {
      setConnected(false)
      // Reconnect after 3s
      setTimeout(connect, 3000)
    }
    ws.onerror = () => ws.close()
    wsRef.current = ws
  }, [visitorInfo.name])

  // Open → connect
  useEffect(() => {
    if (open && !nameModal) connect()
    return () => {}
  }, [open, nameModal, connect])

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = () => {
    const text = input.trim()
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return

    wsRef.current.send(JSON.stringify({
      text,
      name:  visitorInfo.name,
      email: visitorInfo.email,
    }))
    setInput('')
  }

  const handleKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }

  const startChat = () => {
    if (!visitorInfo.name.trim()) return
    setNameModal(false)
  }

  // ── Render text with basic **bold** markdown ──────────────────────────────
  const renderText = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g)
    return parts.map((p, i) =>
      p.startsWith('**') && p.endsWith('**')
        ? <strong key={i}>{p.slice(2, -2)}</strong>
        : <span key={i}>{p}</span>
    )
  }

  return (
    <>
      {/* Floating button */}
      <button onClick={() => setOpen(o => !o)} style={{
        position:'fixed', bottom:28, right:28, zIndex:9999,
        width:60, height:60, borderRadius:'50%',
        background:'linear-gradient(135deg,#25D366,#1da851)',
        border:'none', cursor:'pointer',
        boxShadow:'0 6px 24px rgba(37,211,102,0.5)',
        display:'flex', alignItems:'center', justifyContent:'center',
        transition:'transform 0.3s, box-shadow 0.3s',
        animation: open ? 'none' : 'chatPulse 2.5s ease-in-out infinite',
      }}
        onMouseEnter={e => e.currentTarget.style.transform='scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
      >
        {open
          ? <span style={{ color:'#fff', fontSize:22, fontWeight:900 }}>✕</span>
          : <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
        }
        {/* Unread dot */}
        {!open && messages.length === 0 && (
          <span style={{
            position:'absolute', top:2, right:2,
            width:14, height:14, borderRadius:'50%',
            background:'#ff4757', border:'2px solid #fff',
            fontSize:8, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
            fontWeight:900,
          }}>1</span>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div style={{
          position:'fixed', bottom:100, right:28, zIndex:9998,
          width:360, maxWidth:'calc(100vw - 40px)',
          background:'#0d1b2e',
          border:'1px solid rgba(0,201,167,0.25)',
          borderRadius:20, overflow:'hidden',
          boxShadow:'0 24px 80px rgba(0,0,0,0.6)',
          display:'flex', flexDirection:'column',
          animation:'chatSlideUp 0.3s ease',
        }}>
          {/* Header */}
          <div style={{
            background:'linear-gradient(135deg,#0a1628,#112240)',
            padding:'16px 20px',
            borderBottom:'1px solid rgba(0,201,167,0.15)',
            display:'flex', alignItems:'center', gap:12,
          }}>
            <div style={{
              width:40, height:40, borderRadius:'50%',
              background:'linear-gradient(135deg,#00c9a7,#00a98a)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:20, flexShrink:0,
            }}>🧹</div>
            <div style={{ flex:1 }}>
              <div style={{ color:'#f8f9fa', fontWeight:700, fontSize:15 }}>Kixx Kleen Support</div>
              <div style={{ fontSize:11, display:'flex', alignItems:'center', gap:5 }}>
                <span style={{
                  width:7, height:7, borderRadius:'50%',
                  background: connected ? '#25D366' : '#ff6b6b',
                  display:'inline-block',
                }}/>
                <span style={{ color: connected ? '#25D366' : '#ff6b6b' }}>
                  {connected ? 'Online' : 'Connecting...'}
                </span>
              </div>
            </div>
            <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer"
              title="Open in WhatsApp" style={{
                color:'#25D366', fontSize:20, textDecoration:'none',
              }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </a>
          </div>

          {/* Name modal */}
          {nameModal ? (
            <div style={{ padding:28, display:'flex', flexDirection:'column', gap:16 }}>
              <p style={{ color:'#ccd6f6', fontSize:14, lineHeight:1.7, margin:0 }}>
                Before we start, please tell us your name so our team can address you properly. 😊
              </p>
              <input
                placeholder="Your name"
                value={visitorInfo.name}
                onChange={e => setVisitorInfo(v => ({ ...v, name: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && startChat()}
                style={{
                  padding:'12px 16px', borderRadius:10,
                  background:'rgba(17,34,64,0.8)',
                  border:'1px solid rgba(0,201,167,0.3)',
                  color:'#f8f9fa', fontSize:14, outline:'none',
                }}
              />
              <input
                placeholder="Email (optional)"
                value={visitorInfo.email}
                onChange={e => setVisitorInfo(v => ({ ...v, email: e.target.value }))}
                style={{
                  padding:'12px 16px', borderRadius:10,
                  background:'rgba(17,34,64,0.8)',
                  border:'1px solid rgba(204,214,246,0.1)',
                  color:'#f8f9fa', fontSize:14, outline:'none',
                }}
              />
              <button onClick={startChat} disabled={!visitorInfo.name.trim()} style={{
                background:'linear-gradient(135deg,#00c9a7,#00a98a)',
                border:'none', borderRadius:10, padding:'13px',
                color:'#0a1628', fontWeight:700, fontSize:14,
                cursor: visitorInfo.name.trim() ? 'pointer' : 'not-allowed',
                opacity: visitorInfo.name.trim() ? 1 : 0.5,
              }}>Start Chat →</button>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div style={{
                flex:1, overflowY:'auto', padding:'16px',
                display:'flex', flexDirection:'column', gap:12,
                minHeight:320, maxHeight:380,
              }}>
                {messages.map((msg, i) => (
                  <div key={msg.id || i} style={{
                    display:'flex',
                    justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  }}>
                    {msg.sender !== 'user' && (
                      <div style={{
                        width:28, height:28, borderRadius:'50%', flexShrink:0,
                        background: msg.sender === 'admin'
                          ? 'linear-gradient(135deg,#7c83fd,#5a63e8)'
                          : 'linear-gradient(135deg,#00c9a7,#00a98a)',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:12, marginRight:8, marginTop:4,
                      }}>
                        {msg.sender === 'admin' ? '👤' : '🤖'}
                      </div>
                    )}
                    <div style={{
                      maxWidth:'78%',
                      background: msg.sender === 'user'
                        ? 'linear-gradient(135deg,#00c9a7,#00a98a)'
                        : msg.sender === 'admin'
                          ? 'rgba(124,131,253,0.15)'
                          : 'rgba(17,34,64,0.9)',
                      color: msg.sender === 'user' ? '#0a1628' : '#ccd6f6',
                      padding:'10px 14px', borderRadius:14,
                      borderBottomRightRadius: msg.sender === 'user' ? 4 : 14,
                      borderBottomLeftRadius:  msg.sender === 'user' ? 14 : 4,
                      fontSize:13, lineHeight:1.6,
                      border: msg.sender !== 'user' ? '1px solid rgba(204,214,246,0.08)' : 'none',
                    }}>
                      {renderText(msg.text)}
                      <div style={{
                        fontSize:10, marginTop:4, textAlign:'right',
                        color: msg.sender === 'user' ? 'rgba(10,22,40,0.6)' : '#8892b0',
                      }}>
                        {msg.ts ? new Date(msg.ts).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : ''}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Quick replies */}
              <div style={{
                padding:'8px 14px', borderTop:'1px solid rgba(204,214,246,0.06)',
                display:'flex', gap:6, flexWrap:'wrap',
              }}>
                {['Our services', 'Get a quote', 'Book now', 'Contact info'].map(q => (
                  <button key={q} onClick={() => {
                    setInput(q)
                    setTimeout(() => {
                      wsRef.current?.send(JSON.stringify({ text: q, name: visitorInfo.name, email: visitorInfo.email }))
                      setInput('')
                    }, 50)
                  }} style={{
                    background:'rgba(0,201,167,0.08)', border:'1px solid rgba(0,201,167,0.2)',
                    borderRadius:14, padding:'5px 12px', color:'#00c9a7',
                    fontSize:11, cursor:'pointer', transition:'all 0.2s', fontWeight:600,
                  }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(0,201,167,0.18)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(0,201,167,0.08)'}
                  >{q}</button>
                ))}
              </div>

              {/* Input */}
              <div style={{
                padding:'12px 14px', borderTop:'1px solid rgba(204,214,246,0.08)',
                display:'flex', gap:10, alignItems:'flex-end',
              }}>
                <textarea
                  rows={1} value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Type a message..."
                  style={{
                    flex:1, padding:'10px 14px', borderRadius:10,
                    background:'rgba(17,34,64,0.8)',
                    border:'1px solid rgba(0,201,167,0.2)',
                    color:'#f8f9fa', fontSize:13, outline:'none', resize:'none',
                    maxHeight:80, overflow:'auto',
                  }}
                />
                <button onClick={sendMessage} disabled={!input.trim() || !connected} style={{
                  width:38, height:38, borderRadius:'50%',
                  background: input.trim() && connected
                    ? 'linear-gradient(135deg,#00c9a7,#00a98a)'
                    : 'rgba(17,34,64,0.8)',
                  border:'none', cursor: input.trim() && connected ? 'pointer' : 'not-allowed',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  color: input.trim() && connected ? '#0a1628' : '#8892b0',
                  fontSize:16, flexShrink:0, transition:'all 0.2s',
                }}>➤</button>
              </div>
            </>
          )}
        </div>
      )}

      <style>{`
        @keyframes chatPulse {
          0%,100%{ box-shadow:0 6px 24px rgba(37,211,102,0.5); }
          50%{ box-shadow:0 6px 40px rgba(37,211,102,0.8); }
        }
        @keyframes chatSlideUp {
          from{ opacity:0; transform:translateY(20px); }
          to  { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </>
  )
}
