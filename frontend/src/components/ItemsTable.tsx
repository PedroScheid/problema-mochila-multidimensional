import type { Item } from "../types";

interface Props {
  items: Item[];
  gaSelectedItems: number[];
  astarSelectedItems: number[];
  onAdd: () => void;
  onRemove: (id: number) => void;
  onUpdate: (id: number, field: keyof Item, value: string | number) => void;
}

export default function ItemsTable({
  items,
  gaSelectedItems,
  astarSelectedItems,
  onAdd,
  onRemove,
  onUpdate,
}: Props) {
  const gaSet = new Set(gaSelectedItems);
  const astarSet = new Set(astarSelectedItems);

  function getRowClass(itemIndex: number): string {
    const inGa = gaSet.has(itemIndex);
    const inAstar = astarSet.has(itemIndex);
    if (inGa && inAstar) return "row-both";
    if (inGa) return "row-ga";
    if (inAstar) return "row-astar";
    return "";
  }

  return (
    <div className="items-section">
      <div className="items-header">
        <span className="label">Itens disponíveis ({items.length})</span>
        <button className="btn btn-sm btn-primary" onClick={onAdd}>
          + Adicionar item
        </button>
      </div>

      {items.length === 0 ? (
        <div className="empty-items">
          Nenhum item. Adicione itens ou carregue um preset.
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="items-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Peso (kg)</th>
                <th>Valor (R$)</th>
                <th>Legenda</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id} className={getRowClass(idx)}>
                  <td className="col-idx">{idx + 1}</td>
                  <td>
                    <input
                      className="input-inline"
                      value={item.name}
                      onChange={(e) =>
                        onUpdate(item.id, "name", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="input-inline input-number"
                      type="number"
                      min="0.01"
                      step="0.1"
                      value={item.weight}
                      onChange={(e) =>
                        onUpdate(
                          item.id,
                          "weight",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="input-inline input-number"
                      type="number"
                      min="0.01"
                      step="10"
                      value={item.value}
                      onChange={(e) =>
                        onUpdate(
                          item.id,
                          "value",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                    />
                  </td>
                  <td>
                    {gaSet.has(idx) && astarSet.has(idx) && (
                      <span className="badge badge-both">AG + A*</span>
                    )}
                    {gaSet.has(idx) && !astarSet.has(idx) && (
                      <span className="badge badge-ga">AG</span>
                    )}
                    {!gaSet.has(idx) && astarSet.has(idx) && (
                      <span className="badge badge-astar">A*</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-remove"
                      onClick={() => onRemove(item.id)}
                      title="Remover item"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(gaSelectedItems.length > 0 || astarSelectedItems.length > 0) && (
        <div className="legend">
          <span className="legend-item">
            <span className="legend-dot dot-ga" /> AG selecionado
          </span>
          <span className="legend-item">
            <span className="legend-dot dot-astar" /> A* selecionado
          </span>
          <span className="legend-item">
            <span className="legend-dot dot-both" /> Ambos selecionaram
          </span>
        </div>
      )}
    </div>
  );
}
