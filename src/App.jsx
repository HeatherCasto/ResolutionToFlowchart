import { useState } from 'react';
import FlowChart from './components/FlowChart';
import './App.css';

function App() {
  const [resolutionData, setResolutionData] = useState(null);
  const [error, setError] = useState(null);
  const [jsonText, setJsonText] = useState('');

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        setResolutionData(json);
        setError(null);
      } catch (err) {
        setError('Invalid JSON file. Please upload a valid JSON file.');
        setResolutionData(null);
      }
    };
    reader.readAsText(file);
  };

  const handleTextInput = () => {
    try {
      const json = JSON.parse(jsonText);
      setResolutionData(json);
      setError(null);
    } catch (err) {
      setError('Invalid JSON. Please check your syntax.');
      setResolutionData(null);
    }
  };

  const loadExampleData = async () => {
    try {
      const response = await fetch('/example-resolution.json');
      const json = await response.json();
      setResolutionData(json);
      setError(null);
    } catch (err) {
      setError('Failed to load example data.');
    }
  };

  const handleNodeClick = (nodeData, node) => {
    console.log('Node clicked:', nodeData);
    alert(`Clicked: ${nodeData.label}\n\n${nodeData.fullText || nodeData.description || ''}`);
  };

  return (
    <div className="App">
      <div className="split-view-container">
        {/* Left sidebar - always visible */}
        <div className="sidebar-panel">
          <div className="sidebar-content">
            <h1>ResToFlow</h1>
            <p>Visualize AI-generated resolution steps as interactive flowcharts</p>

            <div className="upload-options">
              <label htmlFor="file-upload" className="upload-button">
                Upload JSON File
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />

              <button onClick={loadExampleData} className="example-button">
                Load Example
              </button>
            </div>

            <div className="divider">
              <span>or paste JSON below</span>
            </div>

            <div className="json-input-section">
              <textarea
                className="json-textarea"
                placeholder="Paste your JSON here..."
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
              />
              <button
                onClick={handleTextInput}
                className="parse-button"
                disabled={!jsonText.trim()}
              >
                Generate Flow Chart
              </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {resolutionData && (
              <div className="loaded-info">
                <h3>{resolutionData.title || resolutionData.error || 'Resolution Loaded'}</h3>
                <p style={{ fontSize: '13px', color: '#666' }}>
                  Hover over nodes to see full text. Click nodes for details.
                </p>
                <button
                  onClick={() => setResolutionData(null)}
                  className="clear-button"
                >
                  Clear & Load New
                </button>
              </div>
            )}

            <div className="json-format">
              <h3>Expected JSON Format:</h3>
              <pre>{`{
  "title": "Resolution Title",
  "nodes": [...],
  "edges": [...]
}`}</pre>
            </div>
          </div>
        </div>

        {/* Bottom panel - flowchart */}
        <div className="chart-panel">
          {resolutionData ? (
            <div className="flowchart-box">
              <FlowChart
                resolutionData={resolutionData}
                onNodeClick={handleNodeClick}
                transparentBackground={true}
                showHeader={false}
              />
            </div>
          ) : (
            <div className="chart-placeholder">
              <div className="placeholder-content">
                <h2>No flowchart loaded</h2>
                <p>Upload a JSON file or paste JSON to visualize the resolution flow</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
