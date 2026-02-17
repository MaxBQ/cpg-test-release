import { useState, useCallback } from "react";
import { useNodesState, useEdgesState } from "reactflow";
import dagre from "@dagrejs/dagre";

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 172;
const nodeHeight = 36;

const getLayoutedElements = (nodes: any[], edges: any[]) => {
  dagreGraph.setGraph({ rankdir: "LR" }); // LR = Left to Right (удобно для кода)

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  return nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });
};
export const useCPGGraph = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const loadGraph = useCallback(
    async (nodeId: string, isNavigating = false) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/graph?id=${encodeURIComponent(nodeId)}`);
        const data = await res.json();

        if (data.nodes && data.edges) {
          // 1. Создаем сырые узлы и ребра
          const rawNodes = data.nodes.map((n: any) => ({
            id: n.id,
            data: { label: n.name },
            style: {
              background: n.id === nodeId ? "#2563eb" : "#1e293b",
              color: "#fff",
              border: "1px solid #3b82f6",
              width: nodeWidth,
            },
          }));

          const rawEdges = data.edges.map((e: any, idx: number) => ({
            ...e,
            id: `e-${e.source}-${e.target}-${idx}`,
            animated: true,
            style: { stroke: "#3b82f6" },
          }));

          // 2. ПРОГОНЯЕМ ЧЕРЕЗ DAGRE (Твой код!)
          const layoutedNodes = getLayoutedElements(rawNodes, rawEdges);

          setNodes(layoutedNodes);
          setEdges(rawEdges);

          if (!isNavigating) {
            const newHistory = history.slice(0, historyIndex + 1);
            newHistory.push(nodeId);
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [history, historyIndex, setNodes, setEdges]
  );

  const goBack = () => {
    if (historyIndex > 0) {
      const prevId = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      loadGraph(prevId, true);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const nextId = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      loadGraph(nextId, true);
    }
  };

  return {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    loadGraph,
    loading,
    history,
    historyIndex,
    goBack,
    goForward,
  };
};
