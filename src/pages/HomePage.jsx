import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Services from '../components/Services'
import Portfolio from '../components/Portfolio'
import Reviews from '../components/Reviews'
import Booking from '../components/Booking'
import LiveChat from '../components/LiveChat'
import Footer from '../components/Footer'
import logo from '../assets/logo.jpg'

export default function HomePage() {
  return (
    <div>
      <Navbar />
      <Hero />
      <Services />
      <Portfolio />
      <Reviews />
      <Booking />

      {/* About Section */}
      <section id="about" style={{
        padding: '100px 5%',
        background: 'linear-gradient(135deg, #112240, #0a1628)',
        borderTop: '1px solid rgba(0,201,167,0.08)',
      }}>
        <div style={{
          maxWidth: 1100, margin: '0 auto',
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: 64, alignItems: 'center',
        }} className="about-grid">
          <div>
            <span style={{ fontSize: 12, color: '#00c9a7', letterSpacing: 3, textTransform: 'uppercase', fontWeight: 700 }}>
              About Us
            </span>
            {/* Logo in about section */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '20px 0' }}>
              <img src={logo} alt="Kixx Kleen" style={{
                width: 72, height: 72, borderRadius: '50%', objectFit: 'cover',
                border: '2px solid rgba(0,201,167,0.4)',
                boxShadow: '0 0 20px rgba(0,201,167,0.2)',
              }} />
              <div>
                <h2 style={{
                  fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)',
                  fontWeight: 900, color: '#f8f9fa', lineHeight: 1.2,
                }}>
                  Kixx Kleen<br />
                  <span style={{ color: '#f4c430', fontStyle: 'italic' }}>Company Ltd.</span>
                </h2>
                <p style={{ color: '#00c9a7', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', marginTop: 4 }}>
                  Your Cleanliness Is Our Value
                </p>
              </div>
            </div>

            <p style={{ color: '#8892b0', fontSize: 15, lineHeight: 1.9, marginBottom: 20 }}>
              Kixx Kleen Company Limited has been delivering top-tier cleaning solutions across Port Harcourt for over 5 years. From sprawling industrial facilities to intimate residential spaces, we bring precision and care to every single job.
            </p>
            <p style={{ color: '#8892b0', fontSize: 15, lineHeight: 1.9, marginBottom: 32 }}>
              Our certified team uses industry-leading equipment and eco-conscious chemicals to ensure results that last — giving you a space you're genuinely proud of.
            </p>

            {/* Contact links in about */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
              <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                color: '#25D366', fontSize: 14, fontWeight: 600, textDecoration: 'none',
                transition: 'gap 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.gap = '14px'}
                onMouseLeave={e => e.currentTarget.style.gap = '10px'}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                +234 816 734 0954 (WhatsApp)
              </a>
              <a href="mailto:kixxgideon@gmail.com" style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                color: '#00c9a7', fontSize: 14, fontWeight: 600, textDecoration: 'none',
              }}>
                ✉ kixxgideon@gmail.com
              </a>
            </div>

            <a href="#booking" style={{
              display: 'inline-block', background: 'transparent',
              border: '2px solid #00c9a7', color: '#00c9a7',
              padding: '14px 32px', borderRadius: 50,
              fontSize: 14, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase',
              transition: 'all 0.3s', textDecoration: 'none',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#00c9a7'; e.currentTarget.style.color = '#0a1628' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#00c9a7' }}
            >Work With Us</a>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {[
              { icon: '🏆', title: 'Award Winning', desc: 'Best Cleaning Service PH 2023' },
              { icon: '🌿', title: 'Eco-Friendly', desc: 'Safe chemicals, green methods' },
              { icon: '⚡', title: 'Fast Response', desc: 'Same-day service available' },
              { icon: '🔒', title: 'Insured & Bonded', desc: 'Fully licensed operations' },
            ].map(item => (
              <div key={item.title} style={{
                background: 'rgba(10,22,40,0.6)', border: '1px solid rgba(204,214,246,0.08)',
                borderRadius: 16, padding: '24px 20px', textAlign: 'center',
                backdropFilter: 'blur(10px)', transition: 'all 0.3s',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,201,167,0.3)'; e.currentTarget.style.transform = 'translateY(-4px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(204,214,246,0.08)'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                <div style={{ fontSize: 38, marginBottom: 12 }}>{item.icon}</div>
                <h4 style={{ color: '#f8f9fa', fontWeight: 700, fontSize: 15, marginBottom: 8 }}>{item.title}</h4>
                <p style={{ color: '#8892b0', fontSize: 12, lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <LiveChat />

      <style>{`
        @media(max-width:768px){
          .about-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
