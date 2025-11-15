# Embedding ResToFlow in Your Application

This guide explains how to integrate the ResToFlow flowchart component into your existing application.

## Installation Methods

### Method 1: Import the Component Directly (Recommended)

If your application is also a React app, you can import the FlowChart component directly.

#### Step 1: Install Dependencies

```bash
npm install @xyflow/react
```

#### Step 2: Copy the Component

Copy `/src/components/FlowChart.jsx` into your project.

#### Step 3: Import and Use

```jsx
import FlowChart from './components/FlowChart';

function MyComponent() {
  const resolutionData = {
    "title": "My Resolution",
    "nodes": [...],
    "edges": [...]
  };

  const handleNodeClick = (nodeData, node) => {
    console.log('Node clicked:', nodeData);
    // Handle the click - open modal, navigate, etc.
  };

  return (
    <FlowChart
      resolutionData={resolutionData}
      onNodeClick={handleNodeClick}
      transparentBackground={true}
      showHeader={false}
      customNodeStyles={{
        fontFamily: 'Your-Font-Family',
        // Add your custom styles here
      }}
      nodeColors={{
        start: '#yourColor',
        step: '#yourColor',
        decision: '#yourColor',
        end: '#yourColor'
      }}
    />
  );
}
```

### Method 2: Embed as iframe

Build the app and embed it in an iframe for any application type.

#### Build the App

```bash
npm run build
```

#### Host and Embed

```html
<iframe
  src="https://your-domain.com/restoflow"
  width="100%"
  height="600px"
  style="border: none;"
></iframe>
```

## Component Props

### `resolutionData` (required)
The JSON data containing the flowchart structure.

**Supported Formats:**

Format 1: nodes/edges
```json
{
  "title": "Resolution Title",
  "description": "Optional description",
  "nodes": [
    {
      "id": "n0",
      "type": "start|step|decision|end",
      "label": "Node Label",
      "fullText": "Full description text"
    }
  ],
  "edges": [
    {
      "from": "n0",
      "to": "n1",
      "label": "Optional edge label"
    }
  ]
}
```

Format 2: steps
```json
{
  "title": "Resolution Title",
  "steps": [
    {
      "id": "1",
      "type": "start|action|decision|end",
      "label": "Step Label",
      "description": "Description",
      "nextSteps": ["2", "3"]
    }
  ]
}
```

### `onNodeClick` (optional)
Callback function when a node is clicked.

```jsx
onNodeClick={(nodeData, node) => {
  // nodeData: Your original node data
  // node: React Flow node object
  console.log('Clicked:', nodeData.label);
}}
```

### `transparentBackground` (optional, default: false)
Set to `true` to make the background transparent, useful for embedding.

```jsx
<FlowChart transparentBackground={true} />
```

### `showHeader` (optional, default: true)
Set to `false` to hide the title/description header.

```jsx
<FlowChart showHeader={false} />
```

### `customNodeStyles` (optional)
Object with custom CSS styles to apply to all nodes.

```jsx
<FlowChart
  customNodeStyles={{
    fontFamily: 'Arial, sans-serif',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    borderRadius: '12px',
    // Any valid CSS properties
  }}
/>
```

### `nodeColors` (optional)
Object to override default node colors by type.

```jsx
<FlowChart
  nodeColors={{
    start: '#10b981',   // Your brand green
    step: '#3b82f6',    // Your brand blue
    decision: '#f59e0b', // Your brand orange
    end: '#ef4444'      // Your brand red
  }}
/>
```

## Examples

### Example 1: Embedded in Modal

```jsx
import { useState } from 'react';
import FlowChart from './components/FlowChart';
import Modal from './components/Modal';

function ResolutionModal({ data }) {
  const [selectedNode, setSelectedNode] = useState(null);

  return (
    <Modal>
      <FlowChart
        resolutionData={data}
        onNodeClick={(nodeData) => setSelectedNode(nodeData)}
        showHeader={false}
        transparentBackground={true}
        customNodeStyles={{
          fontFamily: 'inherit',
          fontSize: '13px'
        }}
      />

      {selectedNode && (
        <div className="node-details">
          <h3>{selectedNode.label}</h3>
          <p>{selectedNode.fullText}</p>
        </div>
      )}
    </Modal>
  );
}
```

