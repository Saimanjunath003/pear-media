import React, { useState, useRef } from 'react';
import { analyzeImage, generateVariations } from '../utils/apiHelpers';

const VARIATION_STYLES = [
  { label: '🎨 Oil Painting', value: 'oil painting, impressionist, rich textures' },
  { label: '🌆 Cyberpunk', value: 'cyberpunk neon, futuristic, dark city vibes' },
  { label: '📸 Cinematic', value: 'cinematic film still, dramatic lighting, 35mm' },
  { label: '🌸 Anime', value: 'anime illustration, studio ghibli style, vibrant' },
  { label: '🖋️ Sketch', value: 'pencil sketch, concept art, detailed linework' },
  { label: '✨ Fantasy', value: 'fantasy digital art, magical atmosphere, epic' },
];

export default function WorkflowImage() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [base64Data, setBase64Data] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [variations, setVariations] = useState([]);
  const [selectedStyles, setSelectedStyles] = useState([]);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [loadingVariations, setLoadingVariations] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('');
  const [step, setStep] = useState(1);
  const [loadedImages, setLoadedImages] = useState({});
  const fileInputRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setStatus('Please upload a valid image file.');
      setStatusType('error');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target.result;
      setImagePreview(result);
      const b64 = result.split(',')[1];
      setBase64Data(b64);
    };
    reader.readAsDataURL(file);
    setAnalysis(null);
    setVariations([]);
    setStep(1);
    setStatus('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleAnalyze = async () => {
    if (!base64Data) return;
    setLoadingAnalysis(true);
    setStatus('Analyzing image with Claude Vision AI...');
    setStatusType('');
    setAnalysis(null);
    setVariations([]);

    const mimeType = imageFile?.type || 'image/jpeg';
    const result = await analyzeImage(base64Data, mimeType);
    setLoadingAnalysis(false);

    if (result.success) {
      setAnalysis(result.analysis);
      setStep(2);
      setStatus('✦ Image analyzed! Choose styles and generate variations.');
      setStatusType('success');
    } else {
      setStatus('Analysis failed: ' + result.error + ' — Please check your REACT_APP_ANTHROPIC_KEY in .env');
      setStatusType('error');
    }
  };

  const toggleStyle = (val) => {
    setSelectedStyles((prev) =>
      prev.includes(val) ? prev.filter((s) => s !== val) : [...prev, val]
    );
  };

  const handleGenerateVariations = () => {
    if (!analysis) return;
    setLoadingVariations(true);
    setLoadedImages({});
    setStatus('Generating image variations...');
    setStatusType('');

    const styles = selectedStyles.length > 0 ? selectedStyles : VARIATION_STYLES.slice(0, 3).map((s) => s.value);
    const vars = generateVariations(analysis.prompt, styles);
    setVariations(vars);
    setStep(3);
    setLoadingVariations(false);
  };

  const handleVariationLoaded = (id) => {
    setLoadedImages((prev) => {
      const updated = { ...prev, [id]: true };
      const allDone = variations.every((v) => updated[v.id]);
      if (allDone) {
        setStatus('✦ All variations generated!');
        setStatusType('success');
      }
      return updated;
    });
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview('');
    setBase64Data('');
    setAnalysis(null);
    setVariations([]);
    setSelectedStyles([]);
    setStatus('');
    setStep(1);
  };

  return (
    <div>
      <div className="workflow-header">
        <div className="workflow-eyebrow">Workflow B</div>
        <h1 className="workflow-title">Style <span>Lab</span></h1>
        <p className="workflow-desc">
          Upload any image. Claude Vision AI reverse-engineers its style and generates stunning variations in any aesthetic you choose.
        </p>
      </div>

      <div className="steps-flow">
        <div className={`step-pill ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}>
          {step > 1 ? '✓' : '1'} Upload Image
        </div>
        <span className="step-arrow">›</span>
        <div className={`step-pill ${step >= 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}`}>
          {step > 2 ? '✓' : '2'} Vision Analysis
        </div>
        <span className="step-arrow">›</span>
        <div className={`step-pill ${step >= 3 ? 'active' : ''}`}>
          3 Variations
        </div>
      </div>

      {/* Step 1: Upload */}
      <div className={`card ${step === 1 ? 'active-card' : ''}`}>
        <div className="card-label">
          <span className="card-label-num">1</span>
          Upload Image
        </div>

        {!imagePreview ? (
          <div
            className={`upload-zone ${dragging ? 'dragging' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
            <span className="upload-icon">📷</span>
            <div className="upload-title">Drop your image here</div>
            <div className="upload-subtitle">PNG, JPG, WEBP — or click to browse</div>
          </div>
        ) : (
          <>
            <div className="image-preview-box">
              <img src={imagePreview} alt="Preview" />
              <div className="preview-overlay">
                <span className="preview-name">{imageFile?.name}</span>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '12px' }}
                  onClick={handleReset}
                >
                  Change
                </button>
              </div>
            </div>

            <div className="btn-row">
              <button
                className="btn btn-primary"
                onClick={handleAnalyze}
                disabled={loadingAnalysis}
              >
                {loadingAnalysis ? <><span className="spinner" /> Analyzing...</> : '🔍 Analyze with Vision AI'}
              </button>
            </div>
            {loadingAnalysis && <div className="loading-bar"><div className="loading-bar-inner" /></div>}
          </>
        )}
      </div>

      {/* Step 2: Analysis Results */}
      {analysis && (
        <div className={`card ${step === 2 ? 'active-card' : ''}`}>
          <div className="card-label">
            <span className="card-label-num">2</span>
            Vision Analysis Results
          </div>

          <div className="analysis-grid">
            <div className="analysis-chip">
              <div className="analysis-chip-label">Subject</div>
              <div className="analysis-chip-value">{analysis.subject}</div>
            </div>
            <div className="analysis-chip">
              <div className="analysis-chip-label">Mood</div>
              <div className="analysis-chip-value">{analysis.mood}</div>
            </div>
            <div className="analysis-chip">
              <div className="analysis-chip-label">Artistic Style</div>
              <div className="analysis-chip-value">{analysis.style}</div>
            </div>
            <div className="analysis-chip">
              <div className="analysis-chip-label">Color Palette</div>
              <div className="analysis-chip-value">{analysis.colors}</div>
            </div>
            <div className="analysis-chip">
              <div className="analysis-chip-label">Lighting</div>
              <div className="analysis-chip-value">{analysis.lighting}</div>
            </div>
          </div>

          <div className="card-label" style={{ marginTop: '24px', marginBottom: '10px' }}>
            <span className="card-label-num">+</span>
            Choose Variation Styles
          </div>
          <div className="style-selector">
            {VARIATION_STYLES.map((s) => (
              <span
                key={s.label}
                className={`style-chip ${selectedStyles.includes(s.value) ? 'selected' : ''}`}
                onClick={() => toggleStyle(s.value)}
              >
                {s.label}
              </span>
            ))}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '8px' }}>
            Select styles, or leave blank for 3 auto-variations
          </p>

          <div className="btn-row">
            <button
              className="btn btn-success"
              onClick={handleGenerateVariations}
              disabled={loadingVariations}
            >
              {loadingVariations ? <><span className="spinner" /> Starting...</> : '🎨 Generate Variations'}
            </button>
          </div>
        </div>
      )}

      {/* Status */}
      {status && <p className={`status-msg ${statusType}`}>{status}</p>}

      {/* Step 3: Variations */}
      {variations.length > 0 && (
        <div className="card">
          <div className="card-label">
            <span className="card-label-num">3</span>
            Generated Variations
            <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '11px' }}>
              {Object.keys(loadedImages).length}/{variations.length} loaded
            </span>
          </div>

          <div
            style={{
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              padding: '14px',
              marginBottom: '16px',
              fontSize: '13px',
              color: 'var(--text-dim)',
              lineHeight: '1.6',
            }}
          >
            <strong style={{ color: 'var(--accent)', fontWeight: 600 }}>Base Prompt:</strong>{' '}
            {analysis?.prompt}
          </div>

          <div className="images-grid">
            {variations.map((v) => (
              <div key={v.id} style={{ position: 'relative' }}>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--accent2)',
                    marginBottom: '6px',
                    fontWeight: 600,
                  }}
                >
                  {VARIATION_STYLES.find((s) => s.value === v.style)?.label || v.style.split(',')[0]}
                </div>
                {!loadedImages[v.id] && (
                  <div
                    style={{
                      background: 'var(--surface2)',
                      borderRadius: 'var(--radius-sm)',
                      height: '200px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)',
                      fontSize: '13px',
                      gap: '8px',
                    }}
                  >
                    <span className="spinner" /> Rendering...
                  </div>
                )}
                <img
                  src={v.url}
                  alt={`Variation ${v.id + 1}`}
                  style={{ display: loadedImages[v.id] ? 'block' : 'none' }}
                  onLoad={() => handleVariationLoaded(v.id)}
                  onError={() => handleVariationLoaded(v.id)}
                />
              </div>
            ))}
          </div>

          <div className="btn-row">
            <button className="btn btn-primary" onClick={handleGenerateVariations}>
              ↺ New Variations
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
