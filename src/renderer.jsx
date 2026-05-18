import { createRoot } from 'react-dom/client';
import './index.css';
import Hello from './components/Hello';
import { useState } from 'react';

const App = () => {
  const [modelUrl, setModelUrl] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setModelUrl(url);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setModelUrl(url);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
      }}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <Hello modelUrl={modelUrl} />
      {!modelUrl && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: 'white',
            backgroundColor: 'rgba(30, 30, 30, 0.8)',
            padding: '40px',
            borderRadius: '15px',
            textAlign: 'center',
            border: '2px dashed #555',
            fontFamily: 'sans-serif',
          }}
        >
          <h2 style={{ marginBottom: '20px' }}>3D Model Viewer</h2>
          <p style={{ color: '#aaa', marginBottom: '30px' }}>
            Drag & drop a .glb file here
          </p>
          <p style={{ color: '#777' }}>or</p>
          <input
            type="file"
            accept=".glb"
            onChange={handleFileChange}
            id="file-upload"
            style={{ display: 'none' }}
          />
          <label
            htmlFor="file-upload"
            style={{
              cursor: 'pointer',
              backgroundColor: '#007bff',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '5px',
              display: 'inline-block',
              marginTop: '20px',
            }}
          >
            Select File
          </label>
        </div>
      )}
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);
