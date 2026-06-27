import { useState, useEffect } from 'react'
import { reviewApi } from '../api/client'

const SERVICES = ['Industrial Cleaning','Fumigation Service','Upholstery Cleaning','Carwash & Laundry']

const StarRating = ({ value, onChange, readOnly = false, size = 24 }) => (
  <div style={{ display:'flex', gap:4 }}>
    {[1,2,3,4,5].map(s => (
      <span key={s}
        onClick={() => !readOnly && onChange && onChange(s)}
        style={{
          fontSize: size, cursor: readOnly ? 'default' : 'pointer',
          color: s <= value ? '#f4c430' : 'rgba(204,214,246,0.2)',
          transition: 'color 0.15s, transform 0.15s',
          display: 'inline-block',
        }}
        onMouseEnter={e => { if(!readOnly) e.target.style.transform='scale(1.2)' }}
        onMouseLeave={e => { if(!readOnly) e.target.style.transform='scale(1)' }}
      >★</span>
    ))}
  </div>
)

const ReviewCard = ({ review }) => (
  <div style={{
    background: 'rgba(17,34,64,0.6)',
    border: '1px solid rgba(204,214,246,0.08)',
    borderRadius: 20, padding: '28px 28px 24px',
    transition: 'all 0.3s', position: 'relative',
    display: 'flex', flexDirection: 'column', gap: 14,
  }}
    onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.borderColor='rgba(0,201,167,0.2)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(0,0,0,0.3)' }}
    onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.borderColor='rgba(204,214,246,0.08)'; e.currentTarget.style.boxShadow='none' }}
  >
    {/* Quote mark */}
    <div style={{
      position:'absolute', top:20, right:24,
      fontSize:64, color:'rgba(0,201,167,0.08)',
      fontFamily:'Georgia,serif', lineHeight:1, userSelect:'none',
    }}>"</div>

    <StarRating value={review.rating} readOnly size={20} />

    <p style={{
      color:'#ccd6f6', fontSize:14, lineHeight:1.8,
      fontStyle:'italic', margin:0, flex:1,
    }}>"{review.text}"</p>

    <div style={{ borderTop:'1px solid rgba(204,214,246,0.06)', paddingTop:14 }}>
      <div style={{ color:'#f8f9fa', fontWeight:700, fontSize:15 }}>{review.name}</div>
      <div style={{ color:'#8892b0', fontSize:12, marginTop:4 }}>
        {review.service && <span>{review.service} · </span>}
        {review.created_at}
      </div>
    </div>
  </div>
)

