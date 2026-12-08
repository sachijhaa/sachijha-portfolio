'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap } from '@/lib/gsap'
import { FaGithub, FaLinkedinIn, FaMedium, FaInstagram, FaYoutube, FaVolumeMute, FaVolumeUp } from 'react-icons/fa'
import profile from '@/data/profile.json'
import styles from '@/styles/sections/AboutSection.module.css'

const BIO      = profile.bio
const WHO_ITEMS = profile.skills
const EDUCATION  = profile.education ?? []

const ICON_MAP = { GitHub: FaGithub, LinkedIn: FaLinkedinIn, Medium: FaMedium, Instagram: FaInstagram, YouTube: FaYoutube }

const SOCIALS = profile.socials.map(s => ({ Icon: ICON_MAP[s.label], href: s.href, label: s.label }))

export default function AboutSection() {
  const sectionRef  = useRef(null)
  const photoRef    = useRef(null)
  const contentRef  = useRef(null)
  const socialsRef  = useRef(null)
  const intervalRef = useRef(null)
  const voiceMutedRef = useRef(false)
  const boundarySeenRef = useRef(false)

  const [typed, setTyped] = useState(0)
  const [done,  setDone]  = useState(false)
  const [voiceMuted, setVoiceMuted] = useState(false)

  function stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  function startSpeechReveal() {
    clearInterval(intervalRef.current)
    stopSpeech()
    boundarySeenRef.current = false
    setTyped(0)
    setDone(false)

    const canSpeak =
      !voiceMutedRef.current &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window

    if (canSpeak) {
      const utter = new SpeechSynthesisUtterance(BIO)
      utter.rate = 1.0
      utter.pitch = 1.05
      const voices = window.speechSynthesis.getVoices()
      const preferred =
        voices.find(v => /en[-_](IN|GB|US)/i.test(v.lang) && /female|samantha|zira|neerja|aria|google/i.test(v.name)) ||
        voices.find(v => /^en/i.test(v.lang))
      if (preferred) utter.voice = preferred

      utter.onboundary = (e) => {
        boundarySeenRef.current = true
        clearInterval(intervalRef.current)
        const nextIdx = Math.min(BIO.length, (e.charIndex ?? 0) + (e.charLength ?? 1))
        setTyped(prev => (nextIdx > prev ? nextIdx : prev))
      }

      utter.onend = () => {
        clearInterval(intervalRef.current)
        setTyped(BIO.length)
        setDone(true)
      }

      utter.onerror = () => {
        // Let fallback timer finish revealing text if speech fails
      }

      window.speechSynthesis.speak(utter)
    }

    // Smooth fallback timer (yields immediately once speech onboundary fires)
    let i = 0
    intervalRef.current = setInterval(() => {
      if (boundarySeenRef.current) return
      i = Math.min(i + (canSpeak ? 1 : 6), BIO.length)
      setTyped(i)
      if (i >= BIO.length) {
        clearInterval(intervalRef.current)
        setDone(true)
      }
    }, canSpeak ? 55 : 16)
  }

  function toggleVoice() {
    const next = !voiceMutedRef.current
    voiceMutedRef.current = next
    setVoiceMuted(next)
    if (next) {
      stopSpeech()
      clearInterval(intervalRef.current)
      setTyped(BIO.length)
      setDone(true)
    } else {
      startSpeechReveal()
    }
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const scroller = document.querySelector('main')
    if (!scroller) return

    let isActive = false

    function resetAnim() {
      clearInterval(intervalRef.current)
      stopSpeech()
      gsap.killTweensOf(photoRef.current)
      gsap.killTweensOf(contentRef.current)
      const socialIcons = socialsRef.current?.querySelectorAll('a') ?? []
      gsap.killTweensOf(socialIcons)
      gsap.set(photoRef.current,   { opacity: 0, x: -50 })
      gsap.set(contentRef.current, { opacity: 0, y:  40 })
      gsap.set(socialIcons, { opacity: 0, y: 20 })
      setTyped(0)
      setDone(false)
    }

    function playAnim() {
      resetAnim()
      gsap.to(photoRef.current,   { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' })
      gsap.to(contentRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.15 })
      const socialIcons = socialsRef.current?.querySelectorAll('a') ?? []
      gsap.to(socialIcons, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.1, delay: 0.5 })
      startSpeechReveal()
    }

    resetAnim()

    function onScroll() {
      const inRange = Math.abs(scroller.scrollTop - section.offsetTop) < window.innerHeight * 0.5
      if (inRange && !isActive)  { isActive = true;  playAnim() }
      if (!inRange && isActive)  { isActive = false; resetAnim() }
    }

    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearInterval(intervalRef.current)
      stopSpeech()
      scroller.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <section ref={sectionRef} className={styles.section}>

      {/* ── Left: photo + signature + socials ───────── */}
      <div ref={photoRef} className={styles.photoCol}>
        <div className={styles.photoWrap}>
          <div className={styles.photoFrame} data-about-photo>
            <Image
              src="/assets/sachi-about.jpg"
              alt={profile.name.full}
              fill
              quality={100}
              sizes="(min-width: 768px) 30vw, 100vw"
              className={styles.photoImg}
            />
          </div>
          <p className={styles.signature}>{profile.name.first}</p>
        </div>

        {/* Social icons */}
        <div ref={socialsRef} className={styles.socials}>
          {SOCIALS.map(({ Icon, href, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={styles.socialLink}
            >
              <Icon />
            </a>
          ))}
        </div>
      </div>

      {/* ── Right: content ───────────────────────────── */}
      <div ref={contentRef} className={styles.content}>

        {/* Who I Am - label + voice toggle + infinite marquee */}
        <div className={styles.whoRow}>
          <p className={styles.whoLabel}>Who I Am</p>
          <button
            type="button"
            className={styles.voiceBtn}
            onClick={toggleVoice}
            aria-label={voiceMuted ? 'Unmute bio voiceover' : 'Mute bio voiceover'}
            title={voiceMuted ? 'Read aloud' : 'Mute voiceover'}
          >
            {voiceMuted ? <FaVolumeMute size={13} /> : <FaVolumeUp size={13} />}
            <span>{voiceMuted ? 'Muted' : 'Listening'}</span>
          </button>
        </div>
        <div className={styles.marqueeWrap}>
          <div className={styles.marqueeTrack}>
            {[...WHO_ITEMS, ...WHO_ITEMS].map((item, i) => (
              <span key={i} className={styles.marqueeItem}>
                {item}
                <span className={styles.marqueeDot}>·</span>
              </span>
            ))}
          </div>
        </div>

        {/* Bio text - typewriter: all chars always in DOM, only color changes */}
        <div className={styles.bioWrap}>
          <p className={styles.bio}>
            {BIO.split('').map((char, i) => (
              <span
                key={i}
                className={
                  i < typed
                    ? (i === typed - 1 && !done ? styles.lastTyped : styles.typed)
                    : styles.untyped
                }
              >
                {char}
              </span>
            ))}
          </p>
        </div>

        {/* Education */}
        {EDUCATION.length > 0 && (
          <div className={styles.eduWrap}>
            {EDUCATION.map(edu => (
              <div key={edu.id} className={styles.eduRow}>
                <span className={styles.eduSchool}>{edu.school}</span>
                <span className={styles.eduDegree}>
                  {edu.degree}{edu.meta ? ` · ${edu.meta}` : ''} ({edu.period}–{edu.periodEnd})
                </span>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  )
}
