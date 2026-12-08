'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function AboutCoreVisual() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let W = mount.clientWidth || 360
    let H = mount.clientHeight || 480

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

    // Torus Knot neural sculpture
    const knotGeo = new THREE.TorusKnotGeometry(1.15, 0.34, 140, 24)
    const knotMat = new THREE.MeshBasicMaterial({
      color: 0xf7931e,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    })
    const knot = new THREE.Mesh(knotGeo, knotMat)
    group.add(knot)

    // Outer ambient ring
    const ringGeo = new THREE.TorusGeometry(2.05, 0.014, 16, 100)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffb866,
      transparent: true,
      opacity: 0.45,
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.x = Math.PI * 0.38
    group.add(ring)

    // Floating amber sparks
    const N = 90
    const pos = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 5.2
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6.5
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3.0
    }
    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pMat = new THREE.PointsMaterial({
      color: 0xffa73b,
      size: 0.055,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const points = new THREE.Points(pGeo, pMat)
    scene.add(points)

    function onResize() {
      if (!mount) return
      W = mount.clientWidth || 360
      H = mount.clientHeight || 480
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

      group.rotation.y = t * 0.22
      group.rotation.x = Math.sin(t * 0.35) * 0.25
      ring.rotation.z = -t * 0.18
      points.rotation.y = -t * 0.05

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      knotGeo.dispose()
      knotMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      pGeo.dispose()
      pMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden />
}
