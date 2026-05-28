'use client';

import { useState } from 'react';
import { Button, Input, Select } from '@op/ui';

export function MapPinModal() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Adicionar pin</Button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-surface p-6 shadow-soft">
            <h2 className="text-xl font-black text-slate-950">Novo pin comercial</h2>
            <div className="mt-5 grid gap-3">
              <Input placeholder="Titulo" />
              <Select>
                <option value="LEAD">Lead</option>
                <option value="CONCORRENTE">Concorrente</option>
                <option value="OPORTUNIDADE">Oportunidade</option>
                <option value="PONTO_INTERESSE">Ponto de interesse</option>
              </Select>
              <Input placeholder="Endereco ou observacao" />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={() => setOpen(false)}>Salvar pin</Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
