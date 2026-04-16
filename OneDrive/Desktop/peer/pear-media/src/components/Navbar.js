import React from 'react';

export default function Navbar({ activeTab, setActiveTab }) {
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <div className="logo-icon">🍐</div>
        <div className="logo-text">Pear<span>Media</span></div>
      </div>

      <div className="navbar-tabs">
        <button
          className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => setActiveTab('text')}
        >
          ✍️ Creative Studio
        </button>
        <button
          className={`tab-btn ${activeTab === 'image' ? 'active' : ''}`}
          onClick={() => setActiveTab('image')}
        >
          🖼️ Style Lab
        </button>
      </div>

      <div className="navbar-badge">✦ AI Powered</div>
    </nav>
  );
}
