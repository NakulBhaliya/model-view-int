import React, { useMemo } from 'react'

function MaterialsPanel({ materials, isDownloading, handleDownloadModel, getTextureSrc, handleImageClick, modelAnimations }) {
  const textureProps = [
    'map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'bumpMap', 'alphaMap',
    'displacementMap', 'envMap', 'lightMap', 'specularMap', 'clearcoatMap', 'clearcoatNormalMap',
    'clearcoatRoughnessMap', 'sheenColorMap', 'sheenRoughnessMap', 'transmissionMap', 'thicknessMap',
    'iridescenceMap', 'iridescenceThicknessMap'
  ]

  // Memoize the texture sources for all materials
  const memoizedTextures = useMemo(() => {
    return materials.map(({ name, mat }) => {
      const presentTextures = textureProps
        .filter((prop) => mat[prop] && getTextureSrc(mat[prop]))
        .map((prop) => ({
          prop,
          texture: mat[prop],
          src: getTextureSrc(mat[prop])
        }))
      return { name, mat, presentTextures }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materials])

  return (
    <>
      <div style={{ 
        fontWeight: 'bold', 
        fontSize: 18, 
        marginBottom: 16, 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        minHeight: 30
      }}>
        <span>Materials</span>
        <button 
          onClick={handleDownloadModel} 
          disabled={isDownloading}
          style={{ 
            padding: '8px 16px', 
            borderRadius: 4, 
            background: isDownloading ? '#6c757d' : '#28a745', 
            color: 'white', 
            border: 'none', 
            cursor: isDownloading ? 'not-allowed' : 'pointer',
            fontSize: 14,
            fontWeight: 'bold',
            minWidth: 120,
            whiteSpace: 'nowrap'
          }}
        >
          {isDownloading ? 'Exporting...' : 'Download Model'}
        </button>
      </div>
      {modelAnimations && modelAnimations.length > 0 && (
        <div style={{ 
          marginBottom: 12, 
          padding: 8, 
          background: '#1a4a1a', 
          borderRadius: 6, 
          fontSize: 13,
          color: '#90EE90'
        }}>
          <strong>✓ Animations included:</strong> {modelAnimations.length} animation{modelAnimations.length !== 1 ? 's' : ''} will be exported
        </div>
      )}
      {memoizedTextures.length === 0 && <div style={{ color: '#aaa' }}>No materials found.</div>}
      {memoizedTextures.length > 0 && memoizedTextures.map(({ name, mat, presentTextures }, idx) => (
        <div key={idx} style={{ marginBottom: 12, padding: 8, background: '#222', borderRadius: 6 }}>
          <div style={{ fontWeight: 'bold', marginBottom: 4 }}>{name}</div>
          <div style={{ fontSize: 13, color: '#aaa' }}>{mat.type}</div>
          {presentTextures.length === 0 && (
            <div style={{ color: '#aaa', marginTop: 8 }}>No textures found in this material.</div>
          )}
          {presentTextures.map(({ prop, texture, src }) => (
            <div key={prop} style={{ marginTop: 10 }}>
              <div style={{ fontSize: 12, color: '#aaa' }}>{prop}:</div>
              <img
                src={src}
                alt={prop}
                style={{ maxWidth: '100%', maxHeight: 60, borderRadius: 4, marginTop: 2, cursor: 'pointer' }}
                onClick={() => handleImageClick(texture, prop)}
              />
            </div>
          ))}
        </div>
      ))}
    </>
  )
}

export default MaterialsPanel; 