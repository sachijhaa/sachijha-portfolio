'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function TechNetworkVisual() {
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

    const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 100)
    camera.position.set(0, 0.4, 7.2)

    const scene = new THREE.Scene()
    const networkGroup = new THREE.Group()
    scene.add(networkGroup)

    // 1. Neural Network Nodes + Dynamic Connections
    const NODE_COUNT = 48
    const nodes = []
    const nodePositions = new Float32Array(NODE_COUNT * 3)

    for (let i = 0; i < NODE_COUNT; i++) {
      const x = (Math.random() - 0.5) * 6.5
      const y = (Math.random() - 0.5) * 4.5
      const z = (Math.random() - 0.5) * 3.5
      nodes.push({
        x, y, z,
        vx: (Math.random() - 0.5) * 0.006,
        vy: (Math.random() - 0.5) * 0.006,
        vz: (Math.random() - 0.5) * 0.004,
      })
      nodePositions[i * 3] = x
      nodePositions[i * 3 + 1] = y
      nodePositions[i * 3 + 2] = z
    }

    const nodeGeo = new THREE.BufferGeometry()
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3))
    const nodeMat = new THREE.PointsMaterial({
      color: 0xf7931e,
      size: 0.11,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const nodePoints = new THREE.Points(nodeGeo, nodeMat)
    networkGroup.add(nodePoints)

    // Pre-allocate line buffer for edges between nearby nodes
    const MAX_LINES = NODE_COUNT * NODE_COUNT
    const linePositions = new Float32Array(MAX_LINES * 6)
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
    lineGeo.setDrawRange(0, 0)
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xf7931e,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const linesMesh = new THREE.LineSegments(lineGeo, lineMat)
    networkGroup.add(linesMesh)

    // 2. Subtle Perspective Cyber Grid Floor
    const gridHelper = new THREE.GridHelper(16, 24, 0xf7931e, 0x3a2410)
    gridHelper.position.y = -2.6
    gridHelper.material.transparent = true
    gridHelper.material.opacity = 0.22
    scene.add(gridHelper)

    // 3. Tech Radar / Orbit Rings
    const ringGeo = new THREE.RingGeometry(2.35, 2.38, 96)
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffb866,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.18,
    })
    const radarRing = new THREE.Mesh(ringGeo, ringMat)
    radarRing.rotation.x = Math.PI * 0.42
    networkGroup.add(radarRing)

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
    const THRESHOLD_SQ = 2.15 * 2.15

    function animate() {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Update node positions with soft bounds
      const posAttr = nodeGeo.attributes.position
      for (let i = 0; i < NODE_COUNT; i++) {
        const n = nodes[i]
        n.x += n.vx
        n.y += n.vy
        n.z += n.vz

        if (n.x > 3.3 || n.x < -3.3) n.vx *= -1
        if (n.y > 2.3 || n.y < -2.3) n.vy *= -1
        if (n.z > 1.8 || n.z < -1.8) n.vz *= -1

        posAttr.array[i * 3] = n.x
        posAttr.array[i * 3 + 1] = n.y
        posAttr.array[i * 3 + 2] = n.z
      }
      posAttr.needsUpdate = true

      // Rebuild edges for close pairs
      let ptr = 0
      const lineAttr = lineGeo.attributes.position
      for (let i = 0; i < NODE_COUNT; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < NODE_COUNT; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dz = a.z - b.z
          const dSq = dx * dx + dy * dy + dz * dz
          if (dSq < THRESHOLD_SQ) {
            lineAttr.array[ptr++] = a.x
            lineAttr.array[ptr++] = a.y
            lineAttr.array[ptr++] = a.z
            lineAttr.array[ptr++] = b.x
            lineAttr.array[ptr++] = b.y
            lineAttr.array[ptr++] = b.z
          }
        }
      }
      lineGeo.setDrawRange(0, ptr / 3)
      lineAttr.needsUpdate = true

      networkGroup.rotation.y = t * 0.08
      radarRing.rotation.z = t * 0.25

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      nodeGeo.dispose()
      nodeMat.dispose()
      lineGeo.dispose()
      lineMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      gridHelper.geometry.dispose()
      gridHelper.material.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden />
}
