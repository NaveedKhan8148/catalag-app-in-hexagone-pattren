// ============================================================
// APP — root component, owns view switching
// ============================================================

import { useState } from 'react';
import type { Product } from './types.ts';
import { useCatalog } from './hooks/useCatalog.ts';
import { ProductForm } from './components/ProductForm.tsx';
import { ProductTable } from './components/ProductTable.tsx';
import { Toast } from './components/Toast.tsx';
import './styles.css';

type View = 'list' | 'create' | 'edit';

interface ToastState {
  msg: string;
  type: 'success' | 'error';
}

export default function App() {
  const catalog               = useCatalog();
  const [view, setView]       = useState<View>('list');
  const [editing, setEditing] = useState<Product | null>(null);
  const [toast, setToast]     = useState<ToastState | null>(null);

  function showToast(msg: string, type: ToastState['type'] = 'success'): void {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleCreate(data: Parameters<typeof catalog.createProduct>[0]) {
    const result = await catalog.createProduct(data);
    if (result.success) {
      showToast('Product created');
      setView('list');
    } else {
      showToast(result.message ?? 'Create failed', 'error');
    }
  }

  async function handleUpdate(data: Parameters<typeof catalog.updateProduct>[1]) {
    if (!editing) return;
    const result = await catalog.updateProduct(editing.id, data);
    if (result.success) {
      showToast('Product updated');
      setEditing(null);
      setView('list');
    } else {
      showToast(result.message ?? 'Update failed', 'error');
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    const result = await catalog.deleteProduct(product.id);
    if (result.success) showToast('Product deleted');
    else showToast('Delete failed', 'error');
  }

  function handleEdit(product: Product): void {
    setEditing(product);
    setView('edit');
  }

  function handleCancel(): void {
    setEditing(null);
    setView('list');
    catalog.clearError();
  }

  return (
    <div className="app">

      {/* ── Header ─────────────────────────── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-mark">◈</span>
            <span className="logo-text">CATALOG</span>
            <span className="logo-sub">/ {catalog.orgId}</span>
          </div>
          <div className="header-meta">
            <span className="item-count">{catalog.products.length} items</span>
          </div>
        </div>
      </header>

      {/* ── Content ────────────────────────── */}
      <main className="main">

        {catalog.error && (
          <div className="error-banner" onClick={catalog.clearError}>
            <span>⚠ {catalog.error}</span>
            <span className="dismiss">dismiss ×</span>
          </div>
        )}

        {view === 'list' && (
          <>
            <div className="toolbar">
              <h1 className="page-title">Products</h1>
              <button className="btn btn-primary" onClick={() => setView('create')}>
                + New product
              </button>
            </div>
            <ProductTable
              products={catalog.products}
              loading={catalog.loading}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </>
        )}

        {view === 'create' && (
          <div className="form-page">
            <div className="form-header">
              <button className="btn-back" onClick={handleCancel}>← Back</button>
              <h1 className="page-title">New product</h1>
            </div>
            <ProductForm
              onSubmit={handleCreate}
              onCancel={handleCancel}
              saving={catalog.saving}
            />
          </div>
        )}

        {view === 'edit' && editing && (
          <div className="form-page">
            <div className="form-header">
              <button className="btn-back" onClick={handleCancel}>← Back</button>
              <h1 className="page-title">Edit: {editing.name}</h1>
            </div>
            <ProductForm
              initial={editing}
              onSubmit={handleUpdate}
              onCancel={handleCancel}
              saving={catalog.saving}
            />
          </div>
        )}

      </main>

      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
}
