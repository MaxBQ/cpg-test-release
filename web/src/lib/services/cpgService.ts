import db, { query, queryOne } from "../db";

export interface CPGNode {
  id: string;
  name: string;
  kind: string;
  file: string;
  package?: string;
}

export interface CPGEdge {
  source: string;
  target: string;
  kind: string;
}

export const cpgService = {
  // 1. Полноценный поиск (заменяет твой старый searchFunctions)
  // Используем логику из symbol_index, которую мы видели в схеме
  searchFunctions: (term: string) => {
    return query<CPGNode>(
      `SELECT id, name, kind, file, package 
       FROM nodes 
       WHERE (kind = 'function' OR kind = 'func') AND name LIKE ? 
       LIMIT 10`,
      [`%${term}%`]
    );
  },

  // 2. Правильная окрестность (Neighborhood)
  // Используем UNION ALL из таблицы queries для точности
  getFunctionNeighborhood: (nodeId: string) => {
    const neighborhood = query<{
      direction: string;
      id: string;
      name: string;
      kind: string;
      file: string;
    }>(
      `SELECT 'caller' AS direction, n.id, n.name, n.kind, n.file
       FROM edges e JOIN nodes n ON n.id = e.source
       WHERE e.target = ? AND e.kind = 'call'
       UNION ALL
       SELECT 'callee' AS direction, n.id, n.name, n.kind, n.file
       FROM edges e JOIN nodes n ON n.id = e.target
       WHERE e.source = ? AND e.kind = 'call'`,
      [nodeId, nodeId]
    );

    const nodes: CPGNode[] = [];
    const edges: CPGEdge[] = [];

    // Добавляем центральный узел
    const centerNode = queryOne<CPGNode>(
      "SELECT id, name, kind, file FROM nodes WHERE id = ?",
      [nodeId]
    );
    if (centerNode) nodes.push(centerNode);

    neighborhood.forEach((row) => {
      if (!nodes.find((n) => n.id === row.id)) {
        nodes.push({
          id: row.id,
          name: row.name,
          kind: row.kind,
          file: row.file,
        });
      }
      edges.push({
        source: row.direction === "caller" ? row.id : nodeId,
        target: row.direction === "caller" ? nodeId : row.id,
        kind: "call",
      });
    });

    return { nodes, edges };
  },

  // 3. Получение кода (Source Viewer)
  getSourceCode: (nodeId: string) => {
    // В схеме таблица sources имеет колонку content и path (или file)
    return queryOne<{ content: string; line: number; file: string }>(
      `SELECT s.content, n.line, n.file
       FROM nodes n
       JOIN sources s ON n.file = s.file
       WHERE n.id = ?`,
      [nodeId]
    );
  },
};
