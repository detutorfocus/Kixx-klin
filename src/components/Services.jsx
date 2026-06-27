import { useState } from 'react'

const services = [
  {
    icon: '🏭',
    title: 'Industrial Cleaning',
    desc: 'Comprehensive industrial facility cleaning using professional-grade equipment. Factories, warehouses, construction sites, and commercial spaces.',
    features: ['Deep surface sanitization', 'High-pressure washing', 'Chemical treatment', 'Post-construction cleanup'],
    color: '#00c9a7',
  },
  {
    icon: '🧪',
    title: 'Fumigation Service',
    desc: 'Expert pest control and fumigation solutions for residential and commercial properties. Safe, effective, and long-lasting treatments.',
    features: ['Rodent control', 'Insect extermination', 'Termite treatment', 'Eco-friendly chemicals'],
    color: '#f4c430',
  },
  {
    icon: '🛋️',
    title: 'Upholstery Cleaning',
    desc: 'Professional cleaning and restoration of sofas, chairs, carpets, and all fabric furnishings. Restore your furniture to its original glory.',
    features: ['Sofa & chair cleaning', 'Carpet shampooing', 'Stain removal', 'Odor elimination'],
    color: '#7c83fd',
  },
  {
    icon: '🚗',
    title: 'Carwash & Laundry',
    desc: 'Premium vehicle detailing and laundry services. Interior and exterior car cleaning combined with professional laundry care.',
    features: ['Full car detailing', 'Interior vacuuming', 'Clothes washing & ironing', 'Express service available'],
    color: '#ff6b6b',
  },
]

export default function Services() {
  const [hovered, setHovered] = useState(null)

  return (
    <section id="services" style={{ padding: '100px 5%', background: '#0a1628' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <span style={{
            fontSize: 12, color: '#00c9a7', letterSpacing: 3,
            textTransform: 'uppercase', fontWeight: 700,
          }}>What We Offer</span>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,5vw,3.5rem)',
            fontWeight: 900, marginTop: 12, lineHeight: 1.1,
            color: '#f8f9fa',
          }}>
            Our <span style={{ color: '#00c9a7', fontStyle: 'italic' }}>Services</span>
          </h2>
          <p style={{ color: '#8892b0', marginTop: 16, maxWidth: 500, margin: '16px auto 0', fontSize: 16 }}>
            Comprehensive cleaning solutions tailored to meet every need — from industrial to personal.
          </p>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 28,
        }}>
          {services.map((svc, i) => (
            <div key={svc.title}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: hovered === i ? `linear-gradient(135deg, rgba(17,34,64,0.9), rgba(17,34,64,0.6))` : 'rgba(17,34,64,0.6)',
                border: `1px solid ${hovered === i ? svc.color : 'rgba(204,214,246,0.08)'}`,
                borderRadius: 20, padding: '36px 32px',
                transition: 'all 0.4s ease',
                transform: hovered === i ? 'translateY(-8px)' : 'translateY(0)',
                boxShadow: hovered === i ? `0 20px 60px ${svc.color}22` : 'none',
                cursor: 'default',
                backdropFilter: 'blur(10px)',
              }}>
              <div style={{
                width: 64, height: 64, borderRadius: 16,
                background: `${svc.color}18`,
                border: `1px solid ${svc.color}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28, marginBottom: 24,
                transition: 'transform 0.3s',
                transform: hovered === i ? 'scale(1.1) rotate(5deg)' : 'scale(1)',
              }}>{svc.icon}</div>

              <h3 style={{
                fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700,
                color: '#f8f9fa', marginBottom: 12,
              }}>{svc.title}</h3>

              <p style={{ color: '#8892b0', fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>
                {svc.desc}
              </p>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {svc.features.map(feat => (
                  <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: svc.color, flexShrink: 0,
                      boxShadow: `0 0 8px ${svc.color}`,
                    }} />
                    <span style={{ color: '#ccd6f6', fontSize: 13 }}>{feat}</span>
                  </li>
                ))}
              </ul>

              <a href="#booking" style={{
                display: 'inline-block', marginTop: 28,
                color: svc.color, fontSize: 13, fontWeight: 700,
                letterSpacing: 1, textTransform: 'uppercase',
                borderBottom: `1px solid ${svc.color}50`,
                paddingBottom: 2, transition: 'letter-spacing 0.3s',
              }}
                onMouseEnter={e => e.target.style.letterSpacing = '2px'}
                onMouseLeave={e => e.target.style.letterSpacing = '1px'}
              >Book This Service →</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
