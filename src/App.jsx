import { useState, useEffect } from 'react';
import '@tensorflow/tfjs';
import * as tmImage from '@teachablemachine/image';
import Moderator from './Moderator.jsx';
import './App.css';

const MODEL_URL = '/model/';

export default function App() {
  const [model, setModel] = useState(null);
  const [status, setStatus] = useState('Loading model...');
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    async function initModel() {
      try {
        const loaded = await tmImage.load(
          `${MODEL_URL}model.json`,
          `${MODEL_URL}metadata.json`
        );
        setModel(loaded);
        setStatus('Model Ready');
      } catch (err) {
        console.error(err);
        setStatus('Model not found in public/model/');
      }
    }
    initModel();
  }, []);

  return (
    <div className="bg-light min-vh-100 py-5 d-flex align-items-center">
      <div className="container" style={{ maxWidth: '680px' }}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3
            className="fw-bold mb-0"
            style={{ cursor: 'pointer' }}
            onClick={() => setIsStarted(false)}
          >
            AI Visual Content Moderator
          </h3>
          <span className={`badge px-3 py-2 ${model ? 'bg-success' : 'bg-warning text-dark'}`}>
            {status}
          </span>
        </div>

        {/* MAIN PAGE (Welcome Home) vs. MODERATOR PAGE */}
        {!isStarted ? (
          <div className="card shadow-sm">
            <div className="card-body text-center py-5 px-4">
              <span className="badge rounded-pill bg-primary bg-opacity-25 text-info border border-info border-opacity-25 px-3 py-2 mb-3">
                Client-Side Computer Vision
              </span>

              <h2 className="fw-bold mb-3">
                Welcome to AI Visual Content Moderator!
              </h2>

              <p className="text-secondary mx-auto mb-4" style={{ maxWidth: '500px' }}>
                An automated image quality and policy screening tool powered by TensorFlow.js.
                Upload any photo to instantly classify it across three moderation tiers:
              </p>

              <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
                <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 px-3 py-2">
                  ● Clean / Safe
                </span>
                <span className="badge bg-warning bg-opacity-25 text-warning border border-warning border-opacity-50 px-3 py-2">
                  ● Blurry / Low Quality
                </span>
                <span className="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-50 px-3 py-2">
                  ● Flagged / Restricted
                </span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg px-5 fw-semibold rounded-pill shadow"
                onClick={() => setIsStarted(true)}
                disabled={!model}
              >
                {model ? 'Start Moderating' : 'Loading AI Engine...'}
              </button>

              <div className="mt-4 pt-3 border-top border-secondary border-opacity-25">
                <small className="text-secondary">
                  100% browser-based inference • Your images never leave your device
                </small>
              </div>
            </div>
          </div>
        ) : (
          <Moderator model={model} onExit={() => setIsStarted(false)} />
        )}
      </div>
    </div>
  );
}
