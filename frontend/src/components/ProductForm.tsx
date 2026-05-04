// ============================================================
// PRODUCT FORM — used for both Create and Edit
// ============================================================

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import type { Product, CreateProductInput, Unit, Category } from '../types.ts';
import { UNITS, CATEGORIES } from '../types.ts';

type FormState = {
  name:         string;
  pricePerUnit: string;   // string in the form, number when submitted
  unit:         Unit;
  category:     Category;
  description:  string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

interface ProductFormProps {
  initial?: Product;
  onSubmit: (data: CreateProductInput) => void;
  onCancel: () => void;
  saving?: boolean;
}

export function ProductForm({ initial, onSubmit, onCancel, saving = false }: ProductFormProps) {
  const [form, setForm] = useState<FormState>({
    name:         initial?.name                        ?? '',
    pricePerUnit: initial?.pricePerUnit.toString()     ?? '',
    unit:         initial?.unit                        ?? 'ITEM',
    category:     initial?.category                    ?? 'FOOD',
    description:  initial?.description                 ?? '',
  });

  const [errors, setErrors] = useState<FormErrors>({});

  function setField<K extends keyof FormState>(key: K) {
    return (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm(f => ({ ...f, [key]: e.target.value }));
      if (errors[key]) setErrors(err => ({ ...err, [key]: undefined }));
    };
  }

  function validate(): FormErrors {
    const e: FormErrors = {};
    if (!form.name.trim())                      e.name = 'Name is required';
    if (form.name.trim().length > 120)          e.name = 'Max 120 characters';
    if (form.pricePerUnit === '')               e.pricePerUnit = 'Price is required';
    if (Number.isNaN(Number(form.pricePerUnit))) e.pricePerUnit = 'Must be a number';
    if (Number(form.pricePerUnit) < 0)          e.pricePerUnit = 'Cannot be negative';
    return e;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    onSubmit({
      name:         form.name.trim(),
      pricePerUnit: Number(form.pricePerUnit),
      unit:         form.unit,
      category:     form.category,
      description:  form.description.trim(),
    });
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>

      {/* Name */}
      <div className={`field ${errors.name ? 'field-error' : ''}`}>
        <label className="field-label">
          Product name <span className="required">*</span>
        </label>
        <input
          className="field-input"
          type="text"
          value={form.name}
          onChange={setField('name')}
          placeholder="e.g. Sourdough Bread"
          maxLength={120}
          autoFocus
        />
        {errors.name && <span className="field-msg">{errors.name}</span>}
      </div>

      {/* Price + Unit */}
      <div className="field-row">
        <div className={`field ${errors.pricePerUnit ? 'field-error' : ''}`} style={{ flex: 1 }}>
          <label className="field-label">
            Price per unit <span className="required">*</span>
          </label>
          <input
            className="field-input"
            type="number"
            min="0"
            step="0.01"
            value={form.pricePerUnit}
            onChange={setField('pricePerUnit')}
            placeholder="0.00"
          />
          {errors.pricePerUnit && <span className="field-msg">{errors.pricePerUnit}</span>}
        </div>

        <div className="field" style={{ flex: 1 }}>
          <label className="field-label">
            Unit <span className="required">*</span>
          </label>
          <select
            className="field-input field-select"
            value={form.unit}
            onChange={setField('unit')}
          >
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      {/* Category */}
      <div className="field">
        <label className="field-label">
          Category <span className="required">*</span>
        </label>
        <select
          className="field-input field-select"
          value={form.category}
          onChange={setField('category')}
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Description */}
      <div className="field">
        <label className="field-label">
          Description <span className="optional">(optional)</span>
        </label>
        <input
          className="field-input"
          type="text"
          value={form.description}
          onChange={setField('description')}
          placeholder="Short description…"
          maxLength={240}
        />
      </div>

      {/* Actions */}
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Create product'}
        </button>
      </div>

    </form>
  );
}
