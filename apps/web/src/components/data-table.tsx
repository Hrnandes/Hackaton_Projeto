import { EmptyState } from '@op/ui';
import type * as React from 'react';

export type DataTableColumn<T> = {
  header: string;
  cell: (row: T) => React.ReactNode;
};

export function DataTable<T extends { id?: string }>({
  rows,
  columns,
  empty = 'Nenhum registro encontrado.',
}: {
  rows: T[];
  columns: DataTableColumn<T>[];
  empty?: string;
}) {
  if (!rows.length) return <EmptyState title="Sem dados" description={empty} />;
  return (
    <div className="overflow-hidden rounded-3xl border border-black/10 bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-ink text-dough">
            <tr>
              {columns.map((column) => (
                <th key={column.header} className="px-4 py-3 font-semibold">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id ?? index} className="border-b border-slate-100 last:border-0">
                {columns.map((column) => (
                  <td key={column.header} className="px-4 py-3 text-slate-700">
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