### Example 2: Side-by-Side with Details

```jsx
function ResolutionViewer({ data }) {
  const [activeNode, setActiveNode] = useState(null);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ flex: 2 }}>
        <FlowChart
          resolutionData={data}
          onNodeClick={(nodeData) => setActiveNode(nodeData)}
          showHeader={true}
        />
      </div>

      <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
        {activeNode ? (
          <>
            <h2>{activeNode.label}</h2>
            <p>{activeNode.fullText}</p>
            <button onClick={() => setActiveNode(null)}>Close</button>
          </>
        ) : (
          <p>Click a node to view details</p>
        )}
      </div>
    </div>
  );
}
```

### Example 3: Matching Your App's Theme

```jsx
<FlowChart
  resolutionData={data}
  onNodeClick={handleNodeClick}
  transparentBackground={true}
  customNodeStyles={{
    fontFamily: 'var(--your-font-family)',
    background: 'var(--your-background-color)',
    color: 'var(--your-text-color)',
    border: '1px solid var(--your-border-color)',
    borderRadius: 'var(--your-border-radius)',
    boxShadow: 'var(--your-box-shadow)',
  }}
  nodeColors={{
    start: 'var(--your-success-color)',
    step: 'var(--your-primary-color)',
    decision: 'var(--your-warning-color)',
    end: 'var(--your-danger-color)'
  }}
/>
```

## Styling with Your Application

The component is designed to integrate with your existing styles:

1. **CSS Variables**: Use CSS custom properties in `customNodeStyles`
2. **Theme Context**: Pass your theme colors through `nodeColors`
3. **Transparent Mode**: Enable `transparentBackground` to inherit your app's background
4. **Custom Classes**: Wrap the component in a container with your classes

```jsx
<div className="my-app-container">
  <FlowChart
    resolutionData={data}
    transparentBackground={true}
    customNodeStyles={{
      fontFamily: 'inherit',
      fontSize: 'inherit',
      // Inherit styles from parent
    }}
  />
</div>
```

## React Flow Customization

Since this uses React Flow, you can also:

- Add custom node types
- Modify edge styling
- Add custom controls
- Implement drag & drop
- Add zoom/pan restrictions

See the [React Flow documentation](https://reactflow.dev/) for advanced customizations.

## Building for Production

### As a Standalone App

```bash
npm run build
```

Outputs to `/dist` directory. Host anywhere (Vercel, Netlify, S3, etc.).

### As a Library/Package

To use across multiple projects:

1. Create a package from the component
2. Publish to npm (private or public)
3. Install in other projects

```bash
# In your projects
npm install @your-org/restoflow
```

## Cross-Origin Considerations

If embedding via iframe from a different domain:

```html
<!-- Add CORS headers on the hosting server -->
<iframe
  src="https://flowchart-domain.com"
  sandbox="allow-scripts allow-same-origin"
></iframe>
```

## Communication with Parent App

If using iframe and need to communicate:

```javascript
// In FlowChart component
window.parent.postMessage({
  type: 'NODE_CLICKED',
  data: nodeData
}, '*');

// In parent app
window.addEventListener('message', (event) => {
  if (event.data.type === 'NODE_CLICKED') {
    console.log('Node clicked in iframe:', event.data.data);
  }
});
```

## Performance Tips

- Use `React.memo` for large flowcharts
- Implement virtualization for 100+ nodes
- Lazy load the component if not immediately visible
- Consider server-side rendering for initial load

## Support

For issues or questions:
- Check React Flow docs: https://reactflow.dev/
- Review the component source code
- Test with the example data provided
