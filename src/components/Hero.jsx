import logo from '../assets/logo.jpg'

export default function Hero() {
  const particles = Array.from({ length: 18 }, (_, i) => i)

  return (
    <section id="hero" style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a1628 0%, #112240 50%, #0a1628 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden', padding: '80px 5% 0',
    }}>
      {/* Grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(0,201,167,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,201,167,0.04) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />
      {/* Orbs */}
      <div style={{ position: 'absolute', width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,201,167,0.1) 0%, transparent 70%)', top: '-120px', right: '-120px', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle, rgba(244,196,48,0.07) 0%, transparent 70%)', bottom: '-120px', left: '-120px', pointerEvents: 'none' }} />

      {/* Particles */}
      {particles.map(i => (
        <div key={i} style={{
          position: 'absolute',
          width: (Math.sin(i * 47) * 3 + 4) + 'px',
          height: (Math.sin(i * 47) * 3 + 4) + 'px',
          borderRadius: '50%',
          background: i % 2 === 0 ? 'rgba(0,201,167,0.5)' : 'rgba(244,196,48,0.4)',
          left: (Math.sin(i * 23) * 45 + 50) + '%',
          top: (Math.cos(i * 31) * 45 + 50) + '%',
          animation: `float ${(Math.abs(Math.sin(i * 7)) * 5 + 6)}s ease-in-out infinite`,
          animationDelay: (i * 0.35) + 's',
        }} />
      ))}

      <div style={{ textAlign: 'center', position: 'relative', zIndex: 1, maxWidth: 820 }}>
        
        {/* Logo */}
        <div style={{
          display: 'flex', justifyContent: 'center', marginBottom: 32,
        }}>
          <div style={{
            width: 110, height: 110, borderRadius: '50%', overflow: 'hidden',
            border: '3px solid rgba(0,201,167,0.5)',
            boxShadow: '0 0 40px rgba(0,201,167,0.3), 0 0 80px rgba(0,201,167,0.1)',
            animation: 'glow 3s ease-in-out infinite',
          }}>
            <img src={logo} alt="Kixx Kleen Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>

        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(0,201,167,0.1)', border: '1px solid rgba(0,201,167,0.3)',
          borderRadius: 25, padding: '8px 20px', marginBottom: 28,
          fontSize: 12, color: '#00c9a7', letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 700,
        }}>
          <span>✦</span> Port Harcourt's Premier Cleaning Experts <span>✦</span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.8rem, 8vw, 6rem)',
          fontWeight: 900, lineHeight: 1.05, marginBottom: 20,
          background: 'linear-gradient(135deg, #f8f9fa 0%, #ccd6f6 40%, #00c9a7 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Spotless.{' '}
          <span style={{
            fontStyle: 'italic',
            background: 'linear-gradient(135deg, #f4c430, #e8a800)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Always.</span>
        </h1>

        <p style={{
          color: '#8892b0', fontSize: 'clamp(1rem, 2.5vw, 1.15rem)',
          maxWidth: 560, margin: '0 auto 36px', fontWeight: 300, lineHeight: 1.85,
        }}>
          Professional industrial cleaning, fumigation, upholstery care, carwash & laundry services across Port Harcourt. Precision results, every single time.
        </p>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
          <a href="#booking" style={{
            background: 'linear-gradient(135deg, #00c9a7, #00a98a)',
            color: '#0a1628', padding: '16px 36px', borderRadius: 50,
            fontSize: 14, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase',
            boxShadow: '0 8px 30px rgba(0,201,167,0.4)',
            transition: 'all 0.3s', display: 'inline-block', textDecoration: 'none',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,201,167,0.5)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,201,167,0.4)' }}
          >Book a Service</a>

          <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{
            background: 'linear-gradient(135deg, #25D366, #1da851)',
            color: '#fff', padding: '16px 36px', borderRadius: 50,
            fontSize: 14, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase',
            boxShadow: '0 8px 30px rgba(37,211,102,0.3)',
            transition: 'all 0.3s', display: 'inline-flex', alignItems: 'center',
            gap: 8, textDecoration: 'none',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(37,211,102,0.45)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(37,211,102,0.3)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp Us
          </a>

          <a href="#services" style={{
            border: '2px solid rgba(248,249,250,0.15)', color: '#f8f9fa',
            padding: '16px 36px', borderRadius: 50,
            fontSize: 14, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase',
            transition: 'all 0.3s', display: 'inline-block',
            background: 'rgba(255,255,255,0.04)', textDecoration: 'none',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#00c9a7'; e.currentTarget.style.color = '#00c9a7' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(248,249,250,0.15)'; e.currentTarget.style.color = '#f8f9fa' }}
          >Our Services</a>
        </div>

        {/* Trust badges */}
        <div style={{
          display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 60,
        }}>
          {['✓ Fully Insured', '✓ Same-Day Available', '✓ Eco-Friendly Products', '✓ 5+ Years Experience'].map(badge => (
            <span key={badge} style={{
              fontSize: 12, color: '#8892b0', background: 'rgba(17,34,64,0.6)',
              border: '1px solid rgba(204,214,246,0.1)', borderRadius: 20,
              padding: '6px 14px', letterSpacing: 0.5,
            }}>{badge}</span>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 48, justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { num: '500+', label: 'Jobs Completed' },
            { num: '98%', label: 'Satisfaction Rate' },
            { num: '5+', label: 'Years Experience' },
            { num: '24/7', label: 'Support Available' },
          ].map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 900,
                color: '#00c9a7', lineHeight: 1,
              }}>{stat.num}</div>
              <div style={{ fontSize: 11, color: '#8892b0', marginTop: 6, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.5; }
          50% { transform: translateY(-18px) rotate(180deg); opacity: 1; }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 30px rgba(0,201,167,0.3), 0 0 60px rgba(0,201,167,0.1); }
          50% { box-shadow: 0 0 50px rgba(0,201,167,0.5), 0 0 100px rgba(0,201,167,0.2); }
        }
      `}</style>
    </section>
  )
}
