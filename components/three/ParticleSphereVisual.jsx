'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function makeGlowSprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255, 255, 255, 1)')
  g.addColorStop(0.25, 'rgba(140, 210, 255, 0.8)')
  g.addColorStop(0.6, 'rgba(40, 110, 255, 0.25)')
  g.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

export default function ParticleSphereVisual() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let W = mount.clientWidth || 700
    let H = mount.clientHeight || 700

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;'
    mount.appendChild(renderer.domElement)

    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100)
    camera.position.z = 6.2

    const scene = new THREE.Scene()
    const group = new THREE.Group()
    scene.add(group)

    const COUNT = 5500
    const basePositions = new Float32Array(COUNT * 3)
    const positions = new Float32Array(COUNT * 3)
    const colors = new Float32Array(COUNT * 3)
    const phases = new Float32Array(COUNT)

    const colDeepBlue = new THREE.Color('#0a4dff')
    const colCyan = new THREE.Color('#38bdf8')
    const colViolet = new THREE.Color('#d8b4fe')
    const tmpCol = new THREE.Color()

    const RADIUS = 2.05

    for (let i = 0; i < COUNT; i++) {
      // Fibonacci sphere distribution + slight ribbon clustering
      const phi = Math.acos(1 - (2 * (i + 0.5)) / COUNT)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const rJitter = i % 5 === 0 ? RADIUS + (Math.random() - 0.5) * 0.22 : RADIUS + (Math.random() - 0.5) * 0.06

      const x = rJitter * Math.sin(phi) * Math.cos(theta)
      const y = rJitter * Math.sin(phi) * Math.sin(theta)
      const z = rJitter * Math.cos(phi)

      basePositions[i * 3] = x
      basePositions[i * 3 + 1] = y
      basePositions[i * 3 + 2] = z

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z

      phases[i] = Math.random() * Math.PI * 2

      // Color gradient: mostly electric blue & cyan, with violet-pink highlights on wave crests
      const t = (Math.sin(phi * 3 + theta * 2) + 1) * 0.5
      if (t > 0.78) {
        tmpCol.copy(colCyan).lerp(colViolet, (t - 0.78) / 0.22)
      } else {
        tmpCol.copy(colDeepBlue).lerp(colCyan, t / 0.78)
      }
      colors[i * 3] = tmpCol.r
      colors[i * 3 + 1] = tmpCol.g
      colors[i * 3 + 2] = tmpCol.b
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const sprite = makeGlowSprite()
    const mat = new THREE.PointsMaterial({
      size: 0.075,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })

    const spherePoints = new THREE.Points(geo, mat)
    group.add(spherePoints)

    // Outer halo dust
    const HALO = 280
    const haloPos = new Float32Array(HALO * 3)
    for (let i = 0; i < HALO; i++) {
      const phi = Math.acos(2 * Math.random() - 1)
      const theta = Math.random() * Math.PI * 2
      const r = RADIUS + 0.15 + Math.random() * 0.65
      haloPos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      haloPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      haloPos[i * 3 + 2] = r * Math.cos(phi)
    }
    const haloGeo = new THREE.BufferGeometry()
    haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3))
    const haloMat = new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: 0.06,
      map: sprite,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const haloPoints = new THREE.Points(haloGeo, haloMat)
    group.add(haloPoints)

    function onResize() {
      if (!mount) return
      W = mount.clientWidth || 700
      H = mount.clientHeight || 700
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      renderer.setSize(W, H)
    }
    window.addEventListener('resize', onResize, { passive: true })

    let rafId
    const clock = new THREE.Clock()

    function animate() {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      const posAttr = geo.attributes.position
      for (let i = 0; i < COUNT; i++) {
        const bx = basePositions[i * 3]
        const by = basePositions[i * 3 + 1]
        const bz = basePositions[i * 3 + 2]

        // Organic swirling wave displacement along the sphere surface
        const wave = Math.sin(bx * 1.9 + t * 1.4) * Math.cos(by * 1.9 - t * 1.1) * 0.14
        const scale = 1 + wave
        posAttr.array[i * 3] = bx * scale
        posAttr.array[i * 3 + 1] = by * scale
        posAttr.array[i * 3 + 2] = bz * scale
      }
      posAttr.needsUpdate = true

      group.rotation.y = t * 0.14
      group.rotation.x = Math.sin(t * 0.22) * 0.15
      haloPoints.rotation.y = -t * 0.06

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      geo.dispose()
      mat.dispose()
      haloGeo.dispose()
      haloMat.dispose()
      sprite.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden />
}
