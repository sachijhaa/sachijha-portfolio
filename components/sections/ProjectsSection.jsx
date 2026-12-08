'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import profile from '@/data/profile.json'
import styles from '@/styles/sections/ProjectsSection.module.css'

const PROJECTS = profile.projects

export default function ProjectsSection() {
  const sectionRef  = useRef(null)
  const trackRef    = useRef(null)
  const contentRefs = useRef([])
  const bgRefs      = useRef([])
  const counterRef  = useRef(null)
  const progressRef = useRef(null)
  const [slideIdx, setSlideIdx] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    const track   = trackRef.current
    if (!section || !track) return

    const scroller = document.querySelector('main')
    if (!scroller) return
    const n = PROJECTS.length
    contentRefs.current = contentRefs.current.slice(0, n)
    bgRefs.current      = bgRefs.current.slice(0, n)

    // Slides 2+ hidden initially
    contentRefs.current.forEach((el, i) => {
      if (el && i > 0) gsap.set(el, { opacity: 0, y: 30 })
    })

    const tl = gsap.timeline({ paused: true })

    // Horizontal slide - xPercent is viewport-independent
    tl.to(track, {
      xPercent: -((n - 1) / n * 100),
      ease: 'none',
      duration: n - 1,
    }, 0)

    for (let i = 0; i < n - 1; i++) {
      const curr   = contentRefs.current[i]
      const next   = contentRefs.current[i + 1]
      const nextBg = bgRefs.current[i + 1]

      if (curr) {
        tl.to(curr, {
          opacity: 0, y: -40, filter: 'blur(6px)',
          duration: 0.2, ease: 'power2.in',
        }, i + 0.30)
      }

      if (nextBg) {
        tl.fromTo(nextBg,
          { scale: 1.04 },
          { scale: 1.0, duration: 1.0, ease: 'power2.out' },
          i
        )
      }

      if (next) {
        tl.set(next, { opacity: 1, y: 0 }, i + 0.44)

        const meta  = next.querySelector(`.${styles.meta}`)
        const title = next.querySelector(`.${styles.title}`)
        const sub   = next.querySelector(`.${styles.subtitle}`)
        const desc  = next.querySelector(`.${styles.desc}`)
        const tags  = next.querySelectorAll(`.${styles.tag}`)
        const btn   = next.querySelector(`.${styles.liveBtn}`)

        if (meta)  tl.fromTo(meta,  { x: -10, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }, i + 0.45)
        if (title) tl.fromTo(title, { opacity: 0, y: 20 },  { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out'   }, i + 0.48)
        if (sub)   tl.fromTo(sub,   { y: 12, opacity: 0 },  { y: 0, opacity: 1, duration: 0.30, ease: 'power2.out' }, i + 0.54)
        if (desc)  tl.fromTo(desc,  { y: 10, opacity: 0 },  { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }, i + 0.58)
        if (tags.length) {
          tl.fromTo(tags,  { y: 6, opacity: 0 },  { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out', stagger: 0.03 }, i + 0.65)
        }
        if (btn)   tl.fromTo(btn,   { y: 8, opacity: 0 },  { y: 0, opacity: 1, duration: 0.30, ease: 'power2.out' }, i + 0.72)
      }
    }

    const st = ScrollTrigger.create({
      trigger:  section,
      scroller,
      start:    'top top',
      end:      () => `+=${(n - 1) * window.innerHeight}`,
      onUpdate: (self) => {
        tl.progress(self.progress)

        const activeIdx = Math.round(self.progress * (n - 1))
        setSlideIdx(prev => prev !== activeIdx ? activeIdx : prev)

        if (progressRef.current) {
          gsap.set(progressRef.current, {
            scaleX: self.progress, transformOrigin: 'left center', overwrite: true,
          })
        }

        if (counterRef.current) counterRef.current.textContent = `0${activeIdx + 1}`
      },
    })

    return () => st.kill()
  }, [])

  return (
    <div style={{ height: `${PROJECTS.length * 100}vh` }}>
      <section ref={sectionRef} className={styles.section}>

        {/* Top bar */}
        <div className={styles.topBar}>
          <span className={styles.sectionLabel}>Featured Work</span>
          <div className={styles.counter}>
            <span ref={counterRef} className={styles.cCur}>01</span>
            <span className={styles.cSep}> / </span>
            <span className={styles.cTot}>0{PROJECTS.length}</span>
          </div>
        </div>

        {/* Horizontal track */}
        <div
          ref={trackRef}
          className={styles.track}
          style={{ width: `${PROJECTS.length * 100}vw` }}
        >
          {PROJECTS.map((proj, i) => (
            <div key={proj.id} className={styles.slide}>

              <div
                ref={el => { bgRefs.current[i] = el }}
                className={styles.slideBg}
              >
                <Image
                  src={proj.image}
                  alt={proj.title}
                  fill
                  quality={100}
                  sizes="100vw"
                  className={styles.slideImg}
                  priority={i === 0}
                />
                <div className={styles.slideOverlayLeft}   aria-hidden />
                <div className={styles.slideOverlayBottom} aria-hidden />
                <div className={styles.slideVignette}      aria-hidden />
              </div>

              <span className={styles.slideNum} aria-hidden>0{i + 1}</span>

              <div
                ref={el => { contentRefs.current[i] = el }}
                className={styles.slideContent}
              >
                <div className={styles.slideLeft}>
                  <div className={styles.meta}>
                    <span className={styles.typeTag}>{proj.type}</span>
                  </div>
                  <h2 className={styles.title}>{proj.title}</h2>
                  <p  className={styles.subtitle}>{proj.subtitle}</p>
                  <a
                    href={proj.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.liveBtn}
                  >
                    <span>Live Demo</span>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                      <path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </a>
                </div>

                <div className={styles.slideRight}>
                  {/* Upper tech showcase visual in right column */}
                  <div className={styles.visualShowcase} aria-hidden>
                    {proj.id === 1 ? (
                      <div className={styles.techCard}>
                        <div className={styles.techCardHeader}>
                          <div className={styles.techDots}>
                            <span className={styles.techDot} />
                            <span className={styles.techDot} />
                            <span className={styles.techDot} />
                          </div>
                          <span className={styles.techTitle}>INVENTORY TELEMETRY · SOCKET.IO LIVE</span>
                          <span className={styles.techStatus}>SYNCED</span>
                        </div>
                        <div className={styles.techBody}>
                          <div className={styles.techChartWrap}>
                            <div className={styles.techKpis}>
                              <div>
                                <span className={styles.kpiLabel}>DEMAND FORECAST</span>
                                <span className={styles.kpiVal}>+18.4%</span>
                              </div>
                              <div>
                                <span className={styles.kpiLabel}>STOCK ACCURACY</span>
                                <span className={styles.kpiVal}>99.4%</span>
                              </div>
                              <div>
                                <span className={styles.kpiLabel}>ACTIVE NODES</span>
                                <span className={styles.kpiVal}>RBAC · 24/7</span>
                              </div>
                            </div>
                            <svg viewBox="0 0 360 72" className={styles.techSvg} fill="none">
                              <defs>
                                <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#f7931e" stopOpacity="0.4" />
                                  <stop offset="100%" stopColor="#f7931e" stopOpacity="0" />
                                </linearGradient>
                              </defs>
                              <path
                                d="M0 58 C45 52, 70 32, 115 38 C160 44, 195 16, 240 22 C285 28, 320 10, 360 14 L360 72 L0 72 Z"
                                fill="url(#invGrad)"
                              />
                              <path
                                d="M0 58 C45 52, 70 32, 115 38 C160 44, 195 16, 240 22 C285 28, 320 10, 360 14"
                                stroke="#f7931e"
                                strokeWidth="2"
                              />
                            </svg>
                          </div>
                          <div className={styles.techRows}>
                            <div className={styles.techRow}>
                              <span>Warehouse Hub A</span>
                              <span className={styles.badgeOk}>OPTIMAL</span>
                            </div>
                            <div className={styles.techRow}>
                              <span>SKU-402 · Low Stock</span>
                              <span className={styles.badgeWarn}>AUTO-ALERT</span>
                            </div>
                            <div className={styles.techRow}>
                              <span>ML Forecast Pipeline</span>
                              <span className={styles.badgeOk}>ACTIVE</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className={styles.techCard}>
                        <div className={styles.techCardHeader}>
                          <div className={styles.techDots}>
                            <span className={styles.techDot} />
                            <span className={styles.techDot} />
                            <span className={styles.techDot} />
                          </div>
                          <span className={styles.techTitle}>CODESENSE · PR #142 AUTO-REVIEW</span>
                          <span className={styles.techStatus}>RAG 50K+ LOC</span>
                        </div>
                        <div className={styles.techBody}>
                          <div className={styles.codePane}>
                            <div className={styles.codeLine}>
                              <span className={styles.codeNum}>42</span>
                              <span className={styles.codeAdd}>+ const chunks = await chroma.query(diffEmbedding)</span>
                            </div>
                            <div className={styles.codeLine}>
                              <span className={styles.codeNum}>43</span>
                              <span className={styles.codeText}>  return llm.reviewInline(chunks, riskScore)</span>
                            </div>
                            <div className={styles.aiComment}>
                              <span className={styles.aiBadge}>AI REVIEW</span>
                              <span>Grounded in `src/rag/retriever.py` · Low complexity risk</span>
                            </div>
                          </div>
                          <div className={styles.techRows}>
                            <div className={styles.techRow}>
                              <span>GitHub Webhook</span>
                              <span className={styles.badgeOk}>200 OK</span>
                            </div>
                            <div className={styles.techRow}>
                              <span>RF Bug-Risk Classifier</span>
                              <span className={styles.badgeWarn}>SCORED</span>
                            </div>
                            <div className={styles.techRow}>
                              <span>Docker · GH Actions</span>
                              <span className={styles.badgeOk}>CI PASS</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className={styles.desc}>{proj.desc}</p>
                  <div className={styles.stack}>
                    {proj.tech.map(t => (
                      <span key={t} className={styles.tag}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className={styles.bottomUI}>
          <div className={styles.progressTrack}>
            <div ref={progressRef} className={styles.progressBar} />
          </div>
        </div>

      </section>
    </div>
  )
}
