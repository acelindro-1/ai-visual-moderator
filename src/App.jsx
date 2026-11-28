import { useState, useEffect, useRef } from 'react';
import '@tensorflow/tfjs';
import * as tmImage from '@teachablemachine/image';

const MODEL_URL = '/model/';

// Color-coding helper for your 3 exact Teachable Machine classes
const getBadgeStyle = (className) => {
  const label = className.toLowerCase();
  if (label.includes('clean')) return { bg: 'bg-success', alert: 'alert-success', text: 'Approved / Safe Content' };
  if (label.includes('blurry')) return { bg: 'bg-warning text-dark', alert: 'alert-warning', text: 'Low Quality / Blurry Image' };
  if (label.includes('flagged')) return { bg: 'bg-danger', alert: 'alert-danger', text: 'Policy Violation Detected' };
  return { bg: 'bg-secondary', alert: 'alert-secondary', text: className };
};

export default function App() {
  const [model, setModel] = useState(null);
  const [status, setStatus] = useState('Loading model...');
  const [imageSrc, setImageSrc] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const imgRef = useRef(null);

  // Load Teachable Machine model on mount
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

  // Handle file upload
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPredictions([]);
    setImageSrc(URL.createObjectURL(file));
  };

  // Run prediction automatically when image finishes loading
  const handleImageLoad = async () => {
    if (!model || !imgRef.current) return;
    const results = await model.predict(imgRef.current);
    const sorted = [...results].sort((a, b) => b.probability - a.probability);
    setPredictions(sorted);
  };

  const topPrediction = predictions[0];
  const topStyle = topPrediction ? getBadgeStyle(topPrediction.className) : null;

  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container" style={{ maxWidth: '720px' }}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold mb-0">AI Visual Content Moderator</h3>
          <span className={`badge ${model ? 'bg-success' : 'bg-warning text-dark'}`}>
            {status}
          </span>
        </div>

        {/* Upload Card */}
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <label className="form-label fw-semibold">Upload an Image to Classify</label>
            <input
              type="file"
              accept="image/*"
              className="form-control mb-3"
              onChange={handleFileChange}
              disabled={!model}
            />

            {imageSrc && (
              <div className="text-center border rounded p-3 bg-white">
                <img
                  ref={imgRef}
                  src={imageSrc}
                  alt="Uploaded preview"
                  onLoad={handleImageLoad}
                  className="img-fluid rounded"
                  style={{ maxHeight: '300px', objectFit: 'contain' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Prediction Results Card */}
        {topPrediction && (
          <div className="card shadow-sm">
            <div className="card-body">
              <div className={`alert ${topStyle.alert} d-flex justify-content-between align-items-center`}>
                <div>
                  <span className="small text-uppercase fw-bold d-block">Verdict</span>
                  <h4 className="mb-0 fw-bold">
                    {topPrediction.className} ({Math.round(topPrediction.probability * 100)}%)
                  </h4>
                  <small>{topStyle.text}</small>
                </div>
                <span className={`badge fs-6 ${topStyle.bg}`}>
                  {topPrediction.className}
                </span>
              </div>

              <h6 className="fw-semibold mt-3 mb-2">Confidence Breakdown</h6>
              {predictions.map((item) => {
                const pct = Math.round(item.probability * 100);
                const barStyle = getBadgeStyle(item.className);
                return (
                  <div key={item.className} className="mb-3">
                    <div className="d-flex justify-content-between small fw-semibold mb-1">
                      <span>{item.className}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="progress" style={{ height: '18px' }}>
                      <div
                        className={`progress-bar ${barStyle.bg}`}
                        style={{ width: `${pct}%` }}
                      >
                        {pct > 10 ? `${pct}%` : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
