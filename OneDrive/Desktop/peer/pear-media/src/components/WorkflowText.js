import React, { useState } from 'react';
import { enhancePrompt, generateImage } from '../utils/apiHelpers';

const STYLE_OPTIONS = [
  { label: 'Cinematic', value: 'cinematic lighting, movie still, anamorphic lens' },
  { label: 'Anime', value: 'anime style, studio ghibli, detailed illustration' },
  { label: 'Photorealistic', value: 'photorealistic, DSLR photo, 8k resolution, sharp focus' },
  { label: 'Oil Painting', value: 'oil on canvas, impressionist brushwork, museum quality' },
  { label: 'Cyberpunk', value: 'cyberpunk aesthetic, neon lights, futuristic city, dark atmosphere' },
  { label: 'Watercolor', value: 'soft watercolor illustration, pastel tones, dreamy' },
];

export default function WorkflowText() {
  const [userPrompt, setUserPrompt] = useState('');
  const [enhancedPrompt, setEnhancedPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loadingEnhance, setLoadingEnhance] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('');
  const [step, setStep] = useState(1); // 1: input, 2: enhanced, 3: image

  const handleEnhance = async () => {
    if (!userPrompt.trim()) return;
    setLoadingEnhance(true);
    setStatus('Analyzing your prompt with Claude AI...');
    setStatusType('');
    setEnhancedPrompt('');
    setImageUrl('');
    setStep(1);

    const result = await enhancePrompt(userPrompt);
    setLoadingEnhance(false);

    if (result.success) {
      setEnhancedPrompt(result.text);
      setStep(2);
      setStatus('✦ Prompt enhanced! Review and edit, then generate your image.');
      setStatusType('success');
    } else {
      setStatus('Error: ' + result.error);
      setStatusType('error');
    }
  };

  const handleGenerate = () => {
    if (!enhancedPrompt.trim()) return;
    setLoadingImage(true);
    setImageLoading(true);
    setImageUrl('');
    setStatus('Generating image via Pollinations AI...');
    setStatusType('');

    const url = generateImage(enhancedPrompt, selectedStyle);
    setImageUrl(url);
    setStep(3);
  };

  const handleImageLoad = () => {
    setLoadingImage(false);
    setImageLoading(false);
    setStatus('✦ Image generated successfully!');
    setStatusType('success');
  };

  const handleImageError = () => {
    setLoadingImage(false);
    setImageLoading(false);
    setStatus('Image generation failed. Try again.');
    setStatusType('error');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(enhancedPrompt);
  };

  const handleReset = () => {
    setUserPrompt('');
    setEnhancedPrompt('');
    setSelectedStyle('');
    setImageUrl('');
    setStatus('');
    setStep(1);
  };

  return (
    <div>
      <div className="workflow-header">
        <div className="workflow-eyebrow">Workflow A</div>
        <h1 className="workflow-title">Creative <span>Studio</span></h1>
        <p className="workflow-desc">
          Enter a simple idea. Claude AI engineers it into a masterpiece prompt, then generates a stunning image for your approval.
        </p>
      </div>

      <div className="steps-flow">
        <div className={`step-pill ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}>
          {step > 1 ? '✓' : '1'} Input Idea
        </div>
        <span className="step-arrow">›</span>
        <div className={`step-pill ${step >= 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}`}>
          {step > 2 ? '✓' : '2'} AI Enhancement
        </div>
        <span className="step-arrow">›</span>
        <div className={`step-pill ${step >= 3 ? 'active' : ''}`}>
          3 Generate Image
        </div>
      </div>

      {/* Step 1: Input */}
      <div className={`card ${step === 1 ? 'active-card' : ''}`}>
        <div className="card-label">
          <span className="card-label-num">1</span>
          Your Idea
        </div>
        <textarea
          rows={3}
          placeholder="e.g. a cat sitting on a rooftop at sunset..."
          value={userPrompt}
          onChange={(e) => setUserPrompt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && e.metaKey) handleEnhance(); }}
        />
        <div className="btn-row">
          <button
            className="btn btn-primary"
            onClick={handleEnhance}
            disabled={!userPrompt.trim() || loadingEnhance}
          >
            {loadingEnhance ? <><span className="spinner" /> Enhancing...</> : '✦ Enhance with AI'}
          </button>
          {step > 1 && (
            <button className="btn btn-secondary" onClick={handleReset}>↺ Reset</button>
          )}
        </div>
        {loadingEnhance && <div className="loading-bar"><div className="loading-bar-inner" /></div>}
      </div>

      {/* Step 2: Enhanced Prompt */}
      {enhancedPrompt && (
        <div className={`card ${step === 2 ? 'active-card' : ''}`}>
          <div className="card-label">
            <span className="card-label-num">2</span>
            AI-Enhanced Prompt
            <span style={{ marginLeft: 'auto', color: 'var(--accent3)', fontSize: '11px' }}>✓ Editable</span>
          </div>

          <div className="enhanced-box">
            <div className="enhanced-header">
              <div className="enhanced-badge">
                <span className="pulse-dot" /> Claude Enhanced
              </div>
              <button className="copy-btn" onClick={handleCopy}>Copy</button>
            </div>
            <textarea
              rows={4}
              value={enhancedPrompt}
              onChange={(e) => setEnhancedPrompt(e.target.value)}
            />
          </div>

          <div className="card-label" style={{ marginTop: '20px', marginBottom: '10px' }}>
            <span className="card-label-num">+</span>
            Artistic Style (Optional)
          </div>
          <div className="style-selector">
            {STYLE_OPTIONS.map((s) => (
              <span
                key={s.label}
                className={`style-chip ${selectedStyle === s.value ? 'selected' : ''}`}
                onClick={() => setSelectedStyle(selectedStyle === s.value ? '' : s.value)}
              >
                {s.label}
              </span>
            ))}
          </div>

          <div className="btn-row">
            <button
              className="btn btn-success"
              onClick={handleGenerate}
              disabled={!enhancedPrompt.trim() || loadingImage}
            >
              {loadingImage ? <><span className="spinner" /> Generating...</> : '🎨 Generate Image'}
            </button>
          </div>
        </div>
      )}

      {/* Status */}
      {status && (
        <p className={`status-msg ${statusType}`}>{status}</p>
      )}

      {/* Step 3: Generated Image */}
      {imageUrl && (
        <div className="card">
          <div className="card-label">
            <span className="card-label-num">3</span>
            Generated Image
          </div>
          <div className="image-result">
            <div className="image-result-label">
              {imageLoading ? '⏳ Rendering...' : '✓ Ready'}
              <span style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>Pollinations AI</span>
            </div>
            {imageLoading && <div className="loading-bar"><div className="loading-bar-inner" /></div>}
            <img
              src={imageUrl}
              alt="Generated"
              onLoad={handleImageLoad}
              onError={handleImageError}
              style={{ display: imageLoading ? 'none' : 'block' }}
            />
            {!imageLoading && (
              <div className="btn-row">
                <a href={imageUrl} target="_blank" rel="noreferrer" className="download-link">
                  ↗ Open Full Size
                </a>
                <button
                  className="btn btn-primary"
                  style={{ marginLeft: 'auto' }}
                  onClick={handleGenerate}
                >
                  ↺ Regenerate
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
