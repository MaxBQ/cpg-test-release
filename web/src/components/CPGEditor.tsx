"use client";
import React, { useEffect, useState } from "react";
import ReactFlow, { Background, Controls, MiniMap, Panel } from "reactflow";
import "reactflow/dist/style.css";
import { useCPGGraph } from "@/hooks/useCPGGraph";
import Editor from "@monaco-editor/react";

export default function CPGEditor() {
  const {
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
  } = useCPGGraph();
  const [selectedCode, setSelectedCode] = useState<string>(
    "// Выберите узел..."
  );
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadGraph(
      "client_golang/prometheus/internal::AlmostEqualFloat64@almost_equal.go:36:1"
    );
  }, []);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    const res = await fetch(
      `/api/search?term=${encodeURIComponent(searchTerm)}`
    );
    const results = await res.json();
    if (results?.length > 0) loadGraph(results[0].id);
  };

  const onNodeClick = async (_: any, node: any) => {
    const res = await fetch(`/api/code?id=${encodeURIComponent(node.id)}`);
    const data = await res.json();
    if (data?.content) setSelectedCode(data.content);
    loadGraph(node.id);
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200">
      <div className="flex-grow relative flex flex-col">
        {/* Поиск */}
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex gap-2 z-10">
          <input
            className="bg-slate-800 border border-slate-700 px-3 py-1 rounded text-sm w-64 focus:outline-none focus:border-blue-500"
            placeholder="Имя функции + Enter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button
            onClick={handleSearch}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-1 rounded text-sm transition-colors"
          >
            Найти
          </button>
        </div>

        <div className="flex-grow relative">
          {loading && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/50">
              <span className="text-blue-400 animate-pulse">TRAVERSING...</span>
            </div>
          )}
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            fitView
          >
            <Background color="#1e293b" gap={25} />
            <Controls />
            <MiniMap nodeColor="#3b82f6" />

            {/* Кнопки навигации */}
            <Panel
              position="bottom-center"
              className="flex gap-2 bg-slate-900 p-2 rounded-lg border border-slate-700 mb-4"
            >
              <button
                onClick={goBack}
                disabled={historyIndex <= 0}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded disabled:opacity-30 text-xs"
              >
                ← Назад
              </button>
              <button
                onClick={goForward}
                disabled={historyIndex >= (history?.length || 0) - 1}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded disabled:opacity-30 text-xs"
              >
                Вперед →
              </button>
            </Panel>
          </ReactFlow>
        </div>
      </div>

      <div className="w-1/3 flex flex-col border-l border-slate-800 bg-slate-900">
        <div className="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center text-[10px] uppercase text-slate-500">
          <span>Source Viewer</span>
          <span className="text-blue-400">Go</span>
        </div>
        <div className="flex-grow overflow-hidden">
          <Editor
            height="100%"
            defaultLanguage="go"
            theme="vs-dark"
            value={selectedCode}
            options={{ readOnly: true, minimap: { enabled: false } }}
          />
        </div>
      </div>
    </div>
  );
}
