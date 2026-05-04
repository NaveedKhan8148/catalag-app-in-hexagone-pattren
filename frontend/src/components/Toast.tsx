// ============================================================
// TOAST NOTIFICATION
// ============================================================

interface ToastProps {
  message: string;
  type?: 'success' | 'error';
}

export function Toast({ message, type = 'success' }: ToastProps) {
  return (
    <div className={`toast toast-${type}`}>
      <span className="toast-icon">{type === 'success' ? '✓' : '⚠'}</span>
      {message}
    </div>
  );
}
