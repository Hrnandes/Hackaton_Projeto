'use client';

import { useState } from 'react';
import { Button } from '@op/ui';

export function ConfirmDialog({
  label,
  title,
  onConfirm,
}: {
  label: string;
  title: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-soft">
            <h2 className="text-xl font-black text-slate-950">{title}</h2>
            <p className="mt-2 text-sm text-slate-500">Esta acao e critica e sera registrada em auditoria.</p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Voltar
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  onConfirm();
                  setOpen(false);
                }}
              >
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
