'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function HeroOrbVisual() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let W = mount.clientWidth || 600
    let H = mount.clientHeight || 600

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;'
    mount.appendChild(renderer.domElement)

    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100)
    camera.position.z = 7.5

    const scene = new THREE.Scene()
    const group = new THREE.Group()
    scene.add(group)

    // Outer icosahedron wireframe
    const outerGeo = new THREE.IcosahedronGeometry(2.1, 1)
    const outerEdges = new THREE.EdgesGeometry(outerGeo)
    const outerMat = new THREE.LineBasicMaterial({
      color: 0xfff3e0,
      transparent: true,
      opacity: 0.35,
    })
    const outerWire = new THREE.LineSegments(outerEdges, outerMat)
    group.add(outerWire)

    // Inner octahedron wireframe
    const innerGeo = new THREE.OctahedronGeometry(1.25, 1)
    const innerEdges = new THREE.EdgesGeometry(innerGeo)
    const innerMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
    })
    const innerWire = new THREE.LineSegments(innerEdges, innerMat)
    group.add(innerWire)

    // Orbiting rings
    const ringGeo1 = new THREE.TorusGeometry(2.75, 0.012, 16, 120)
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xffe4c4,
      transparent: true,
      opacity: 0.38,
    })
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1)
    ring1.rotation.x = Math.PI * 0.36
    ring1.rotation.y = Math.PI * 0.15
    group.add(ring1)

    const ringGeo2 = new THREE.TorusGeometry(3.15, 0.009, 16, 120)
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
    })
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2)
    ring2.rotation.x = -Math.PI * 0.28
    ring2.rotation.y = -Math.PI * 0.22
    group.add(ring2)

    // Glowing vertex nodes around the icosahedron
    const nodeCount = 60
    const nodePos = new Float32Array(nodeCount * 3)
    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 2.15 + (i % 3) * 0.28
      nodePos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      nodePos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      nodePos[i * 3 + 2] = r * Math.cos(phi)
    }
    const nodeGeo = new THREE.BufferGeometry()
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3))
    const nodeMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.075,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const nodes = new THREE.Points(nodeGeo, nodeMat)
    group.add(nodes)

    const mouse = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }

    function onMove(e) {
      const rect = mount.getBoundingClientRect()
      mouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      mouse.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    }
    window.addEventListener('mousemove', onMove, { passive: true })

    function onResize() {
      if (!mount) return
      W = mount.clientWidth || 600
      H = mount.clientHeight || 600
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

      target.x += (mouse.x * 0.35 - target.x) * 0.04
      target.y += (mouse.y * 0.25 - target.y) * 0.04

      group.rotation.y = t * 0.14 + target.x
      group.rotation.x = Math.sin(t * 0.2) * 0.12 - target.y
      innerWire.rotation.y = -t * 0.25
      innerWire.rotation.z = t * 0.12
      ring1.rotation.z = t * 0.18
      ring2.rotation.z = -t * 0.13

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('resize', onResize)
      outerGeo.dispose()
      outerEdges.dispose()
      outerMat.dispose()
      innerGeo.dispose()
      innerEdges.dispose()
      innerMat.dispose()
      ringGeo1.dispose()
      ringMat1.dispose()
      ringGeo2.dispose()
      ringMat2.dispose()
      nodeGeo.dispose()
      nodeMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden />
}
