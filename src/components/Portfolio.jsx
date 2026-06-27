import { useState, useRef, useCallback, useEffect } from 'react'
import { portfolioApi } from '../api/client'
import chairBefore from '../assets/chair-before.jpg'
import chairAfter  from '../assets/chair-after.jpg'
import sofa        from '../assets/sofa.jpg'
import stairsClean from '../assets/stairs-clean.jpg'
import floorDirty  from '../assets/floor-dirty.jpg'
import stairsDirty from '../assets/stairs-dirty.jpg'

const STATIC_ITEMS = [
  { id:'s1', type:'before_after', title:'Upholstered Chair — Full Restoration', tag:'Before & After',
    description:'Stubborn stains removed — fabric restored to showroom condition.',
    before_url:chairBefore, after_url:chairAfter, image_url:null },
  { id:'s2', type:'single', title:'3-Seater Sofa Deep Clean', tag:'Upholstery',
    description:'Complete deep clean and deodorisation of grey fabric sofa.',
    image_url:sofa, before_url:null, after_url:null },
  { id:'s3', type:'single', title:'Staircase — Post-Renovation Clean', tag:'Floors & Stairs',
    description:'Wooden staircase polished after full renovation, streak-free finish.',
    image_url:stairsClean, before_url:null, after_url:null },
  { id:'s4', type:'single', title:'Floor Restoration & Scrub', tag:'Floors & Stairs',
    description:'Commercial floor deep-scrub — construction dust and paint residue removed.',
    image_url:floorDirty, before_url:null, after_url:null },
  { id:'s5', type:'single', title:'Marble Stairs — Full Sanitation', tag:'Floors & Stairs',
    description:'Marble stairwell cleared of construction debris and cement stains.',
    image_url:stairsDirty, before_url:null, after_url:null },
]

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const imgSrc = (url) => !url ? null
  : (url.startsWith('http') || url.startsWith('/assets') || url.startsWith('data:') || url.startsWith('blob:') ? url : `${API_BASE}${url}`)

const TAG_COLORS = { 'Before & After':'#f4c430', 'Upholstery':'#7c83fd', 'Floors & Stairs':'#00c9a7', 'General':'#25D366' }
const tagColor = (tag) => TAG_COLORS[tag] || '#00c9a7'
const CATS = ['All', 'Before & After', 'Upholstery', 'Floors & Stairs', 'General']

/* ── Before/After Slider ── */
function BeforeAfterSlider({ before, after, title }) {
  const [pos, setPos] = useState(50)
  const dragging = useRef(false)
  const ref = useRef(null)
  const pct = (clientX) => {
    const r = ref.current.getBoundingClientRect()
    return (Math.max(0, Math.min(clientX - r.left, r.width)) / r.width) * 100
  }
  return (
    <div style={{ borderRadius:20, overflow:'hidden', boxShadow:'0 20px 60px rgba(0,0,0,0.5)', border:'1px solid rgba(0,201,167,0.2)', userSelect:'none' }}>
      <div ref={ref} style={{ position:'relative', cursor:'ew-resize', aspectRatio:'4/3' }}
        onMouseDown={()=>dragging.current=true} onMouseUp={()=>dragging.current=false}
        onMouseLeave={()=>dragging.current=false} onMouseMove={e=>dragging.current&&setPos(pct(e.clientX))}
        onTouchStart={()=>dragging.current=true} onTouchEnd={()=>dragging.current=false}
        onTouchMove={e=>dragging.current&&setPos(pct(e.touches[0].clientX))}>
        <img src={after}  alt="After"  style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }}/>
        <div style={{ position:'absolute', inset:0, clipPath:`inset(0 ${100-pos}% 0 0)` }}>
          <img src={before} alt="Before" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
        </div>
        <div style={{ position:'absolute', top:14, left:14, background:'rgba(255,80,80,0.9)', color:'#fff', padding:'5px 14px', borderRadius:20, fontSize:11, fontWeight:700, textTransform:'uppercase', opacity:pos>15?1:0, transition:'opacity 0.3s' }}>Before</div>
        <div style={{ position:'absolute', top:14, right:14, background:'rgba(0,201,167,0.9)', color:'#fff', padding:'5px 14px', borderRadius:20, fontSize:11, fontWeight:700, textTransform:'uppercase', opacity:pos<85?1:0, transition:'opacity 0.3s' }}>After</div>
        <div style={{ position:'absolute', top:0, bottom:0, left:`${pos}%`, transform:'translateX(-50%)', width:3, background:'#fff', boxShadow:'0 0 12px rgba(0,0,0,0.8)' }}>
          <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:44, height:44, borderRadius:'50%', background:'#fff', boxShadow:'0 4px 20px rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, color:'#0a1628', fontWeight:900 }}>⇔</div>
        </div>
      </div>
      <div style={{ background:'rgba(10,22,40,0.95)', padding:'16px 20px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:15, fontWeight:700 }}>{title}</span>
        <span style={{ fontSize:12, color:'#00c9a7', fontWeight:600, letterSpacing:1 }}>← DRAG →</span>
      </div>
    </div>
  )
}

