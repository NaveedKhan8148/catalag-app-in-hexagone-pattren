// ============================================================
// PRODUCT TABLE
// ============================================================

import type { Product, Category } from '../types.ts';

const CATEGORY_COLORS: Record<Category, string> = {
  FOOD:     '#e8f5e9',
  BEVERAGE: '#e3f2fd',
  BAKERY:   '#fff3e0',
  DAIRY:    '#f3e5f5',
  PRODUCE:  '#e8f5e9',
  MEAT:     '#fce4ec',
  FROZEN:   '#e1f5fe',
  SNACKS:   '#fffde7',
  OTHER:    '#f5f5f5',
};

const CATEGORY_TEXT: Record<Category, string> = {
  FOOD:     '#2e7d32',
  BEVERAGE: '#1565c0',
  BAKERY:   '#e65100',
  DAIRY:    '#6a1b9a',
  PRODUCE:  '#2e7d32',
  MEAT:     '#880e4f',
  FROZEN:   '#01579b',
  SNACKS:   '#f57f17',
  OTHER:    '#424242',
};

function Badge({ label }: { label: Category }) {
  return (
    <span
      className="badge"
      style={{
        background: CATEGORY_COLORS[label],
        color:      CATEGORY_TEXT[label],
      }}
    >
      {label}
    </span>
  );
}

function SkeletonRow() {
  return (
    <tr className="skeleton-row">
      {([180, 80, 60, 90, 100] as const).map((w, i) => (
        <td key={i}><div className="skeleton" style={{ width: w }} /></td>
      ))}
    </tr>
  );
}

interface ProductTableProps {
  products: Product[];
  loading: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductTable({ products, loading, onEdit, onDelete }: ProductTableProps) {
  if (loading) {
    return (
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th><th>Price</th><th>Unit</th><th>Category</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
          </tbody>
        </table>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">◈</span>
        <p>No products yet</p>
        <p className="empty-sub">Click "New product" to add your first item.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Price</th>
            <th>Unit</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id} className="table-row">
              <td>
                <div className="product-name">{p.name}</div>
                {p.description && <div className="product-desc">{p.description}</div>}
              </td>
              <td className="price-cell">
                <span className="price">{p.pricePerUnit.toFixed(2)}</span>
              </td>
              <td>
                <span className="unit-tag">{p.unit}</span>
              </td>
              <td>
                <Badge label={p.category} />
              </td>
              <td>
                <div className="action-group">
                  <button className="btn btn-sm btn-ghost"        onClick={() => onEdit(p)}>Edit</button>
                  <button className="btn btn-sm btn-danger-ghost" onClick={() => onDelete(p)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
