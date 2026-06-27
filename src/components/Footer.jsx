import logo from '../assets/logo.jpg'

export default function Footer() {
  return (
    <footer id="contact" style={{
      background: 'linear-gradient(135deg, #070f1e, #0a1628)',
      borderTop: '1px solid rgba(0,201,167,0.1)',
      padding: '80px 5% 40px',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 48, marginBottom: 64 }}>

          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <img src={logo} alt="Kixx Kleen" style={{
                width: 52, height: 52, borderRadius: '50%', objectFit: 'cover',
                border: '2px solid rgba(0,201,167,0.4)',
                boxShadow: '0 0 16px rgba(0,201,167,0.2)',
              }} />
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: '#f8f9fa' }}>
                  KIXX KLEEN
                </div>
                <div style={{ fontSize: 9, color: '#00c9a7', letterSpacing: 1.5, textTransform: 'uppercase' }}>
                  Company Limited
                </div>
              </div>
            </div>
            <p style={{ color: '#8892b0', fontSize: 14, lineHeight: 1.8, marginBottom: 24 }}>
              Port Harcourt's trusted cleaning experts. Professional, reliable, and always spotless. Your cleanliness is our value.
            </p>
            {/* Social icons */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[
                { icon: 'f', label: 'Facebook', color: '#1877F2', href: '#' },
                { icon: '▶', label: 'YouTube', color: '#FF0000', href: '#' },
                { icon: '📸', label: 'Instagram', color: '#E4405F', href: '#' },
              ].map((s) => (
                <a key={s.label} href={s.href} title={s.label} style={{
                  width: 38, height: 38, borderRadius: '50%',
                  background: `${s.color}18`, border: `1px solid ${s.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: s.icon.length === 1 ? 14 : 16,
                  color: s.color, fontWeight: 900, textDecoration: 'none',
                  transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = `${s.color}30`; e.currentTarget.style.transform = 'translateY(-3px)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = `${s.color}18`; e.currentTarget.style.transform = 'translateY(0)' }}
                >{s.icon}</a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 style={{ color: '#f8f9fa', fontWeight: 700, marginBottom: 20, fontSize: 16, letterSpacing: 0.5 }}>Our Services</h4>
            {['Industrial Cleaning', 'Fumigation Service', 'Upholstery Cleaning', 'Carwash & Laundry'].map(s => (
              <a key={s} href="#services" style={{
                display: 'block', color: '#8892b0', fontSize: 14, marginBottom: 14,
                transition: 'color 0.2s, padding-left 0.2s', textDecoration: 'none',
              }}
                onMouseEnter={e => { e.target.style.color = '#00c9a7'; e.target.style.paddingLeft = '6px' }}
                onMouseLeave={e => { e.target.style.color = '#8892b0'; e.target.style.paddingLeft = '0' }}
              >→ {s}</a>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ color: '#f8f9fa', fontWeight: 700, marginBottom: 20, fontSize: 16, letterSpacing: 0.5 }}>Contact Us</h4>
            {[
              { icon: '📍', text: 'Road 32, Federal Housing Estate, Woji, Port Harcourt' },
              {
                icon: '💬', text: '+234 816 734 0954',
                href: 'https://wa.me/2348167340954', label: 'WhatsApp',
              },
              {
                icon: '✉️', text: 'kixxgideon@gmail.com',
                href: 'mailto:kixxgideon@gmail.com',
              },
              { icon: '🕐', text: 'Mon–Sat: 7AM–7PM | Sun: On Request' },
            ].map(item => (
              <div key={item.text} style={{ display: 'flex', gap: 12, marginBottom: 18, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 16, marginTop: 1, flexShrink: 0 }}>{item.icon}</span>
                {item.href ? (
                  <a href={item.href} target={item.href.startsWith('https') ? '_blank' : undefined}
                    rel="noopener noreferrer" style={{
                      color: '#00c9a7', fontSize: 13, lineHeight: 1.6,
                      textDecoration: 'none', fontWeight: 600,
                    }}
                    onMouseEnter={e => e.target.style.textDecoration = 'underline'}
                    onMouseLeave={e => e.target.style.textDecoration = 'none'}
                  >{item.text}</a>
                ) : (
                  <span style={{ color: '#8892b0', fontSize: 13, lineHeight: 1.6 }}>{item.text}</span>
                )}
              </div>
            ))}

            {/* WhatsApp CTA */}
            <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'linear-gradient(135deg,#25D366,#1da851)',
              color: '#fff', padding: '11px 22px', borderRadius: 25,
              fontSize: 13, fontWeight: 700, textDecoration: 'none', marginTop: 8,
              boxShadow: '0 4px 15px rgba(37,211,102,0.25)',
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(37,211,102,0.4)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(37,211,102,0.25)' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Chat on WhatsApp
            </a>
          </div>

          {/* Newsletter */}
          <div>
            <h4 style={{ color: '#f8f9fa', fontWeight: 700, marginBottom: 20, fontSize: 16, letterSpacing: 0.5 }}>Stay Updated</h4>
            <p style={{ color: '#8892b0', fontSize: 13, lineHeight: 1.7, marginBottom: 20 }}>
              Subscribe for promotions, tips, and updates from Kixx Kleen.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <input placeholder="Your email address" style={{
                flex: 1, padding: '12px 16px', borderRadius: 25,
                background: 'rgba(17,34,64,0.8)', border: '1px solid rgba(204,214,246,0.12)',
                color: '#f8f9fa', fontSize: 13, outline: 'none', minWidth: 0,
              }}
                onFocus={e => e.target.style.borderColor = '#00c9a7'}
                onBlur={e => e.target.style.borderColor = 'rgba(204,214,246,0.12)'}
              />
              <button style={{
                background: 'linear-gradient(135deg,#00c9a7,#00a98a)',
                border: 'none', borderRadius: 25, padding: '12px 18px',
                color: '#0a1628', fontWeight: 700, cursor: 'pointer', fontSize: 15,
                transition: 'transform 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              >→</button>
            </div>

            {/* Direct email link */}
            <a href="mailto:kixxgideon@gmail.com" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 20,
              color: '#8892b0', fontSize: 13, textDecoration: 'none', transition: 'color 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.color = '#00c9a7'}
              onMouseLeave={e => e.currentTarget.style.color = '#8892b0'}
            >
              ✉ kixxgideon@gmail.com
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid rgba(204,214,246,0.08)', paddingTop: 32,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 16,
        }}>
          <p style={{ color: '#8892b0', fontSize: 13 }}>
            © {new Date().getFullYear()} Kixx Kleen Company Limited. All rights reserved.
          </p>
          <p style={{ color: '#8892b0', fontSize: 13 }}>
            Road 32, Federal Housing Estate, Woji, Port Harcourt
          </p>
        </div>
      </div>
    </footer>
  )
}
