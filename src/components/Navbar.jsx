import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/logo.jpg'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { label: 'Home', href: '#hero' },
    { label: 'Services', href: '#services' },
    { label: 'Portfolio', href: '#portfolio' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ]

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        background: scrolled ? 'rgba(10,22,40,0.97)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(0,201,167,0.15)' : 'none',
        transition: 'all 0.4s ease',
        padding: '0 5%',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '72px',
      }}>
        {/* Logo */}
        <a href="#hero" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
          <img
            src={logo}
            alt="Kixx Kleen Logo"
            style={{
              width: 48, height: 48, borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid rgba(0,201,167,0.5)',
              boxShadow: '0 0 16px rgba(0,201,167,0.3)',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800,
              color: '#f8f9fa', letterSpacing: 1,
            }}>KIXX KLEEN</span>
            <span style={{ fontSize: 9, color: '#00c9a7', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600 }}>
              Your Cleanliness Is Our Value
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', gap: 32, alignItems: 'center' }} className="desktop-nav">
          {navLinks.map(link => (
            <a key={link.label} href={link.href} style={{
              color: '#ccd6f6', fontSize: 13, fontWeight: 500, letterSpacing: 0.5,
              transition: 'color 0.2s', textTransform: 'uppercase', textDecoration: 'none',
            }}
              onMouseEnter={e => e.target.style.color = '#00c9a7'}
              onMouseLeave={e => e.target.style.color = '#ccd6f6'}
            >{link.label}</a>
          ))}

          <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{
            background: 'linear-gradient(135deg, #25D366, #1da851)',
            color: '#fff', padding: '9px 20px', borderRadius: 25,
            fontSize: 13, fontWeight: 700, letterSpacing: 0.5,
            display: 'flex', alignItems: 'center', gap: 7, textDecoration: 'none',
            boxShadow: '0 4px 15px rgba(37,211,102,0.3)',
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(37,211,102,0.4)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(37,211,102,0.3)' }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp
          </a>

          <a href="#booking" style={{
            background: 'linear-gradient(135deg, #00c9a7, #00a98a)',
            color: '#0a1628', padding: '10px 22px', borderRadius: 25,
            fontSize: 13, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase',
            transition: 'transform 0.2s, box-shadow 0.2s', textDecoration: 'none',
            boxShadow: '0 4px 15px rgba(0,201,167,0.3)',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,201,167,0.5)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,201,167,0.3)' }}
          >Book Now</a>

          <Link to="/admin" style={{
            color: '#8892b0', fontSize: 12, fontWeight: 500, textDecoration: 'none',
            border: '1px solid rgba(136,146,176,0.3)', padding: '8px 16px', borderRadius: 20,
          }}>Admin</Link>
        </div>

        {/* Hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="hamburger" style={{
          background: 'none', border: 'none', color: '#f8f9fa', fontSize: 26,
          cursor: 'pointer', display: 'none',
        }}>☰</button>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          position: 'fixed', top: 72, left: 0, right: 0, zIndex: 999,
          background: 'rgba(10,22,40,0.98)', backdropFilter: 'blur(16px)',
          padding: '24px 5%', borderBottom: '1px solid rgba(0,201,167,0.15)',
          display: 'flex', flexDirection: 'column', gap: 20,
        }}>
          {navLinks.map(link => (
            <a key={link.label} href={link.href} onClick={() => setMenuOpen(false)} style={{
              color: '#ccd6f6', fontSize: 16, fontWeight: 500, textDecoration: 'none',
              textTransform: 'uppercase', letterSpacing: 1,
            }}>{link.label}</a>
          ))}
          <a href="https://wa.me/2348167340954" target="_blank" rel="noopener noreferrer" style={{
            background: 'linear-gradient(135deg,#25D366,#1da851)',
            color: '#fff', padding: '12px 20px', borderRadius: 25,
            fontSize: 14, fontWeight: 700, textDecoration: 'none', textAlign: 'center',
          }}>WhatsApp Us</a>
          <a href="#booking" onClick={() => setMenuOpen(false)} style={{
            background: 'linear-gradient(135deg,#00c9a7,#00a98a)',
            color: '#0a1628', padding: '12px 20px', borderRadius: 25,
            fontSize: 14, fontWeight: 700, textDecoration: 'none', textAlign: 'center',
          }}>Book Now</a>
        </div>
      )}

      <style>{`
        @media(max-width:900px){
          .desktop-nav { display: none !important; }
          .hamburger { display: block !important; }
        }
      `}</style>
    </>
  )
}
