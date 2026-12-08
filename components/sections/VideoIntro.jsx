'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { FaVolumeMute, FaVolumeUp } from 'react-icons/fa'
import { gsap } from '@/lib/gsap'
import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/VideoIntro.module.css'

const CinematicLayer = dynamic(() => import('@/components/three/CinematicLayer'), { ssr: false })

function scrollNext() {
  const main = document.querySelector('main')
  if (main) main.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
}

export default function VideoIntro() {
  const greetRef    = useRef(null)
  const nameRef     = useRef(null)
  const roleRef     = useRef(null)
  const scrollRef   = useRef(null)
  const bgRef       = useRef(null)
  const mainRef     = useRef(null)
  const userMutedRef = useRef(false)

  const [isMobile, setIsMobile] = useState(false)
  const [muted, setMuted]       = useState(true)

  useEffect(() => {
    setIsMobile(window.matchMedia('(max-width: 767px)').matches)
  }, [])

  // Entrance animation
  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.4 })
    tl.fromTo(greetRef.current,  { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' })
      .fromTo(nameRef.current,   { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' }, '-=0.2')
      .fromTo(roleRef.current,   { opacity: 0, y:  20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, '-=0.4')
      .fromTo(scrollRef.current, { opacity: 0 },         { opacity: 1, duration: 0.5 }, '-=0.1')
    return () => tl.kill()
  }, [])

  // Photo fade-in + slow cinematic Ken Burns drift (CSS-driven, no video file needed)
  useEffect(() => {
    const els = [bgRef.current, mainRef.current].filter(Boolean)
    if (!els.length) return
    const t = gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' })
    return () => t.kill()
  }, [])

  // Unmute & restart main video when user clicks "Start", and pause/mute when scrolled away
  useEffect(() => {
    function onLoaderDismissed() {
      const vid = mainRef.current
      if (!vid) return
      userMutedRef.current = false
      vid.muted = false
      vid.volume = 1
      vid.currentTime = 0
      if (bgRef.current) bgRef.current.currentTime = 0
      const p = vid.play()
      if (p && typeof p.then === 'function') {
        p.then(() => setMuted(false)).catch(() => {
          vid.muted = true
          setMuted(true)
        })
      } else {
        setMuted(false)
      }
    }

    const scroller = document.querySelector('main')
    function onScroll() {
      const vid = mainRef.current
      if (!vid || !scroller) return
      const inView = scroller.scrollTop < window.innerHeight * 0.55
      if (!inView) {
        if (!vid.muted) vid.muted = true
      } else if (!userMutedRef.current && vid.muted) {
        vid.muted = false
        vid.play().catch(() => {})
      }
    }

    window.addEventListener('loader-dismissed', onLoaderDismissed)
    scroller?.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('loader-dismissed', onLoaderDismissed)
      scroller?.removeEventListener('scroll', onScroll)
    }
  }, [])

  function toggleMute() {
    const vid = mainRef.current
    if (!vid) return
    const nextMuted = !vid.muted
    userMutedRef.current = nextMuted
    vid.muted = nextMuted
    if (!nextMuted) {
      vid.volume = 1
      vid.play().catch(() => {})
    }
    setMuted(nextMuted)
  }

  function handleEnded() {
    const main = document.querySelector('main')
    if (main && main.scrollTop < window.innerHeight * 0.4) scrollNext()
  }

  return (
    <section className={styles.section}>

            {/* 1 - Blurred ambient background */}
      <video
        ref={bgRef}
        className={styles.bgVideo}
        src="/assets/sachi-intro.mp4"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />

      {/* 2 - Main video */}
      <video
        ref={mainRef}
        className={styles.mainVideo}
        src="/assets/sachi-intro.mp4"
        autoPlay
        muted
        loop
        playsInline
      />

      {/* 3 - Cinematic gradient overlay */}
      <div className={styles.overlay} />

      {/* 4 - Three.js cinematic bokeh layer (desktop only) */}
      {!isMobile && <CinematicLayer />}

      {/* 5 - Landing text */}
      <div className={styles.heroContent}>
        <p ref={greetRef} className={styles.eyebrow}>{content.site.tagline}</p>
        <h1 ref={nameRef} className={styles.name}>
          {profile.name.first}<br />{profile.name.last}
        </h1>
        <p ref={roleRef} className={styles.role}>{profile.roles.detailed}</p>
      </div>

      {/* 6 - Audio toggle control */}
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.ctrlBtn}
          onClick={toggleMute}
          aria-label={muted ? 'Unmute intro video' : 'Mute intro video'}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <FaVolumeMute size={14} /> : <FaVolumeUp size={14} />}
        </button>
      </div>

      {/* 7 - Scroll cue */}
      <button
        ref={scrollRef}
        className={styles.scrollCue}
        onClick={scrollNext}
        aria-label="Scroll to next section"
      >
        <span className={styles.scrollLabel}>Scroll</span>
        <span className={styles.scrollLine} />
      </button>

    </section>
  )
}
