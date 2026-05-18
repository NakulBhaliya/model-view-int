import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Stage, OrbitControls, Environment, TransformControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import ModelViewer from './ModelViewer'
import SceneCapture from './SceneCapture'
import AnimationsPanel from './AnimationsPanel'
import MaterialsPanel from './MaterialsPanel'
import TextureEditorModal from './TextureEditorModal'
import Sidebar from './Sidebar'
import { getTextureSrc } from './utils'
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';

export default function Hello({ modelUrl }) {
  const [animationNames, setAnimationNames] = useState([])
  const [selected, setSelected] = useState([])
  const [selectAll, setSelectAll] = useState(false)
  const [playTrigger, setPlayTrigger] = useState(0)
  const [materials, setMaterials] = useState([])
  const [textures, setTextures] = useState([])
  const [tab, setTab] = useState(null)
  const [popupTexture, setPopupTexture] = useState(null)
  const [editedImage, setEditedImage] = useState(null)
  const [popupProp, setPopupProp] = useState(null)
  const [resizeModalOpen, setResizeModalOpen] = useState(false)
  const [resizeWidth, setResizeWidth] = useState(0)
  const [resizeHeight, setResizeHeight] = useState(0)
  const sceneRef = useRef()
  const [isDownloading, setIsDownloading] = useState(false)
  const [modelObject, setModelObject] = useState(null)
  const [modelStats, setModelStats] = useState(null)
  const [modelAnimations, setModelAnimations] = useState([])
  const canvasRef = useRef();
  const [screenshotFn, setScreenshotFn] = useState(null);
  const [transparentBg, setTransparentBg] = useState(false);
  const [hdriPreset, setHdriPreset] = useState('sunset');
  const [hdriBlur, setHdriBlur] = useState(0.6);
  const [hdriEnabled, setHdriEnabled] = useState(true);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [ambientIntensity, setAmbientIntensity] = useState(0.6);
  const [morphTargets, setMorphTargets] = useState([]);

  // Camera management state
  const [cameras, setCameras] = useState([]); // { id, position, rotation }
  const [selectedCameraId, setSelectedCameraId] = useState(null);
  const [cameraPreviews, setCameraPreviews] = useState({}); // { id: dataURL }

  // Add camera handler
  const handleAddCamera = () => {
    if (cameras.length >= 5) return;
    const id = Date.now();
    setCameras([
      ...cameras,
      {
        id,
        position: [0, 0, 5], // Always spawn in front of model at [0,0,0]
        rotation: [0, 0, 0],
      },
    ]);
    setSelectedCameraId(id);
  };

  // Select camera handler
  const handleSelectCamera = (id) => setSelectedCameraId(id);

  // Camera transform update handler
  const handleCameraTransform = (id, position, rotation) => {
    setCameras(cameras => cameras.map(cam => cam.id === id ? { ...cam, position, rotation } : cam));
  };

  // CameraGizmo: now creates a PerspectiveCamera and CameraHelper for each camera
  function CameraGizmo({ cam, onTransform, selected }) {
    const cameraRef = useRef();
    const helperRef = useRef();
    // Sync camera position/rotation with state
    useEffect(() => {
      if (cameraRef.current) {
        cameraRef.current.position.set(...cam.position);
        cameraRef.current.rotation.set(...cam.rotation);
        cameraRef.current.updateProjectionMatrix();
      }
      if (helperRef.current && cameraRef.current) {
        helperRef.current.update();
      }
    }, [cam.position, cam.rotation]);
    return (
      <>
        <perspectiveCamera ref={cameraRef} args={[45, 1.5, 0.1, 100]} />
        {cameraRef.current && (
          <primitive object={new THREE.CameraHelper(cameraRef.current)} ref={helperRef} />
        )}
        {selected && cameraRef.current && (
          <TransformControls
            object={cameraRef.current}
            mode="translate"
            onObjectChange={() => {
              if (cameraRef.current) {
                onTransform(
                  cam.id,
                  [cameraRef.current.position.x, cameraRef.current.position.y, cameraRef.current.position.z],
                  [cameraRef.current.rotation.x, cameraRef.current.rotation.y, cameraRef.current.rotation.z]
                );
              }
            }}
          />
        )}
      </>
    );
  }

  // CameraPreview: only used inside <Canvas>
  function CameraPreview({ cam, scene, setCameraPreviews }) {
    const { gl } = useThree();
    const cameraRef = useRef();
    useFrame(() => {
      if (!scene || !gl) return;
      const width = 96, height = 64;
      const camera = cameraRef.current;
      if (!camera) return;
      camera.position.set(...cam.position);
      camera.rotation.set(...cam.rotation);
      const renderTarget = new THREE.WebGLRenderTarget(width, height);
      gl.setRenderTarget(renderTarget);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      const dataURL = gl.domElement.toDataURL();
      setCameraPreviews(prev => ({ ...prev, [cam.id]: dataURL }));
      renderTarget.dispose();
    });
    return (
      <perspectiveCamera ref={cameraRef} args={[45, 1.5, 0.1, 100]} />
    );
  }

  // Remove camera handler (optional, for future)
  const handleRemoveCamera = (id) => {
    setCameras(cameras.filter(cam => cam.id !== id));
    if (selectedCameraId === id) setSelectedCameraId(null);
  };

  useEffect(() => {
    setAnimationNames([])
    setSelected([])
    setSelectAll(false)
    setMaterials([])
    setTextures([])
    setMorphTargets([])
    setModelAnimations([])
  }, [modelUrl])

  useEffect(() => {
    if (selectAll) {
      setSelected(animationNames.map((_, i) => i))
    } else {
      setSelected([])
    }
  }, [selectAll, animationNames])

  const handleCheckbox = (idx) => {
    setSelected((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx)
      return [...prev, idx]
    })
  }

  const handleSelectAll = () => {
    setSelectAll((prev) => !prev)
  }

  const handlePlay = () => {
    setPlayTrigger((t) => t + 1)
  }

  const handleImageClick = (texture, prop) => {
    setPopupTexture(texture)
    setPopupProp(prop)
    setEditedImage(null)
  }

  const handleEdit = async (action) => {
    const imgSrc = editedImage || getTextureSrc(popupTexture)
    if (!imgSrc) return
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.src = imgSrc
    await new Promise((resolve) => { img.onload = resolve })
    if (action === 'resize') {
      setResizeWidth(img.width)
      setResizeHeight(img.height)
      setResizeModalOpen(true)
    }
  }

  const handleResizeOk = async () => {
    const imgSrc = editedImage || getTextureSrc(popupTexture)
    if (!imgSrc) return
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.src = imgSrc
    await new Promise((resolve) => { img.onload = resolve })
    let canvas = document.createElement('canvas')
    let ctx = canvas.getContext('2d')
    canvas.width = resizeWidth
    canvas.height = resizeHeight
    ctx.drawImage(img, 0, 0, resizeWidth, resizeHeight)
    setEditedImage(canvas.toDataURL())
    setResizeModalOpen(false)
  }

  const handleResizeCancel = () => {
    setResizeModalOpen(false)
  }

  const handleOk = () => {
    if (popupTexture && popupProp) {
      if (editedImage) {
        const img = new window.Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          popupTexture.image = img
          popupTexture.needsUpdate = true
          if (popupTexture.userData && popupTexture.userData.material) {
            popupTexture.userData.material.needsUpdate = true
          }
          // Force a re-render of the scene/model if possible
          if (sceneRef.current) {
            sceneRef.current.traverse(child => {
              if (child.material && child.material.needsUpdate) {
                child.material.needsUpdate = true;
              }
            });
          }
          // Optionally, trigger a state update if needed
          setModelObject(obj => obj ? obj : {});
        }
        img.src = editedImage
      }
    }
    setPopupTexture(null)
    setPopupProp(null)
    setEditedImage(null)
  }

  const handleCancel = () => {
    setPopupTexture(null)
    setPopupProp(null)
    setEditedImage(null)
  }

  const handleSceneReady = (scene) => {
    sceneRef.current = scene
  }
