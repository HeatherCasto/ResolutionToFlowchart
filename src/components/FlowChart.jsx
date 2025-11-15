import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './FlowChart.css';

const nodeTypes = {
  start: { color: '#4ade80', shape: 'roundedRect' },
  action: { color: '#60a5fa', shape: 'rect' },
  step: { color: '#60a5fa', shape: 'rect' },
  decision: { color: '#fbbf24', shape: 'diamond' },
  end: { color: '#f87171', shape: 'roundedRect' }
};

const FlowChart = ({
  resolutionData,
  onNodeClick,
  customNodeStyles,
  transparentBackground = false,
  showHeader = true,
  nodeColors,
}) => {
  // Convert JSON to React Flow nodes and edges
  const { initialNodes, initialEdges } = useMemo(() => {
    if (!resolutionData) {
      return { initialNodes: [], initialEdges: [] };
    }

    // Detect format: nodes/edges vs steps
    const hasNodesEdges = resolutionData.nodes && resolutionData.edges;
    const hasSteps = resolutionData.steps;

    if (!hasNodesEdges && !hasSteps) {
      return { initialNodes: [], initialEdges: [] };
    }

    const nodes = [];
    const edges = [];
    const stepMap = new Map();

    if (hasNodesEdges) {
      // Handle nodes/edges format
      resolutionData.nodes.forEach((node, index) => {
        stepMap.set(node.id, index);

        const nodeConfig = nodeTypes[node.type] || nodeTypes.action;
        const customColor = nodeColors?.[node.type] || nodeConfig.color;

        nodes.push({
          id: node.id,
          type: 'default',
          position: { x: 0, y: 0 }, // Will be calculated
          data: {
            label: (
              <div className="node-content">
                <div className="node-label">
                  {node.label}
                </div>
                {node.fullText && (
                  <div className="node-description">
                    {node.fullText}
                  </div>
                )}
              </div>
            ),
            nodeData: node,
          },
          style: {
            background: customColor,
            border: '2px solid #222',
            borderRadius: node.type === 'decision' ? '0' : '8px',
            color: '#000',
            width: 'auto',
            fontSize: '14px',
            cursor: onNodeClick ? 'pointer' : 'default',
            overflow: 'visible',
            ...customNodeStyles,
          },
          className: 'custom-node',
        });
      });

      // Create edges from edges array
      resolutionData.edges.forEach((edge) => {
        edges.push({
          id: `e${edge.from}-${edge.to}`,
          source: edge.from,
          target: edge.to,
          label: edge.label,
          animated: true,
          style: { stroke: '#333', strokeWidth: 2 },
        });
      });

      // Calculate positions using edges
      const layers = [];
      const visited = new Set();
      const nodeLayer = new Map();

      const assignLayer = (nodeId, layer) => {
        const currentLayer = nodeLayer.get(nodeId);
        if (currentLayer !== undefined && currentLayer <= layer) return;

        nodeLayer.set(nodeId, layer);

        if (!layers[layer]) layers[layer] = [];
        if (!layers[layer].includes(nodeId)) {
          layers[layer].push(nodeId);
        }

        const outgoingEdges = resolutionData.edges.filter(e => e.from === nodeId);
        outgoingEdges.forEach(edge => {
          assignLayer(edge.to, layer + 1);
        });
      };

      // Start from nodes with no incoming edges
      const nodesWithIncoming = new Set(resolutionData.edges.map(e => e.to));
      const startNodes = resolutionData.nodes.filter(n => !nodesWithIncoming.has(n.id));

      if (startNodes.length > 0) {
        startNodes.forEach(node => assignLayer(node.id, 0));
      } else if (resolutionData.nodes.length > 0) {
        assignLayer(resolutionData.nodes[0].id, 0);
      }

      // Position nodes based on layers
      nodes.forEach(node => {
        const layer = nodeLayer.get(node.id) || 0;
        const layerNodes = layers[layer] || [];
        const indexInLayer = layerNodes.indexOf(node.id);
        const layerWidth = layerNodes.length;

        node.position = {
          x: (indexInLayer - (layerWidth - 1) / 2) * 420,
          y: layer * 220,
        };
      });

      return { initialNodes: nodes, initialEdges: edges };
    }

    // Handle steps format (original)

    // First pass: create nodes and map IDs
    resolutionData.steps.forEach((step, index) => {
      stepMap.set(step.id, index);

      const nodeConfig = nodeTypes[step.type] || nodeTypes.action;
      const customColor = nodeColors?.[step.type] || nodeConfig.color;

      nodes.push({
        id: step.id,
        type: step.type === 'decision' ? 'default' : 'default',
        position: { x: 0, y: 0 }, // Will be calculated
        data: {
          label: (
            <div className="node-content">
              <div className="node-label">
                {step.label}
              </div>
              {step.description && (
                <div className="node-description">
                  {step.description}
                </div>
              )}
            </div>
          ),
          nodeData: step,
        },
        style: {
          background: customColor,
          border: '2px solid #222',
          borderRadius: step.type === 'decision' ? '0' : '8px',
          color: '#000',
          width: 'auto',
          fontSize: '14px',
          cursor: onNodeClick ? 'pointer' : 'default',
          overflow: 'visible',
          ...customNodeStyles,
        },
        className: 'custom-node',
      });
    });

    // Second pass: create edges
    resolutionData.steps.forEach((step) => {
      if (step.nextSteps && Array.isArray(step.nextSteps)) {
        step.nextSteps.forEach((nextStepId) => {
          edges.push({
            id: `e${step.id}-${nextStepId}`,
            source: step.id,
            target: nextStepId,
            animated: true,
            style: { stroke: '#333', strokeWidth: 2 },
          });
        });
      }
    });

    // Calculate positions using a simple layering algorithm
    const layers = [];
    const visited = new Set();
    const nodeLayer = new Map();

    const assignLayer = (nodeId, layer) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);

      if (!layers[layer]) layers[layer] = [];
      layers[layer].push(nodeId);
      nodeLayer.set(nodeId, layer);

      const step = resolutionData.steps.find(s => s.id === nodeId);
      if (step && step.nextSteps) {
        step.nextSteps.forEach(nextId => {
          assignLayer(nextId, layer + 1);
        });
      }
    };

    // Start from the first node
    if (resolutionData.steps.length > 0) {
      assignLayer(resolutionData.steps[0].id, 0);
    }

    // Position nodes based on layers
    nodes.forEach(node => {
      const layer = nodeLayer.get(node.id) || 0;
      const layerNodes = layers[layer] || [];
      const indexInLayer = layerNodes.indexOf(node.id);
      const layerWidth = layerNodes.length;

      node.position = {
        x: (indexInLayer - (layerWidth - 1) / 2) * 420,
        y: layer * 220,
      };
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [resolutionData, customNodeStyles, nodeColors, onNodeClick]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const handleNodeClick = useCallback(
    (event, node) => {
      if (onNodeClick) {
        onNodeClick(node.data.nodeData, node);
      }
    },
    [onNodeClick]
  );

  if (!resolutionData) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666',
        background: transparentBackground ? 'transparent' : '#fff'
      }}>
        Please upload a resolution JSON file
      </div>
    );
  }

  return (
    <div style={{
      width: 'fit-content',
      minWidth: '800px',
      height: '100%',
      background: transparentBackground ? 'transparent' : '#fff'
    }}>
      {showHeader && (
        <div style={{
          padding: '20px',
          background: transparentBackground ? 'transparent' : '#f9fafb',
          borderBottom: transparentBackground ? 'none' : '1px solid #e5e7eb'
        }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
            {resolutionData.title || resolutionData.error || 'Resolution Flow'}
          </h1>
          {resolutionData.description && (
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>
              {resolutionData.description}
            </p>
          )}
        </div>
      )}
      <div style={{
        width: 'fit-content',
        minWidth: '800px',
        height: showHeader ? 'calc(100vh - 100px)' : '1200px'
      }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={handleNodeClick}
          fitView
          fitViewOptions={{
            padding: 0.15,
            minZoom: 0.4,
            maxZoom: 2,
            includeHiddenNodes: false,
          }}
          defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        >
          <Controls />
          {!transparentBackground && (
            <Background
              variant="dots"
              gap={12}
              size={1}
            />
          )}
        </ReactFlow>
      </div>
    </div>
  );
};

export default FlowChart;
