import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

function ModelViewer({ url, selectedAnimations, playTrigger, onAnimations, onMaterials, onTextures, onModelReady }) {
  const group = useRef()
  const { scene, animations, materials: gltfMaterials, parser } = useGLTF(url || '', true)
  const mixer = useRef()
  const actions = useRef([])

  useEffect(() => {
    if (onAnimations && Array.isArray(animations)) {
      onAnimations(animations.map((a) => a.name || `Animation ${animations.indexOf(a) + 1}`))
    }
  }, [animations, onAnimations])

  useEffect(() => {
    if (onMaterials && gltfMaterials) {
      const mats = Object.entries(gltfMaterials).map(([name, mat]) => ({ name, mat }))
      onMaterials(mats)
    }
  }, [gltfMaterials, onMaterials])

  useEffect(() => {
    if (onTextures && parser) {
      const textures = parser.textures || []
      onTextures(textures)
    }
  }, [parser, onTextures])

  useEffect(() => {
    if (onModelReady && scene && animations) {
      onModelReady(scene, animations)
    }
  }, [scene, animations, onModelReady])

  useEffect(() => {
    if (!url) return
    mixer.current = new THREE.AnimationMixer(scene)
    actions.current = animations.map((clip) => mixer.current.clipAction(clip))
    return () => {
      mixer.current?.stopAllAction()
      mixer.current?.uncacheRoot(scene)
    }
  }, [url, animations, scene])

  useEffect(() => {
    if (!mixer.current || !actions.current.length) return
    mixer.current.stopAllAction()
    selectedAnimations.forEach((idx) => {
      actions.current[idx]?.reset().play()
    })
  }, [playTrigger, selectedAnimations])

  useFrame((state, delta) => {
    mixer.current?.update(delta)
  })

  return <primitive ref={group} object={scene} />
}

export default ModelViewer; 