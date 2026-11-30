import { useEffect, useState } from 'react'
import { sections } from './content'
import './App.css'

const URL_RE = /((?:https?:\/\/|www\.|plato\.stanford\.edu|iep\.utm\.edu|pmc\.ncbi\.nlm\.nih\.gov|ia600701\.us\.archive\.org)[^\s]+)/g

function Linkify({ text }) {
  return text.split(URL_RE).map((part, i) => {
    if (i % 2 === 0) return part
    const m = part.match(/^(.*?)([.,;)"”]*)$/)
    const url = m[1]
    const trail = m[2]
    const href = /^https?:\/\//.test(url) ? url : `https://${url}`
    return (
      <span key={i}>
        <a href={href} target="_blank" rel="noopener noreferrer">{url}</a>
        {trail}
      </span>
    )
  })
}

function Video({ id }) {
  return (
    <div className="video">
      <div className="video-frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={`YouTube video ${id}`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <a className="video-link" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">
        Watch on YouTube
      </a>
    </div>
  )
}

function Block({ b }) {
  switch (b.k) {
    case 'h': return <h3 className="sub">{b.t}</h3>
    case 'h3': return <h4 className="item">{b.t}</h4>
    case 'p': return <p><Linkify text={b.t} /></p>
    case 'q': return <ul className="bullets"><li><Linkify text={b.t} /></li></ul>
    case 'src': return <p className="source"><Linkify text={b.t} /></p>
    case 'cite': return <p className="cite"><Linkify text={b.display ?? b.t} /></p>
    case 'video': return <Video id={b.id} />
    case 'img': return <figure className="poster"><img src={b.src} alt={b.alt} /></figure>
    default: return null
  }
}

function collectVideos(items) {
  return items.flatMap((item) => [
    ...(item.video ? [item.video] : []),
    ...(item.c ? collectVideos(item.c) : []),
  ])
}

function Outline({ items, className = '', showVideos = true }) {
  const isCriticismSections = className.includes('criticism-sections')
  const isApplicationDetails = className === 'application-details'

  return (
    <ul className={`outline ${className}`}>
      {items.map((it, i) => {
        const detail = isApplicationDetails ? it.t?.match(/^(Description|Explanation):\s*([\s\S]*)$/) : null
        const applicationPieces = isCriticismSections && it.c
          ? it.c.filter((child) => child.m?.startsWith('Application Piece:'))
          : []
        const applicationVideos = collectVideos(applicationPieces)
        const content = isCriticismSections && it.c ? (
          <>
            <div className="criticism-columns">
              <div className="criticism-main">
                <Outline
                  items={it.c.filter((child) => !child.m?.startsWith('Application Piece:'))}
                  showVideos={showVideos}
                />
              </div>
              {applicationPieces.map((application, index) => (
                <div className="criticism-application" key={index}>
                  <Outline
                    items={[{ ...application, m: '', t: application.m }]}
                    className="application-piece"
                    showVideos={false}
                  />
                </div>
              ))}
            </div>
            {applicationVideos.length > 0 && (
              <div className="criticism-videos">
                {applicationVideos.map((id, index) => <Video id={id} key={`${id}-${index}`} />)}
              </div>
            )}
          </>
        ) : it.c ? (
          <Outline
            items={it.c}
            className={className === 'application-piece' ? 'application-details' : ''}
            showVideos={showVideos}
          />
        ) : null

        return (
          <li key={i} className={isCriticismSections ? `criticism-section criticism-section-${i + 1}` : ''}>
            {detail ? (
              <div className="application-detail">
                <h4>{detail[1]}</h4>
                <p><Linkify text={detail[2]} /></p>
              </div>
            ) : (
              <div className="row">
                {it.m && it.m !== '-' && <span className="marker">{it.m}</span>}
                {it.t && <span><Linkify text={it.t} /></span>}
              </div>
            )}
            {showVideos && it.video && <Video id={it.video} />}
            {content}
          </li>
        )
      })}
    </ul>
  )
}

const ICONS = {
  overview: (
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></svg>
  ),
  strengths: (
    <svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
  ),
  philosopher: (
    <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
  ),
  criticisms: (
    <svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.5" /></svg>
  ),
}

const idFromHash = () => {
  const h = window.location.hash.replace('#', '')
  return sections.some((s) => s.id === h) ? h : sections[0].id
}

export default function App() {
  const [active, setActive] = useState(idFromHash)

  useEffect(() => {
    const onHash = () => setActive(idFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (id) => {
    window.location.hash = id
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const idx = sections.findIndex((s) => s.id === active)
  const s = sections[idx]

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-mark">{ICONS.overview}</span>
          <span>Can Science Give Us Knowledge/Truth?</span>
        </div>
        <nav>
          {sections.map((x) => (
            <button key={x.id} className={active === x.id ? 'on' : ''} onClick={() => go(x.id)}>
              <span className="ico">{ICONS[x.id]}</span>
              <span className="nav-text">
                <strong>{x.author}</strong>
                <small>{x.label}</small>
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <main key={s.id}>
        <div className="glow" aria-hidden="true">
          {s.id !== 'criticisms' && <div className="arc" />}
        </div>
        <section className="panel">
          <div className="eyebrow">
            {String(idx + 1).padStart(2, '0')} · {s.label}
          </div>
          {s.id === 'criticisms' ? (
            <div className="criticism-header">
              <div className="criticism-title">
                <h1>{s.author}</h1>
                <h2>{s.title}</h2>
              </div>
              <aside className="criticism-ad">
                <span className="ad-label">Ad</span>
                <img src={s.ad} alt="Advertisement: Sourish's Automotive Detailing Service" />
              </aside>
            </div>
          ) : (
            <>
              <h1>{s.author}</h1>
              <h2>{s.title}</h2>
            </>
          )}

          <div className={s.ad && s.id !== 'criticisms' ? `layout has-ad ${s.id}-layout` : 'layout'}>
          <div className={s.id === 'criticisms' ? 'card criticism-card' : 'card'}>
            {s.blocks && s.blocks.map((b, i) => <Block key={i} b={b} />)}
            {s.outline && (
              <Outline
                items={s.outline}
                className={s.id === 'criticisms' ? 'criticism-sections' : ''}
              />
            )}

            <div className="cited">
              <h3>Works Cited</h3>
              <ul>
                {s.cited.map((c, i) => (
                  <li key={i}><Linkify text={typeof c === 'string' ? c : c.t} /></li>
                ))}
              </ul>
            </div>
          </div>
          {s.ad && s.id !== 'criticisms' && (
            <aside className={`ad ${s.id}-ad`}>
              <span className="ad-label">Ad</span>
              <img src={s.ad} alt={`Advertisement for ${s.author}'s section`} />
              {s.sidePhoto && (
                <div className="side-photo">
                  <span className="ad-label">{s.sidePhoto.label}</span>
                  <img src={s.sidePhoto.src} alt={s.sidePhoto.alt} />
                </div>
              )}
            </aside>
          )}
          </div>

          <div className="pager">
            {idx > 0 ? (
              <button onClick={() => go(sections[idx - 1].id)}>← {sections[idx - 1].author}</button>
            ) : <span />}
            {idx < sections.length - 1 && (
              <button className="primary" onClick={() => go(sections[idx + 1].id)}>{sections[idx + 1].author} →</button>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
