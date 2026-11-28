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
    default: return null
  }
}

function Outline({ items }) {
  return (
    <ul className="outline">
      {items.map((it, i) => (
        <li key={i}>
          <div className="row">
            <span className="marker">{it.m}</span>
            <span><Linkify text={it.t} /></span>
          </div>
          {it.video && <Video id={it.video} />}
          {it.c && <Outline items={it.c} />}
        </li>
      ))}
    </ul>
  )
}

export default function App() {
  const [active, setActive] = useState(sections[0].id)

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-35% 0px -60% 0px' },
    )
    sections.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Can Science Give Us Knowledge/Truth?</span>
          <nav>
            {sections.map((s) => (
              <button key={s.id} className={active === s.id ? 'on' : ''} onClick={() => go(s.id)}>
                {s.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>Can Science Give Us Knowledge/Truth?</h1>
          <p>Brandon · Sauras · Hassan · Ayan</p>
        </section>

        {sections.map((s, idx) => (
          <section key={s.id} id={s.id} className="panel">
            <div className="eyebrow">
              {String(idx + 1).padStart(2, '0')} · {s.label} · {s.author}
            </div>
            <h2>{s.title}</h2>

            {s.blocks && s.blocks.map((b, i) => <Block key={i} b={b} />)}
            {s.outline && <Outline items={s.outline} />}

            <div className="cited">
              <h3>Works Cited</h3>
              <ul>
                {s.cited.map((c, i) => (
                  <li key={i}><Linkify text={typeof c === 'string' ? c : c.t} /></li>
                ))}
              </ul>
            </div>

            <div className="pager">
              {idx > 0 ? (
                <button onClick={() => go(sections[idx - 1].id)}>← {sections[idx - 1].label}</button>
              ) : <span />}
              {idx < sections.length - 1 ? (
                <button className="primary" onClick={() => go(sections[idx + 1].id)}>{sections[idx + 1].label} →</button>
              ) : (
                <button onClick={() => go('overview')}>Back to top ↑</button>
              )}
            </div>
          </section>
        ))}
      </main>
    </>
  )
}
