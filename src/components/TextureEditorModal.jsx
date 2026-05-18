import React from 'react'

function TextureEditorModal({
  popupTexture,
  popupProp,
  editedImage,
  resizeModalOpen,
  resizeWidth,
  resizeHeight,
  getTextureSrc,
  handleEdit,
  handleOk,
  handleCancel,
  handleResizeOk,
  handleResizeCancel,
  setResizeWidth,
  setResizeHeight
}) {
  if (!popupTexture) return null
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      background: 'rgba(0,0,0,0.7)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{
        background: '#222',
        padding: 24,
        borderRadius: 12,
        boxShadow: '0 4px 32px #000',
        minWidth: 400,
        minHeight: 400,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
      }}>
        <div style={{ marginBottom: 16, color: 'white', fontWeight: 'bold', fontSize: 18 }}>Edit Texture: {popupProp}</div>
        <img
          src={editedImage || getTextureSrc(popupTexture)}
          alt="Edit Texture"
          style={{ maxWidth: 320, maxHeight: 320, borderRadius: 8, marginBottom: 16, background: '#111' }}
        />
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <button onClick={() => handleEdit('resize')} style={{ padding: '8px 16px', borderRadius: 4, border: 'none', background: '#007bff', color: 'white', cursor: 'pointer' }}>Resize</button>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={handleOk} style={{ padding: '8px 24px', borderRadius: 4, border: 'none', background: '#28a745', color: 'white', cursor: 'pointer' }}>OK</button>
          <button onClick={handleCancel} style={{ padding: '8px 24px', borderRadius: 4, border: 'none', background: '#dc3545', color: 'white', cursor: 'pointer' }}>Cancel</button>
        </div>
      </div>
      {/* Resize Modal */}
      {resizeModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.5)',
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            background: '#333',
            padding: 24,
            borderRadius: 12,
            boxShadow: '0 4px 32px #000',
            minWidth: 320,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}>
            <div style={{ color: 'white', fontWeight: 'bold', fontSize: 16, marginBottom: 16 }}>Resize Image</div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <label style={{ color: 'white' }}>
                Width:
                <input type="number" value={resizeWidth} onChange={e => setResizeWidth(Number(e.target.value))} style={{ marginLeft: 8, width: 80 }} />
              </label>
              <label style={{ color: 'white' }}>
                Height:
                <input type="number" value={resizeHeight} onChange={e => setResizeHeight(Number(e.target.value))} style={{ marginLeft: 8, width: 80 }} />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <button onClick={handleResizeOk} style={{ padding: '8px 24px', borderRadius: 4, border: 'none', background: '#28a745', color: 'white', cursor: 'pointer' }}>OK</button>
              <button onClick={handleResizeCancel} style={{ padding: '8px 24px', borderRadius: 4, border: 'none', background: '#dc3545', color: 'white', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TextureEditorModal; 