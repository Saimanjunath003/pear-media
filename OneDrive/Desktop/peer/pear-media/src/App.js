import React, { useState } from 'react';
import WorkflowText from './components/WorkflowText';
import WorkflowImage from './components/WorkflowImage';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('text');

  return (
    <div className="app">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {activeTab === 'text' ? <WorkflowText /> : <WorkflowImage />}
      </main>
    </div>
  );
}

export default App;
