import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

function SceneCapture({ onSceneReady }) {
  const { scene } = useThree()

  useEffect(() => {
    if (scene && onSceneReady) {
      onSceneReady(scene)
    }
  }, [scene, onSceneReady])

  return null
}

export default SceneCapture; 