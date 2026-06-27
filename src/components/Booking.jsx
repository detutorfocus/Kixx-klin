import { useState } from 'react'
import { bookingApi } from '../api/client'

const SERVICE_OPTIONS = [
  'Industrial Cleaning',
  'Fumigation Service',
  'Upholstery Cleaning',
  'Carwash & Laundry',
]
const TIME_SLOTS = ['8:00 AM','10:00 AM','12:00 PM','2:00 PM','4:00 PM','6:00 PM']

const EMPTY = { name:'', email:'', phone:'', service:'', date:'', time:'', address:'', budget:'', dob_day:'', dob_month:'', notes:'' }

export default function Booking() {
  const [form,    setForm]    = useState(EMPTY)
  const [status,  setStatus]  = useState('')   // '' | 'loading' | 'success' | 'error'
  const [errMsg,  setErrMsg]  = useState('')

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.service || !form.date) {
      setErrMsg('Please fill in all required fields: Name, Email, Service, and Date.')
      setStatus('error')
      return
    }
    setStatus('loading')
    setErrMsg('')
    try {
      await bookingApi.create({
        ...form,
        budget:    form.budget    ? parseInt(form.budget)    : null,
        dob_day:   form.dob_day   ? parseInt(form.dob_day)   : null,
        dob_month: form.dob_month ? parseInt(form.dob_month) : null,
      })
      setStatus('success')
      setForm(EMPTY)
    } catch (err) {
      const detail = err.response?.data?.detail
      setErrMsg(typeof detail === 'string' ? detail : 'Something went wrong. Please try again or contact us directly.')
      setStatus('error')
    }
  }

  const inp = {
    width: '100%', padding: '14px 18px', borderRadius: 12,
    background: 'rgba(17,34,64,0.8)', border: '1px solid rgba(204,214,246,0.12)',
    color: '#f8f9fa', fontSize: 14, outline: 'none', transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  }
  const focus = e => e.target.style.borderColor = '#00c9a7'
  const blur  = e => e.target.style.borderColor = 'rgba(204,214,246,0.12)'

  if (status === 'success') return (
    <section id="booking" style={{ padding:'100px 5%', background:'#0a1628' }}>
      <div style={{ maxWidth:640, margin:'0 auto', textAlign:'center', padding:'60px 20px' }}>
        <div style={{ fontSize:72, marginBottom:24 }}>✅</div>
        <h3 style={{ fontFamily:'var(--font-display)', fontSize:28, color:'#00c9a7', marginBottom:16 }}>
          Booking Received!
        </h3>
        <p style={{ color:'#8892b0', fontSize:15, marginBottom:8, lineHeight:1.7 }}>
          We've received your booking and a confirmation email is on its way to you.
          Our team will contact you shortly to confirm all details.
        </p>
        <p style={{ color:'#8892b0', fontSize:14, marginBottom:32 }}>
          Need it faster? WhatsApp us at{' '}
          <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer"
            style={{ color:'#25D366', fontWeight:700, textDecoration:'none' }}>
            +234 816 734 0954
          </a>
        </p>
        <div style={{ display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap' }}>
          <button onClick={() => setStatus('')} style={{
            background:'linear-gradient(135deg,#00c9a7,#00a98a)', color:'#0a1628',
            padding:'14px 32px', borderRadius:25, border:'none',
            fontSize:14, fontWeight:700, cursor:'pointer',
          }}>Book Another Service</button>
          <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{
            background:'linear-gradient(135deg,#25D366,#1da851)', color:'#fff',
            padding:'14px 32px', borderRadius:25, textDecoration:'none',
            fontSize:14, fontWeight:700,
          }}>Chat on WhatsApp</a>
        </div>
      </div>
    </section>
  )

  return (
    <section id="booking" style={{ padding:'100px 5%', background:'#0a1628' }}>
      <div style={{ maxWidth:960, margin:'0 auto' }}>

        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:56 }}>
          <span style={{ fontSize:12, color:'#00c9a7', letterSpacing:3, textTransform:'uppercase', fontWeight:700 }}>
            Ready to Start?
          </span>
          <h2 style={{
            fontFamily:'var(--font-display)', fontSize:'clamp(2rem,5vw,3.5rem)',
            fontWeight:900, marginTop:12, color:'#f8f9fa',
          }}>
            Book a <span style={{ color:'#00c9a7', fontStyle:'italic' }}>Service</span>
          </h2>
          <p style={{ color:'#8892b0', marginTop:16, fontSize:15, maxWidth:500, margin:'16px auto 0' }}>
            Fill the form and we'll confirm within the hour — or reach us directly.
          </p>

          <div style={{ display:'flex', gap:14, justifyContent:'center', marginTop:28, flexWrap:'wrap' }}>
            <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{
              display:'inline-flex', alignItems:'center', gap:8,
              background:'rgba(37,211,102,0.1)', border:'1px solid rgba(37,211,102,0.3)',
              color:'#25D366', padding:'10px 20px', borderRadius:25,
              fontSize:13, fontWeight:700, textDecoration:'none',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              +234 816 734 0954
            </a>
            <a href="mailto:kixxgideon@gmail.com" style={{
              display:'inline-flex', alignItems:'center', gap:8,
              background:'rgba(0,201,167,0.1)', border:'1px solid rgba(0,201,167,0.25)',
              color:'#00c9a7', padding:'10px 20px', borderRadius:25,
              fontSize:13, fontWeight:700, textDecoration:'none',
            }}>
              ✉ kixxgideon@gmail.com
            </a>
          </div>
        </div>

        {/* Form card */}
        <div style={{
          background:'rgba(17,34,64,0.5)', border:'1px solid rgba(0,201,167,0.15)',
          borderRadius:24, padding:'clamp(24px,5vw,48px)', backdropFilter:'blur(20px)',
        }}>
          <div style={{
            display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:20,
          }}>
            {[
              { label:'Full Name *',        name:'name',    type:'text',  ph:'Your full name' },
              { label:'Email Address *',    name:'email',   type:'email', ph:'your@email.com' },
              { label:'Phone / WhatsApp',   name:'phone',   type:'tel',   ph:'+234 xxx xxx xxxx' },
              { label:'Service Address',    name:'address', type:'text',  ph:'Where we should come' },
            { label:'Budget / Price (₦)', name:'budget',  type:'number',ph:'e.g. 15000' },
            ].map(f => (
              <div key={f.name} style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <label htmlFor={`bk-${f.name}`} style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>
                  {f.label}
                </label>
                <input id={`bk-${f.name}`} type={f.type} name={f.name} value={form[f.name]}
                  onChange={set} placeholder={f.ph} style={inp}
                  onFocus={focus} onBlur={blur}
                  autoComplete={f.name==='email'?'email':f.name==='name'?'name':'off'}
                  min={f.type==='number'?0:undefined}
                />
              </div>
            ))}

            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <label htmlFor="bk-service" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>
                Service *
              </label>
              <select id="bk-service" name="service" value={form.service} onChange={set}
                style={{ ...inp, cursor:'pointer' }}>
                <option value="" style={{ background:'#112240' }}>Select a service...</option>
                {SERVICE_OPTIONS.map(s => (
                  <option key={s} value={s} style={{ background:'#112240' }}>{s}</option>
                ))}
              </select>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <label htmlFor="bk-date" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>
                Preferred Date *
              </label>
              <input id="bk-date" type="date" name="date" value={form.date} onChange={set}
                style={{ ...inp, colorScheme:'dark' }} />
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <label htmlFor="bk-time" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>
                Preferred Time
              </label>
              <select id="bk-time" name="time" value={form.time} onChange={set}
                style={{ ...inp, cursor:'pointer' }}>
                <option value="" style={{ background:'#112240' }}>Select time slot...</option>
                {TIME_SLOTS.map(t => (
                  <option key={t} value={t} style={{ background:'#112240' }}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Birthday section */}
          <div style={{
            marginTop:20, padding:'20px 24px', borderRadius:14,
            background:'rgba(244,196,48,0.06)', border:'1px solid rgba(244,196,48,0.2)',
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
              <span style={{ fontSize:18 }}>🎂</span>
              <span style={{ color:'#f4c430', fontWeight:700, fontSize:14 }}>Birthday (Optional)</span>
            </div>
            <p style={{ color:'#8892b0', fontSize:12, marginBottom:16 }}>
              Share your birthday so we can send you a special surprise on your big day!
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <label htmlFor="bk-dob-day" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>
                  Day
                </label>
                <select id="bk-dob-day" name="dob_day" value={form.dob_day} onChange={set}
                  style={{ ...inp, cursor:'pointer' }}>
                  <option value="" style={{ background:'#112240' }}>Day</option>
                  {Array.from({length:31},(_,i)=>i+1).map(d=>(
                    <option key={d} value={d} style={{ background:'#112240' }}>{d}</option>
                  ))}
                </select>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <label htmlFor="bk-dob-month" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>
                  Month
                </label>
                <select id="bk-dob-month" name="dob_month" value={form.dob_month} onChange={set}
                  style={{ ...inp, cursor:'pointer' }}>
                  <option value="" style={{ background:'#112240' }}>Month</option>
                  {['January','February','March','April','May','June','July','August','September','October','November','December'].map((m,i)=>(
                    <option key={m} value={i+1} style={{ background:'#112240' }}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ marginTop:20, display:'flex', flexDirection:'column', gap:8 }}>
            <label htmlFor="bk-notes" style={{ fontSize:11, color:'#8892b0', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>
              Additional Notes
            </label>
            <textarea id="bk-notes" name="notes" value={form.notes} onChange={set}
              placeholder="Any special requirements or details about the job..."
              rows={4} style={{ ...inp, resize:'vertical' }}
              onFocus={focus} onBlur={blur} />
          </div>

          {status === 'error' && (
            <p style={{ color:'#ff6b6b', fontSize:14, marginTop:16 }}>⚠ {errMsg}</p>
          )}

          <div style={{ display:'flex', gap:16, marginTop:32, flexWrap:'wrap' }}>
            <button onClick={handleSubmit} disabled={status === 'loading'} style={{
              flex:1, minWidth:200, padding:'18px',
              background: status === 'loading'
                ? 'rgba(0,201,167,0.5)'
                : 'linear-gradient(135deg,#00c9a7,#00a98a)',
              color:'#0a1628', border:'none', borderRadius:14,
              fontSize:15, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase',
              cursor: status === 'loading' ? 'not-allowed' : 'pointer',
              boxShadow:'0 8px 30px rgba(0,201,167,0.3)',
            }}>
              {status === 'loading' ? '⏳ Sending...' : '✓ Confirm Booking'}
            </button>

            <a href="https://wa.me/2348167340954?text=Hello%20Kixx%20Kleen%2C%20I%20want%20to%20book%20a%20service"
              target="_blank" rel="noopener noreferrer" style={{
                flex:1, minWidth:200, padding:'18px',
                background:'linear-gradient(135deg,#25D366,#1da851)',
                color:'#fff', border:'none', borderRadius:14,
                fontSize:15, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase',
                cursor:'pointer', textDecoration:'none',
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                boxShadow:'0 8px 30px rgba(37,211,102,0.25)',
              }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Book via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
