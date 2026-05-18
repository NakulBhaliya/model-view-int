import React from 'react'

function Sidebar({ tab, setTab, modelUrl }) {
  if (!modelUrl) return null
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      width: 60,
      height: '100vh',
      background: 'rgba(30,30,30,0.98)',
      color: 'white',
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: 24,
      borderLeft: '2px solid #222',
      boxSizing: 'border-box',
    }}>
      <button
        onClick={() => setTab(tab === 'Animations' ? null : 'Animations')}
        style={{
          background: tab === 'Animations' ? '#007bff' : 'transparent',
          border: 'none',
          borderRadius: 8,
          marginBottom: 16,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: tab === 'Animations' ? 'white' : '#aaa',
          fontSize: 28,
          outline: 'none',
          transition: 'background 0.2s',
        }}
        title="Animations"
      >
        <span role="img" aria-label="Animations">🎬</span>
      </button>
      <button
        onClick={() => setTab(tab === 'Materials' ? null : 'Materials')}
        style={{
          background: tab === 'Materials' ? '#007bff' : 'transparent',
          border: 'none',
          borderRadius: 8,
          marginBottom: 16,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: tab === 'Materials' ? 'white' : '#aaa',
          fontSize: 28,
          outline: 'none',
          transition: 'background 0.2s',
        }}
        title="Materials"
      >
        <span role="img" aria-label="Materials">🎨</span>
      </button>
      <button
        onClick={() => setTab(tab === 'Report' ? null : 'Report')}
        style={{
          background: tab === 'Report' ? '#007bff' : 'transparent',
          border: 'none',
          borderRadius: 8,
          marginBottom: 16,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: tab === 'Report' ? 'white' : '#aaa',
          fontSize: 28,
          outline: 'none',
          transition: 'background 0.2s',
        }}
        title="Report"
      >
        <span role="img" aria-label="Report">📄</span>
      </button>
      <button
        onClick={() => setTab(tab === 'Camera' ? null : 'Camera')}
        style={{
          background: tab === 'Camera' ? '#007bff' : 'transparent',
          border: 'none',
          borderRadius: 8,
          marginBottom: 16,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: tab === 'Camera' ? 'white' : '#aaa',
          fontSize: 28,
          outline: 'none',
          transition: 'background 0.2s',
        }}
        title="Camera"
      >
        <span role="img" aria-label="Camera">📷</span>
      </button>
      <button
        onClick={() => setTab(tab === 'World' ? null : 'World')}
        style={{
          background: tab === 'World' ? '#007bff' : 'transparent',
          border: 'none',
          borderRadius: 8,
          marginBottom: 16,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: tab === 'World' ? 'white' : '#aaa',
          fontSize: 28,
          outline: 'none',
          transition: 'background 0.2s',
        }}
        title="World"
      >
        <span role="img" aria-label="World">🌍</span>
      </button>
    </div>
  )
}

export default Sidebar; 