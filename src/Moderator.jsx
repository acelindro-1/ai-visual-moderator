import { useState, useRef } from 'react';

const getBadgeStyle = (className) => {
  const label = className.toLowerCase();
  if (label.includes('clean')) {
    return { bg: 'bg-success', alert: 'alert-success', text: 'Approved / Safe Content' };
  }
  if (label.includes('blurry')) {
    return { bg: 'bg-warning text-dark', alert: 'alert-warning', text: 'Low Quality / Blurry Image' };
  }
  if (label.includes('flagged')) {
    return { bg: 'bg-danger', alert: 'alert-danger', text: 'Policy Violation Detected' };
  }
  return { bg: 'bg-secondary', alert: 'alert-secondary', text: className };
};

export default function Moderator({ model, onExit }) {
  const [step, setStep] = useState('upload'); // 'upload' | 'verifying' | 'result'
  const [imageSrc, setImageSrc] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const imgRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPredictions([]);
    setImageSrc(URL.createObjectURL(file));
    setStep('verifying');
  };

  const handleImageLoad = async () => {
    if (!model || !imgRef.current) return;

    const results = await model.predict(imgRef.current);
    const sorted = [...results].sort((a, b) => b.probability - a.probability);

    setTimeout(() => {
      setPredictions(sorted);
      setStep('result');
    }, 1200);
  };

  const handleTryAgain = () => {
    setImageSrc(null);
    setPredictions([]);
    setStep('upload');
  };

  const topPrediction = predictions[0];
  const topStyle = topPrediction ? getBadgeStyle(topPrediction.className) : null;

  return (
    <>
      {/* Off-screen image element for TensorFlow.js pixel reading */}
      {imageSrc && step === 'verifying' && (
        <img
          ref={imgRef}
          src={imageSrc}
          alt="Inference source"
          onLoad={handleImageLoad}
          style={{
            position: 'fixed',
            opacity: 0,
            pointerEvents: 'none',
            width: '224px',
            height: '224px',
          }}
        />
      )}

      {/* UPLOAD VIEW */}
      {step === 'upload' && (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <h5 className="fw-bold mb-2">Upload an Image to Classify</h5>
            <p className="text-secondary small mb-4">
              Select a photo to verify whether it is Clean, Blurry, or Flagged.
            </p>
            <div className="mx-auto mb-4" style={{ maxWidth: '420px' }}>
              <input
                type="file"
                accept="image/*"
                className="form-control"
                onChange={handleFileChange}
                disabled={!model}
              />
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-light px-3"
              onClick={onExit}
            >
              ← Back to Home
            </button>
          </div>
        </div>
      )}

      {/* VERIFYING LOADER VIEW */}
      {step === 'verifying' && (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <div
              className="spinner-border text-primary mb-3"
              style={{ width: '3rem', height: '3rem' }}
              role="status"
            />
            <h5 className="fw-bold mb-1">Verifying Image...</h5>
            <p className="text-secondary small mb-0">
              Running AI visual quality and policy checks on your upload.
            </p>
          </div>
        </div>
      )}

      {/* RESULT VIEW */}
      {step === 'result' && topPrediction && (
        <div className="card shadow-sm">
          <div className="card-body">
            {imageSrc && (
              <div className="text-center border rounded p-3 bg-white mb-4">
                <img
                  src={imageSrc}
                  alt="Verified preview"
                  className="img-fluid rounded"
                  style={{ maxHeight: '260px', objectFit: 'contain' }}
                />
              </div>
            )}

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

            <h6 className="fw-semibold mt-4 mb-3">Confidence Breakdown</h6>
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

            {/* Exit (Home) / Try Again (Upload) */}
            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top border-secondary border-opacity-25">
              <button
                type="button"
                className="btn btn-outline-light px-4"
                onClick={onExit}
              >
                Exit
              </button>
              <button
                type="button"
                className="btn btn-primary px-4 fw-semibold"
                onClick={handleTryAgain}
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
