import React from 'react'

function AnimationsPanel({ animationNames, selected, selectAll, handleCheckbox, handleSelectAll, handlePlay, morphTargets, handleMorphTargetChange }) {
  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 'bold', fontSize: 18 }}>Animations</span>
        <button onClick={handlePlay} style={{ padding: '6px 14px', borderRadius: 4, background: '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}>Play Selected</button>
      </div>
      <div style={{ marginBottom: 10 }}>
        <label>
          <input type="checkbox" checked={selectAll} onChange={handleSelectAll} /> Select All
        </label>
      </div>
      <div>
        {animationNames.map((name, idx) => (
          <div key={idx} style={{ marginBottom: 8 }}>
            <label>
              <input
                type="checkbox"
                checked={selected.includes(idx)}
                onChange={() => handleCheckbox(idx)}
              />{' '}
              {name}
            </label>
          </div>
        ))}
      </div>
      {/* Morph Targets Section */}
      {morphTargets && morphTargets.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <span style={{ fontWeight: 'bold', fontSize: 18, display: 'block', marginBottom: 8 }}>Morph Targets</span>
          {morphTargets.map((mt, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 14, color: '#ccc', marginBottom: 2 }}>{mt.meshName} - {mt.targetName}</div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={mt.value}
                onChange={e => handleMorphTargetChange(mt.mesh, mt.idx, Number(e.target.value))}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: 13 }}>{mt.value.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export default AnimationsPanel; 