export default function Reviews() {
  const [reviews,   setReviews]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [showForm,  setShowForm]  = useState(false)
  const [status,    setStatus]    = useState('') // '' | 'loading' | 'success' | 'error'
  const [errMsg,    setErrMsg]    = useState('')
  const [form,      setForm]      = useState({
    name:'', email:'', service:'', rating:5, text:'',
  })

  useEffect(() => {
    reviewApi.list()
      .then(r => setReviews(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async () => {
    if (!form.name.trim() || !form.text.trim()) {
      setErrMsg('Please fill in your name and review.'); setStatus('error'); return
    }
    setStatus('loading'); setErrMsg('')
    try {
      await reviewApi.submit(form)
      setStatus('success')
      setForm({ name:'', email:'', service:'', rating:5, text:'' })
    } catch (err) {
      setErrMsg(err.response?.data?.detail || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  const inp = {
    width:'100%', padding:'13px 16px', borderRadius:12,
    background:'rgba(10,22,40,0.8)', border:'1px solid rgba(204,214,246,0.12)',
    color:'#f8f9fa', fontSize:14, outline:'none', boxSizing:'border-box',
    transition:'border-color 0.2s',
  }
  const focus = e => e.target.style.borderColor = '#00c9a7'
  const blur  = e => e.target.style.borderColor = 'rgba(204,214,246,0.12)'

  // Average rating
  const avg = reviews.length
    ? (reviews.reduce((s,r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <section id="reviews" style={{ padding:'100px 5%', background:'#0a1628' }}>
      <div style={{ maxWidth:1200, margin:'0 auto' }}>

        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:56 }}>
          <span style={{ fontSize:12, color:'#00c9a7', letterSpacing:3, textTransform:'uppercase', fontWeight:700 }}>
            Testimonials
          </span>
          <h2 style={{
            fontFamily:'var(--font-display)', fontSize:'clamp(2rem,5vw,3.5rem)',
            fontWeight:900, marginTop:12, color:'#f8f9fa',
          }}>
            What Our <span style={{ color:'#f4c430', fontStyle:'italic' }}>Clients Say</span>
          </h2>

          {/* Stats bar */}
          {reviews.length > 0 && (
            <div style={{ display:'flex', gap:32, justifyContent:'center', marginTop:24, flexWrap:'wrap' }}>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontFamily:'var(--font-display)', fontSize:40, fontWeight:900, color:'#f4c430', lineHeight:1 }}>{avg}</div>
                <StarRating value={Math.round(avg)} readOnly size={18} />
                <div style={{ color:'#8892b0', fontSize:12, marginTop:4, letterSpacing:1 }}>AVERAGE RATING</div>
              </div>
              <div style={{ width:1, background:'rgba(204,214,246,0.1)' }}/>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontFamily:'var(--font-display)', fontSize:40, fontWeight:900, color:'#00c9a7', lineHeight:1 }}>{reviews.length}</div>
                <div style={{ color:'#8892b0', fontSize:12, marginTop:6, letterSpacing:1 }}>VERIFIED REVIEWS</div>
              </div>
            </div>
          )}
        </div>

        {/* Reviews grid */}
        {loading ? (
          <div style={{ textAlign:'center', padding:'40px 0' }}>
            <div style={{ display:'inline-block', width:36, height:36, borderRadius:'50%',
              borderWidth:3, borderStyle:'solid', borderColor:'rgba(0,201,167,0.2)',
              borderTopColor:'#00c9a7', animation:'spin 0.8s linear infinite' }}/>
          </div>
        ) : reviews.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px 0' }}>
            <div style={{ fontSize:48, marginBottom:16 }}>⭐</div>
            <p style={{ color:'#8892b0', fontSize:15 }}>No reviews yet — be the first to share your experience!</p>
          </div>
        ) : (
          <div style={{
            display:'grid',
            gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))',
            gap:24, marginBottom:56,
          }}>
            {reviews.map(r => <ReviewCard key={r.id} review={r} />)}
          </div>
        )}

        {/* Leave a review CTA */}
        {!showForm && status !== 'success' && (
          <div style={{ textAlign:'center', marginBottom:40 }}>
            <button onClick={() => setShowForm(true)} style={{
              background:'linear-gradient(135deg,#f4c430,#e8a800)',
              border:'none', borderRadius:50, padding:'16px 40px',
              color:'#0a1628', fontSize:15, fontWeight:700, cursor:'pointer',
              letterSpacing:0.5, boxShadow:'0 8px 30px rgba(244,196,48,0.3)',
              transition:'all 0.3s',
            }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(244,196,48,0.45)' }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 8px 30px rgba(244,196,48,0.3)' }}
            >
              ✍ Leave a Review
            </button>
          </div>
        )}

        {/* Success message */}
        {status === 'success' && (
          <div style={{
            maxWidth:560, margin:'0 auto', textAlign:'center',
            background:'rgba(0,201,167,0.08)', border:'1px solid rgba(0,201,167,0.25)',
            borderRadius:20, padding:'48px 32px',
          }}>
            <div style={{ fontSize:60, marginBottom:16 }}>🎉</div>
            <h3 style={{ fontFamily:'var(--font-display)', color:'#00c9a7', fontSize:24, marginBottom:12 }}>
              Thank You!
            </h3>
            <p style={{ color:'#8892b0', fontSize:14, lineHeight:1.7 }}>
              Your review has been submitted and is pending approval. We appreciate you taking the time to share your experience with Kixx Kleen!
            </p>
            <button onClick={() => { setStatus(''); setShowForm(false) }} style={{
              marginTop:24, background:'transparent',
              border:'2px solid #00c9a7', color:'#00c9a7',
              padding:'12px 28px', borderRadius:25,
              fontSize:13, fontWeight:700, cursor:'pointer',
            }}>Close</button>
          </div>
        )}

        {/* Review form */}
        {showForm && status !== 'success' && (
          <div style={{
            maxWidth:720, margin:'0 auto',
            background:'rgba(17,34,64,0.6)', border:'1px solid rgba(0,201,167,0.2)',
            borderRadius:24, padding:'clamp(24px,5vw,48px)',
            backdropFilter:'blur(20px)',
          }}>
            <h3 style={{ fontFamily:'var(--font-display)', color:'#f8f9fa', fontSize:24, marginBottom:8 }}>
              Share Your Experience
            </h3>
            <p style={{ color:'#8892b0', fontSize:13, marginBottom:28 }}>
              Your feedback helps others choose Kixx Kleen with confidence.
            </p>

            <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
              {/* Rating */}
              <div>
                <label style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1, display:'block', marginBottom:10 }}>
                  Your Rating *
                </label>
                <StarRating value={form.rating} onChange={v => setForm(f=>({...f, rating:v}))} size={32} />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  <label htmlFor="rv-name" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Full Name *</label>
                  <input id="rv-name" name="name" value={form.name} onChange={set}
                    placeholder="Your name" style={inp} onFocus={focus} onBlur={blur} />
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  <label htmlFor="rv-email" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Email (optional)</label>
                  <input id="rv-email" name="email" type="email" value={form.email} onChange={set}
                    placeholder="your@email.com" style={inp} onFocus={focus} onBlur={blur} />
                </div>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <label htmlFor="rv-service" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Service Used</label>
                <select id="rv-service" name="service" value={form.service} onChange={set}
                  style={{ ...inp, cursor:'pointer' }}>
                  <option value="" style={{ background:'#112240' }}>Select service (optional)...</option>
                  {SERVICES.map(s => <option key={s} value={s} style={{ background:'#112240' }}>{s}</option>)}
                </select>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <label htmlFor="rv-text" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Your Review *</label>
                <textarea id="rv-text" name="text" value={form.text} onChange={set}
                  placeholder="Tell us about your experience with Kixx Kleen..."
                  rows={5} style={{ ...inp, resize:'vertical' }}
                  onFocus={focus} onBlur={blur} />
              </div>

              {status === 'error' && (
                <p style={{ color:'#ff6b6b', fontSize:13, margin:0 }}>⚠ {errMsg}</p>
              )}

              <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
                <button onClick={submit} disabled={status==='loading'} style={{
                  flex:1, minWidth:160, padding:'16px',
                  background: status==='loading' ? 'rgba(0,201,167,0.5)' : 'linear-gradient(135deg,#00c9a7,#00a98a)',
                  border:'none', borderRadius:12, color:'#0a1628', fontWeight:700,
                  fontSize:14, cursor:status==='loading'?'not-allowed':'pointer',
                  boxShadow:'0 6px 20px rgba(0,201,167,0.3)',
                }}>
                  {status==='loading' ? '⏳ Submitting...' : '✓ Submit Review'}
                </button>
                <button onClick={() => { setShowForm(false); setStatus(''); setErrMsg('') }} style={{
                  padding:'16px 24px', background:'transparent',
                  border:'1px solid rgba(204,214,246,0.2)', borderRadius:12,
                  color:'#8892b0', fontSize:14, cursor:'pointer',
                }}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </section>
  )
}
