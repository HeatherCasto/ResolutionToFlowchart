# ResToFlow

A React application that visualizes AI-generated resolution steps as interactive flowcharts using React Flow.

## Features

- Upload JSON files containing resolution steps
- Automatically generate flowcharts from JSON data
- Interactive flowchart with zoom, pan, and minimap
- Different node types: start, action, decision, and end
- Color-coded nodes for easy identification
- Example data included

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## JSON Format

The application expects a JSON file with the following structure:

```json
{
  "title": "Resolution Title",
  "description": "Description of the resolution process",
  "steps": [
    {
      "id": "1",
      "type": "start",
      "label": "Step Label",
      "description": "Step description",
      "nextSteps": ["2"]
    },
    {
      "id": "2",
      "type": "action",
      "label": "Perform Action",
      "description": "Action description",
      "nextSteps": ["3"]
    }
  ]
}
```

### Step Types

- `start` - Green rounded rectangle (starting point)
- `action` - Blue rectangle (action step)
- `decision` - Yellow diamond (decision point)
- `end` - Red rounded rectangle (end point)

### Fields

- `id` (required) - Unique identifier for the step
- `type` (required) - Type of step (start, action, decision, end)
- `label` (required) - Main label displayed on the node
- `description` (optional) - Additional description text
- `nextSteps` (optional) - Array of step IDs that follow this step

## Example

An example resolution file is included at `public/example-resolution.json`. Click "Load Example" in the application to see it in action.

## Embedding in Your Application

Want to use this flowchart component in your own application? See [EMBEDDING.md](./EMBEDDING.md) for detailed instructions on:

- Importing the component directly into your React app
- Making nodes clickable with custom handlers
- Customizing colors and styles to match your app
- Using transparent backgrounds
- Embedding via iframe

### Quick Example

```jsx
import FlowChart from './components/FlowChart';

<FlowChart
  resolutionData={yourData}
  onNodeClick={(nodeData) => console.log('Clicked:', nodeData)}
  transparentBackground={true}
  customNodeStyles={{ fontFamily: 'Your-Font' }}
  nodeColors={{ start: '#yourColor' }}
/>
```

## Technologies Used

- React
- Vite
- React Flow (@xyflow/react)
