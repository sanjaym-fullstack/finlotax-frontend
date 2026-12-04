'use client';

import { useEffect } from 'react';
import Button from './Button';
import { cn } from '@/utils/cn';

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
  withComment = false,
  commentLabel = 'Comment',
  commentPlaceholder = 'Add a note explaining this action…',
  commentRequired = false,
  comment = '',
  commentError,
  onCommentChange,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handler = (event) => {
      if (event.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 id="confirm-title" className="text-lg font-semibold text-slate-900">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}

        {withComment && (
          <div className="mt-4">
            <label htmlFor="confirm-comment" className="text-xs font-medium text-slate-600">
              {commentLabel}
              {commentRequired && <span className="ml-0.5 text-rose-500">*</span>}
            </label>
            <textarea
              id="confirm-comment"
              rows={3}
              value={comment}
              onChange={(event) => onCommentChange?.(event.target.value)}
              placeholder={commentPlaceholder}
              autoFocus
              className={cn(
                'mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-800 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-2',
                commentError
                  ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                  : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
              )}
            />
            {commentError ? (
              <p className="mt-1 text-xs font-medium text-rose-600">{commentError}</p>
            ) : (
              commentRequired && (
                <p className="mt-1 text-xs text-slate-500">
                  A comment is required so every change is traceable.
                </p>
              )
            )}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
