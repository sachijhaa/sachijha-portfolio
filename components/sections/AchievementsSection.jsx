'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import profile from '@/data/profile.json'
import styles from '@/styles/sections/AchievementsSection.module.css'

const ACHIEVEMENTS = profile.achievements ?? []

export default function AchievementsSection() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const cardRefs   = useRef([])

  useEffect(() => {
    const section = sectionRef.current
    const scroller = document.querySelector('main')
    if (!section || !scroller) return

    let isActive = false

    function resetAnim() {
      gsap.killTweensOf(headerRef.current)
      gsap.killTweensOf(cardRefs.current)
      if (headerRef.current) gsap.set(headerRef.current, { opacity: 0, y: 26 })
      cardRefs.current.forEach(el => el && gsap.set(el, { opacity: 0, y: 36 }))
    }

    function playAnim() {
      resetAnim()
      if (headerRef.current) {
        gsap.to(headerRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
      }
      gsap.to(cardRefs.current.filter(Boolean), {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.1,
        delay: 0.12,
        ease: 'power3.out',
      })
    }

    resetAnim()

    function onScroll() {
      const inRange = Math.abs(scroller.scrollTop - section.offsetTop) < window.innerHeight * 0.5
      if (inRange && !isActive) { isActive = true; playAnim() }
      if (!inRange && isActive) { isActive = false; resetAnim() }
    }

    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => scroller.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section ref={sectionRef} className={styles.section}>
      <div ref={headerRef} className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Milestones &amp; Recognition</span>
          <h2 className={styles.heading}>Achievements</h2>
        </div>
        <span className={styles.count}>0{ACHIEVEMENTS.length} Highlights</span>
      </div>

      <div className={styles.grid}>
        {ACHIEVEMENTS.map((item, i) => (
          <article
            key={item.id}
            ref={el => { cardRefs.current[i] = el }}
            className={styles.card}
          >
            <div className={styles.cardTop}>
              <span className={styles.metric}>{item.metric}</span>
              <span className={styles.year}>{item.year}</span>
            </div>
            <div>
              <p className={styles.cardCategory}>{item.category}</p>
              <h3 className={styles.cardTitle}>{item.title}</h3>
            </div>
            <p className={styles.cardDesc}>{item.desc}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