/* ── Photo card ── */
function PhotoCard({ item }) {
  const color = tagColor(item.tag)
  const src   = imgSrc(item.image_url)
  return (
    <div style={{ borderRadius:20, overflow:'hidden', border:'1px solid rgba(204,214,246,0.08)', background:'rgba(10,22,40,0.8)', transition:'all 0.35s' }}
      onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-6px)'; e.currentTarget.style.boxShadow=`0 24px 60px ${color}25`; e.currentTarget.style.borderColor=`${color}40` }}
      onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; e.currentTarget.style.borderColor='rgba(204,214,246,0.08)' }}>
      <div style={{ position:'relative', overflow:'hidden', aspectRatio:'4/3' }}>
        {src ? <img src={src} alt={item.title} style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.5s' }}
          onMouseEnter={e=>e.target.style.transform='scale(1.05)'}
          onMouseLeave={e=>e.target.style.transform='scale(1)'}/> 
        : <div style={{ width:'100%', height:'100%', background:'rgba(17,34,64,0.8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:40 }}>🧹</div>}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,rgba(10,22,40,0.7) 0%,transparent 50%)' }}/>
        <span style={{ position:'absolute', top:14, right:14, background:`${color}22`, border:`1px solid ${color}60`, color, fontSize:11, fontWeight:700, letterSpacing:1, padding:'5px 14px', borderRadius:20, textTransform:'uppercase' }}>{item.tag}</span>
      </div>
      <div style={{ padding:'20px 24px' }}>
        <h3 style={{ fontFamily:'var(--font-display)', fontSize:17, fontWeight:700, color:'#f8f9fa', marginBottom:8 }}>{item.title}</h3>
        {item.description && <p style={{ color:'#8892b0', fontSize:13, lineHeight:1.65 }}>{item.description}</p>}
        <div style={{ marginTop:12, fontSize:12, color, fontWeight:700, letterSpacing:1 }}>✓ Completed Successfully</div>
      </div>
    </div>
  )
}