const hasRun = useRef(false);
  const handleModelReady = (model, animations) => {
    setModelObject(model)
    
    // Store animations in the model object for later use
    // if (animations && Array.isArray(animations)) {
    //   model.animations = animations;
    //   setModelAnimations(animations);
    //   console.log('Model loaded with animations:', animations.map(a => a.name));
    // }
if (animations && Array.isArray(animations) && !hasRun.current) {
    model.animations = animations;
    setModelAnimations(animations);
    console.log('Model loaded with animations:', animations.map(a => a.name));
    hasRun.current = true;
  }

    // Extract model statistics efficiently (as before)
    let meshCount = 0;
    let totalVertices = 0;
    let totalTriangles = 0;
    let meshNames = [];
    let materialSet = new Set();
    let textureSet = new Set();
    const textureProps = [
      'map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap',
      'bumpMap', 'alphaMap', 'displacementMap', 'envMap', 'lightMap', 'specularMap',
      'clearcoatMap', 'clearcoatNormalMap', 'clearcoatRoughnessMap', 'sheenColorMap',
      'sheenRoughnessMap', 'transmissionMap', 'thicknessMap', 'iridescenceMap',
      'iridescenceThicknessMap'
    ];
    model.traverse((child) => {
      if (child.isMesh) {
        meshCount++;
        meshNames.push(child.name || `Mesh ${meshCount}`);
        const geometry = child.geometry;
        if (geometry) {
          const vertices = geometry.attributes.position ? geometry.attributes.position.count : 0;
          totalVertices += vertices;
          let triangles = 0;
          if (geometry.index) {
            triangles = geometry.index.count / 3;
          } else if (geometry.attributes.position) {
            triangles = geometry.attributes.position.count / 3;
          }
          totalTriangles += triangles;
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(mat => materialSet.add(mat));
          } else {
            materialSet.add(child.material);
          }
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach(mat => {
            if (mat && mat instanceof THREE.Material) {
              textureProps.forEach(key => {
                if (mat[key] && mat[key].isTexture) {
                  textureSet.add(mat[key]);
                }
              });
            }
          });
        }
      }
    });
    setModelStats({
      meshCount,
      meshNames,
      totalVertices,
      totalTriangles,
      modelName: model.name || 'Unnamed Model',
      drawCalls: meshCount,
      materialCount: materialSet.size,
      textureCount: textureSet.size,
    });
    // Extract morph targets
    const morphs = [];
    model.traverse((child) => {
      if (child.isMesh && child.morphTargetInfluences && child.morphTargetDictionary) {
        Object.entries(child.morphTargetDictionary).forEach(([targetName, idx]) => {
          morphs.push({
            meshName: child.name || 'Mesh',
            targetName,
            value: child.morphTargetInfluences[idx],
            mesh: child,
            idx
          });
        });
      }
    });
    setMorphTargets(morphs);
  }

  // Helper to extract animations from the model
  function getModelAnimations(model) {
    // Traverse and collect all AnimationClips from the model's userData or children
    let animations = [];
    
    // Check if model has animations directly
    if (model.animations && Array.isArray(model.animations)) {
      animations = animations.concat(model.animations);
    }
    
    // Check userData for animations
    if (model.userData && model.userData.animations && Array.isArray(model.userData.animations)) {
      animations = animations.concat(model.userData.animations);
    }
    
    // Traverse all children to find animations
    model.traverse(child => {
      if (child.animations && Array.isArray(child.animations)) {
        animations = animations.concat(child.animations);
      }
      if (child.userData && child.userData.animations && Array.isArray(child.userData.animations)) {
        animations = animations.concat(child.userData.animations);
      }
    });
    
    // Remove duplicates by name and ensure animations are valid
    const seen = new Set();
    const filtered = animations.filter(clip => {
      if (!clip || !clip.name || !clip.tracks || clip.tracks.length === 0) return false;
      if (seen.has(clip.name)) return false;
      seen.add(clip.name);
      return true;
    });
    
    console.log('Animations found for export:', filtered.map(a => a.name));
    return filtered;
  }

  const handleDownloadModel = async () => {
    
    if (!modelUrl || !modelObject) return
    setIsDownloading(true)
    try {
      const exporter = new GLTFExporter()
      // Gather animations only at download time
      let animations = getModelAnimations(modelObject);
      
      // If no animations found in model traversal, use stored animations
      if (animations.length === 0 && modelAnimations.length > 0) {
        animations = modelAnimations;
        console.log('Using stored animations:', animations.map(a => a.name));
      }
      
      console.log('Downloading model with animations:', animations.length);
      
      if (animations.length === 0) {
        console.warn('No animations found in model for export');
      }
      
      const simpleOptions = {
        binary: true,
        includeCustomExtensions: false,
        forceIndices: true,
        forcePowerOfTwoTextures: false,
        onlyVisible: true,
        truncateDrawRange: true,
        maxTextureSize: 4096,
        animations: animations,
        includeDefaultAttributes: true,
        includeCustomAttributes: false,
      }
      
      exporter.parse(modelObject, (result) => {
        if (result instanceof ArrayBuffer) {
          const blob = new Blob([result], { type: 'model/gltf-binary' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'modified_model.glb'
          a.click()
          URL.revokeObjectURL(url)
          console.log('Model exported successfully with animations');
          if (animations.length > 0) {
            alert(`Model exported successfully with ${animations.length} animation${animations.length !== 1 ? 's' : ''}!`);
          } else {
          }
        } else {
          const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'model/gltf+json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'modified_model.gltf'
          a.click()
          URL.revokeObjectURL(url)
          console.log('Model exported successfully with animations');
          if (animations.length > 0) {
            alert(`Model exported successfully with ${animations.length} animation${animations.length !== 1 ? 's' : ''}!`);
          } else {
            
          }
        }
        setIsDownloading(false)
      }, (error) => {
        console.error('Export failed with simple options, trying with texture conversion:', error);
        handleDownloadWithTextureConversion(modelObject, exporter, animations)
      }, simpleOptions)
    } catch (error) {
      console.error('Error in handleDownloadModel:', error);
      setIsDownloading(false)
      alert('Error downloading model. Please try again.')
    }
  }

  const handleDownloadWithTextureConversion = async (model, exporter, animations) => {
    try {
      const clonedModel = model.clone()
      const texturePromises = []
      clonedModel.traverse((child) => {
        if (child.material) {
          const material = child.material
          const textureProps = [
            'map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 
            'bumpMap', 'alphaMap', 'displacementMap', 'envMap', 'lightMap', 'specularMap', 
            'clearcoatMap', 'clearcoatNormalMap', 'clearcoatRoughnessMap', 'sheenColorMap', 
            'sheenRoughnessMap', 'transmissionMap', 'thicknessMap', 'iridescenceMap', 
            'iridescenceThicknessMap'
          ]
          textureProps.forEach(prop => {
            if (material[prop]) {
              const texture = material[prop]
              if (!texture.image) return
              if (!(texture.image instanceof HTMLImageElement)) {
                const promise = new Promise((resolve) => {
                  try {
                    const canvas = document.createElement('canvas')
                    const ctx = canvas.getContext('2d')
                    if (texture.image instanceof HTMLCanvasElement) {
                      canvas.width = texture.image.width
                      canvas.height = texture.image.height
                      ctx.drawImage(texture.image, 0, 0)
                      const newImage = new Image()
                      newImage.onload = () => {
                        texture.image = newImage
                        texture.needsUpdate = true
                        resolve()
                      }
                      newImage.onerror = () => { resolve() }
                      newImage.src = canvas.toDataURL()
                    } else if (texture.image instanceof ImageBitmap) {
                      canvas.width = texture.image.width
                      canvas.height = texture.image.height
                      ctx.drawImage(texture.image, 0, 0)
                      const newImage = new Image()
                      newImage.onload = () => {
                        texture.image = newImage
                        texture.needsUpdate = true
                        resolve()
                      }
                      newImage.onerror = () => { resolve() }
                      newImage.src = canvas.toDataURL()
                    } else if (typeof texture.image === 'string') {
                      const newImage = new Image()
                      newImage.crossOrigin = 'anonymous'
                      newImage.onload = () => {
                        texture.image = newImage
                        texture.needsUpdate = true
                        resolve()
                      }
                      newImage.onerror = () => { resolve() }
                      newImage.src = texture.image
                    } else if (texture.image instanceof OffscreenCanvas) {
                      const newCanvas = document.createElement('canvas')
                      newCanvas.width = texture.image.width
                      newCanvas.height = texture.image.height
                      const newCtx = newCanvas.getContext('2d')
                      const newImage = new Image()
                      newImage.onload = () => {
                        texture.image = newImage
                        texture.needsUpdate = true
                        resolve()
                      }
                      newImage.onerror = () => { resolve() }
                      newImage.src = newCanvas.toDataURL()
                    } else {
                      const newImage = new Image()
                      newImage.onload = () => {
                        texture.image = newImage
                        texture.needsUpdate = true
                        resolve()
                      }
                      newImage.onerror = () => { resolve() }
                      newImage.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
                    }
                  } catch (error) {
                    resolve()
                  }
                })
                texturePromises.push(promise)
              }
            }
          })
        }
      })
      await Promise.all(texturePromises)
      const options = {
        binary: true,
        includeCustomExtensions: true,
        forceIndices: true,
        forcePowerOfTwoTextures: false,
        onlyVisible: false,
        truncateDrawRange: true,
        maxTextureSize: 4096,
        animations: animations,
        includeDefaultAttributes: true,
        includeCustomAttributes: true,
      }
      
      console.log('Exporting with texture conversion, animations count:', animations.length);
      
      exporter.parse(clonedModel, (result) => {
        if (result instanceof ArrayBuffer) {
          const blob = new Blob([result], { type: 'model/gltf-binary' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'modified_model.glb'
          a.click()
          URL.revokeObjectURL(url)
          console.log('Model exported successfully with texture conversion and animations');
          if (animations.length > 0) {
            alert(`Model exported successfully with ${animations.length} animation${animations.length !== 1 ? 's' : ''}!`);
          } else {
            alert('Model exported successfully!');
          }
        } else {
          const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'model/gltf+json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'modified_model.gltf'
          a.click()
          URL.revokeObjectURL(url)
          console.log('Model exported successfully with texture conversion and animations');
          if (animations.length > 0) {
            alert(`Model exported successfully with ${animations.length} animation${animations.length !== 1 ? 's' : ''}!`);
          } else {
            alert('Model exported successfully!');
          }
        }
        setIsDownloading(false)
      }, (error) => {
        console.error('Export failed with texture conversion:', error);
        setIsDownloading(false)
        alert('Error exporting model. Please check the console for details.')
      }, options)
    } catch (error) {
      setIsDownloading(false)
      alert('Error exporting model with texture conversion. Please try again.')
    }
  }

  // Handler to update morph target influence
  const handleMorphTargetChange = (mesh, idx, value) => {
    mesh.morphTargetInfluences[idx] = value;
    setMorphTargets((prev) => prev.map(mt =>
      mt.mesh === mesh && mt.idx === idx ? { ...mt, value } : mt
    ));
  };

  // Helper to trigger a screenshot of the current 3D view using renderer and camera
  const handleScreenshot = () => {
    if (screenshotFn) {
      screenshotFn(transparentBg);
    }
  };

  // Helper component to expose screenshot function
  function ScreenshotHelper({ setScreenshotFn }) {
    const { gl, scene, camera } = useThree();
    useEffect(() => {
      setScreenshotFn(() => (transparent) => {
        // Save original background
        const originalBg = scene.background;
        if (transparent) {
          scene.background = null;
        }
        gl.render(scene, camera);
        const link = document.createElement('a');
        link.download = 'screenshot.png';
        link.href = gl.domElement.toDataURL('image/png');
        link.click();
        // Restore background
        if (transparent) {
          scene.background = originalBg;
        }
      });
      return () => setScreenshotFn(null);
    }, [gl, scene, camera, setScreenshotFn]);
    return null;
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'row' }}>
      <Sidebar tab={tab} setTab={setTab} modelUrl={modelUrl} />
      {modelUrl && tab && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 60,
          width: 300,
          height: '100vh',
          background: 'rgba(30,30,30,0.95)',
          color: 'white',
          zIndex: 150,
          padding: 20,
          overflowY: 'auto',
          borderLeft: '2px solid #222',
          fontFamily: 'sans-serif',
          boxSizing: 'border-box',
          minWidth: 300,
          maxWidth: 300,
          display: 'flex',
          flexDirection: 'column',
        }}>
          <button
            onClick={() => setTab(null)}
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              background: 'transparent',
              border: 'none',
              color: '#fff',
              fontSize: 22,
              cursor: 'pointer',
              zIndex: 151,
              padding: 0,
            }}
            title="Close"
          >
            <span role="img" aria-label="Close">❌</span>
          </button>
          <div style={{ marginTop: 36 }}>
            {tab === 'Animations' && (
              <AnimationsPanel
                animationNames={animationNames}
                selected={selected}
                selectAll={selectAll}
                handleCheckbox={handleCheckbox}
                handleSelectAll={handleSelectAll}
                handlePlay={handlePlay}
                morphTargets={morphTargets}
                handleMorphTargetChange={handleMorphTargetChange}
              />
            )}
            {tab === 'Materials' && (
              <MaterialsPanel
                materials={materials}
                isDownloading={isDownloading}
                handleDownloadModel={handleDownloadModel}
                getTextureSrc={getTextureSrc}
                handleImageClick={handleImageClick}
                modelAnimations={modelAnimations}
              />
            )}
            {tab === 'Report' && (
              <div>
                <h2>Model Report</h2>
                {modelStats ? (
                  <div>
                    <p><strong>Model Name:</strong> {modelStats.modelName}</p>
                    <p><strong>Mesh Count:</strong> {modelStats.meshCount}</p>
                    <p><strong>Mesh Names:</strong> {modelStats.meshNames.join(', ')}</p>
                    <p><strong>Total Vertices:</strong> {modelStats.totalVertices}</p>
                    <p><strong>Total Triangles:</strong> {modelStats.totalTriangles}</p>
                    <p><strong>Draw Calls:</strong> {modelStats.drawCalls}</p>
                    <p><strong>Material Count:</strong> {modelStats.materialCount}</p>
                    <p><strong>Texture Count:</strong> {modelStats.textureCount}</p>
                  </div>
                ) : (
                  <p>No model statistics available.</p>
                )}
              </div>
            )}
            {tab === 'Camera' && (
              <div>
                <h2>Camera</h2>
                <div>
                  {cameras.map((cam, idx) => (
                    <div key={cam.id} style={{
                      display: 'flex', alignItems: 'center', marginBottom: 10, padding: 6, borderRadius: 6,
                      background: selectedCameraId === cam.id ? '#222' : 'transparent', cursor: 'pointer',
                    }} onClick={() => handleSelectCamera(cam.id)}>
                      {/* Mini preview from state */}
                      {cameraPreviews[cam.id] ? (
                        <img src={cameraPreviews[cam.id]} width={96} height={64} style={{ borderRadius: 4, border: '1px solid #333', marginRight: 10 }} alt={`Preview for camera ${cam.id}`} />
                      ) : (
                        <div style={{ width: 96, height: 64, background: '#111', marginRight: 10, borderRadius: 4, border: '1px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: 12 }}>Preview</div>
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', color: 'white' }}>Camera {idx + 1}</div>
                        <div style={{ fontSize: 12, color: '#aaa' }}>Pos: {cam.position.map(n => n.toFixed(1)).join(', ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Existing screenshot/transparent options below */}
                <label style={{ display: 'flex', alignItems: 'center', marginBottom: 12, marginTop: 18 }}>
                  <input
                    type="checkbox"
                    checked={transparentBg}
                    onChange={e => setTransparentBg(e.target.checked)}
                    style={{ marginRight: 8 }}
                  />
                  Transparent background
                </label>
                <button
                  onClick={handleScreenshot}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 6,
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 16,
                    fontWeight: 'bold',
                    marginTop: 0,
                  }}
                >
                  Download Screenshot
                </button>
              </div>
            )}
            {tab === 'World' && (
              <div>
                <h2>World</h2>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', marginBottom: 6 }}>HDRI Preset</label>
                  <select value={hdriPreset} onChange={e => setHdriPreset(e.target.value)} style={{ width: '100%', padding: 6, borderRadius: 4 }}>
                    <option value="sunset">Sunset</option>
                    <option value="city">City</option>
                    <option value="dawn">Dawn</option>
                    <option value="night">Night</option>
                    <option value="warehouse">Warehouse</option>
                    <option value="apartment">apartment</option>
                    <option value="forest">forest</option>
                    <option value="lobby">lobby</option>
                    <option value="park">Warehparkouse</option>
                    <option value="studio">studio</option>

                  </select>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', marginBottom: 6 }}>HDRI Blur</label>
                  <input type="range" min={0} max={1} step={0.01} value={hdriBlur} onChange={e => setHdriBlur(Number(e.target.value))} style={{ width: '100%' }} />
                  <span>{hdriBlur}</span>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'flex', alignItems: 'center' }}>
                    <input type="checkbox" checked={hdriEnabled} onChange={e => setHdriEnabled(e.target.checked)} style={{ marginRight: 8 }} />
                    Enable HDRI Background
                  </label>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                    <input type="checkbox" checked={ambientEnabled} onChange={e => setAmbientEnabled(e.target.checked)} style={{ marginRight: 8 }} />
                    Enable Ambient Light
                  </label>
                  <input type="range" min={0} max={1} step={0.01} value={ambientIntensity} onChange={e => setAmbientIntensity(Number(e.target.value))} style={{ width: '100%' }} disabled={!ambientEnabled} />
                  <span>{ambientIntensity}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <TextureEditorModal
        popupTexture={popupTexture}
        popupProp={popupProp}
        editedImage={editedImage}
        resizeModalOpen={resizeModalOpen}
        resizeWidth={resizeWidth}
        resizeHeight={resizeHeight}
        getTextureSrc={getTextureSrc}
        handleEdit={handleEdit}
        handleOk={handleOk}
        handleCancel={handleCancel}
        handleResizeOk={handleResizeOk}
        handleResizeCancel={handleResizeCancel}
        setResizeWidth={setResizeWidth}
        setResizeHeight={setResizeHeight}
      />
      <div style={{
        width: tab ? 'calc(100% - 360px)' : '100%',
        height: '100vh',
        transition: 'width 0.3s',
        marginLeft: 0,
        marginRight: 0,
      }}>
        <Canvas dpr={[1, 2]} camera={{ fov: 45 }}>
          {hdriEnabled && (
            <Environment preset={hdriPreset} background backgroundBlurriness={hdriBlur} />
          )}
          {ambientEnabled && (
            <ambientLight intensity={ambientIntensity} />
          )}
          <Suspense fallback={null}>
            <Stage environment={hdriPreset} intensity={0.6} adjustCamera>
              {modelUrl && (
                <ModelViewer
                  url={modelUrl}
                  selectedAnimations={selected}
                  playTrigger={playTrigger}
                  onAnimations={setAnimationNames}
                  onMaterials={setMaterials}
                  onTextures={setTextures}
                  onModelReady={handleModelReady}
                />
              )}
            </Stage>
          </Suspense>
          <OrbitControls makeDefault />
          <SceneCapture onSceneReady={handleSceneReady} />
          <ScreenshotHelper setScreenshotFn={setScreenshotFn} />
          {cameras.map(cam => (
            <CameraGizmo
              key={cam.id}
              cam={cam}
              onTransform={handleCameraTransform}
              selected={selectedCameraId === cam.id}
            />
          ))}
        </Canvas>
      </div>
    </div>
  )
}