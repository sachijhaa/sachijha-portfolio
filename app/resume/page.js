'use client'

import Link from 'next/link'
import { FiDownload, FiArrowLeft } from 'react-icons/fi'
import profile from '@/data/profile.json'
import styles from '@/styles/ResumePage.module.css'

export default function ResumePage() {
  const github = profile.socials.find(s => s.label === 'GitHub')?.href
  const linkedin = profile.socials.find(s => s.label === 'LinkedIn')?.href

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link href="/" className={styles.backLink}>
          <FiArrowLeft style={{ display: 'inline', marginRight: 6 }} />
          Back to Portfolio
        </Link>
        <button
          type="button"
          className={styles.downloadBtn}
          onClick={() => window.print()}
        >
          <FiDownload size={14} />
          Download / Print PDF
        </button>
      </div>

      <article className={styles.sheet}>
        <header className={styles.header}>
          <h1 className={styles.name}>{profile.name.full}</h1>
          <div className={styles.contact}>
            <span>{profile.phone}</span>
            <span>|</span>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {linkedin && (
              <>
                <span>|</span>
                <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              </>
            )}
            {github && (
              <>
                <span>|</span>
                <a href={github} target="_blank" rel="noopener noreferrer">GitHub</a>
              </>
            )}
          </div>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Technical Skills</h2>
          <p className={styles.skillsText}>{profile.skills.join(' · ')}</p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Experience</h2>
          {profile.experience.map(exp => (
            <div key={exp.id} className={styles.item}>
              <div className={styles.itemTop}>
                <span>{exp.company}</span>
                <span>{exp.period} – {exp.periodEnd}</span>
              </div>
              <div className={styles.itemSub}>
                <span>{exp.role}</span>
                <span>{exp.location}</span>
              </div>
              <ul className={styles.bullets}>
                {exp.bullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Projects</h2>
          {profile.projects.map(proj => (
            <div key={proj.id} className={styles.item}>
              <div className={styles.itemTop}>
                <span>{proj.title}</span>
                <span>{proj.tech.join(', ')}</span>
              </div>
              <p className={styles.skillsText}>{proj.desc}</p>
            </div>
          ))}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Publications</h2>
          {profile.publications.map(pub => (
            <div key={pub.id} className={styles.item}>
              <div className={styles.itemTop}>
                <span>{pub.title}</span>
                <span>{pub.platform} · {pub.year}</span>
              </div>
              <p className={styles.skillsText}>{pub.desc}</p>
            </div>
          ))}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Education</h2>
          {profile.education.map(edu => (
            <div key={edu.id} className={styles.item}>
              <div className={styles.itemTop}>
                <span>{edu.school}</span>
                <span>{edu.period} – {edu.periodEnd}</span>
              </div>
              <div className={styles.itemSub}>
                <span>{edu.degree}{edu.meta ? ` — ${edu.meta}` : ''}</span>
              </div>
            </div>
          ))}
        </section>
      </article>
    </div>
  )
}