/* ── Main ── */
export default function Portfolio() {
  const [filter,      setFilter]      = useState('All')
  const [dbItems,     setDbItems]     = useState([])
  const [page,        setPage]        = useState(1)
  const [totalPages,  setTotalPages]  = useState(1)
  const [totalItems,  setTotalItems]  = useState(0)
  const [loading,     setLoading]     = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasBackend,  setHasBackend]  = useState(false)

  const fetch = useCallback(async (pg, tag, reset) => {
    if (pg === 1) setLoading(true); else setLoadingMore(true)
    try {
      const params = { page:pg, limit:6 }
      if (tag && tag !== 'All') params.tag = tag
      const res  = await portfolioApi.list(params)
      const data = res.data
      setDbItems(prev => reset ? data.items : [...prev, ...data.items])
      setPage(data.page); setTotalPages(data.pages); setTotalItems(data.total)
      setHasBackend(true)
    } catch { setHasBackend(false) }
    finally { setLoading(false); setLoadingMore(false) }
  }, [])

  useEffect(() => { fetch(1, filter, true) }, [filter, fetch])

  const allItems = hasBackend ? dbItems
    : STATIC_ITEMS.filter(i => filter === 'All' || i.tag === filter)

  const baItems     = allItems.filter(i => i.type === 'before_after')
  const singleItems = allItems.filter(i => i.type === 'single')

  return (
    <section id="portfolio" style={{ padding:'100px 5%', background:'linear-gradient(180deg,#0a1628,#112240)' }}>
      <div style={{ maxWidth:1200, margin:'0 auto' }}>

        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:48 }}>
          <span style={{ fontSize:12, color:'#00c9a7', letterSpacing:3, textTransform:'uppercase', fontWeight:700 }}>Our Work</span>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2rem,5vw,3.5rem)', fontWeight:900, marginTop:12, color:'#f8f9fa' }}>
            Project <span style={{ color:'#f4c430', fontStyle:'italic' }}>Portfolio</span>
          </h2>
          <p style={{ color:'#8892b0', marginTop:16, fontSize:16, maxWidth:520, margin:'16px auto 0' }}>
            Real results from real jobs across Port Harcourt.
            {totalItems > 0 && <span style={{ color:'#00c9a7', fontWeight:700 }}> {totalItems} projects completed.</span>}
          </p>
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:12, justifyContent:'center', marginBottom:52, flexWrap:'wrap' }}>
          {CATS.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)} style={{
              padding:'10px 24px', borderRadius:25,
              border: filter===cat ? 'none' : '1px solid rgba(204,214,246,0.2)',
              background: filter===cat ? 'linear-gradient(135deg,#00c9a7,#00a98a)' : 'transparent',
              color: filter===cat ? '#0a1628' : '#8892b0',
              fontSize:13, fontWeight:filter===cat?700:500, transition:'all 0.3s',
              cursor:'pointer', textTransform:'uppercase', letterSpacing:1,
            }}>{cat}</button>
          ))}
        </div>

        {/* Loading spinner */}
        {loading && (
          <div style={{ textAlign:'center', padding:'60px 0' }}>
            <div style={{ display:'inline-block', width:40, height:40, borderRadius:'50%',
              borderWidth:3, borderStyle:'solid', borderColor:'rgba(0,201,167,0.2)',
              borderTopColor:'#00c9a7', animation:'spin 0.8s linear infinite' }}/>
            <p style={{ color:'#8892b0', marginTop:16 }}>Loading portfolio...</p>
          </div>
        )}

        {!loading && <>
          {/* Before/After */}
          {baItems.length > 0 && (
            <div style={{ marginBottom:56 }}>
              <h3 style={{ fontFamily:'var(--font-display)', color:'#f4c430', fontSize:20, marginBottom:28, textAlign:'center', fontStyle:'italic' }}>
                ✦ Before & After Transformations
              </h3>
              <div style={{ display:'grid', gridTemplateColumns: baItems.length===1 ? 'min(640px,100%)' : 'repeat(auto-fit,minmax(300px,1fr))', gap:28, justifyContent:'center' }}>
                {baItems.map(item => (
                  <BeforeAfterSlider key={item.id} before={imgSrc(item.before_url)} after={imgSrc(item.after_url)} title={item.title}/>
                ))}
              </div>
            </div>
          )}

          {/* Single grid */}
          {singleItems.length > 0 && (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:24, marginBottom:40 }}>
              {singleItems.map(item => <PhotoCard key={item.id} item={item}/>)}
            </div>
          )}

          {allItems.length === 0 && (
            <p style={{ textAlign:'center', color:'#8892b0', padding:40 }}>No portfolio items in this category yet.</p>
          )}

          {/* Load More */}
          {hasBackend && page < totalPages && (
            <div style={{ textAlign:'center', marginTop:16 }}>
              <button onClick={() => fetch(page+1, filter, false)} disabled={loadingMore} style={{
                background: loadingMore ? 'rgba(0,201,167,0.3)' : 'transparent',
                borderWidth:2, borderStyle:'solid', borderColor:'#00c9a7',
                color:'#00c9a7', padding:'14px 40px', borderRadius:50,
                fontSize:14, fontWeight:700, letterSpacing:1,
                cursor:loadingMore?'not-allowed':'pointer', transition:'all 0.3s', textTransform:'uppercase',
              }}
                onMouseEnter={e=>{ if(!loadingMore){ e.currentTarget.style.background='#00c9a7'; e.currentTarget.style.color='#0a1628' }}}
                onMouseLeave={e=>{ if(!loadingMore){ e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#00c9a7' }}}
              >
                {loadingMore ? 'Loading...' : `Load More (${totalItems - allItems.length} remaining)`}
              </button>
            </div>
          )}
        </>}

        {/* CTA */}
        <div style={{ textAlign:'center', marginTop:64 }}>
          <p style={{ color:'#8892b0', fontSize:15, marginBottom:24 }}>Want results like these? We're one message away.</p>
          <div style={{ display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap' }}>
            <a href="#booking" style={{ background:'linear-gradient(135deg,#00c9a7,#00a98a)', color:'#0a1628', padding:'14px 32px', borderRadius:50, fontSize:14, fontWeight:700, textDecoration:'none', boxShadow:'0 6px 20px rgba(0,201,167,0.35)' }}>Book a Service</a>
            <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{ background:'linear-gradient(135deg,#25D366,#1da851)', color:'#fff', padding:'14px 32px', borderRadius:50, fontSize:14, fontWeight:700, textDecoration:'none', boxShadow:'0 6px 20px rgba(37,211,102,0.3)' }}>Chat on WhatsApp</a>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </section>
  )
}
