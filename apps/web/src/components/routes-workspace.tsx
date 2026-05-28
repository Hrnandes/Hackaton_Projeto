'use client';

import { useMemo, useState } from 'react';
import { Button, Card, Input, PageHeader } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { StatusBadge } from '@/components/status-badge';

type RouteStop = { id?: string };

export type RouteRow = {
  id: string;
  name: string;
  date: string;
  status?: string;
  seller?: { name?: string | null } | null;
  stops?: RouteStop[];
  validationMessage?: string;
};

type RouteDraft = {
  name: string;
  date: string;
  sellerName: string;
  stopCount: number;
};

const emptyDraft: RouteDraft = {
  name: '',
  date: new Date().toISOString().slice(0, 10),
  sellerName: '',
  stopCount: 1,
};

export function RoutesWorkspace({ initialRoutes }: { initialRoutes: RouteRow[] }) {
  const [routes, setRoutes] = useState(initialRoutes);
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);

  const validationSummary = useMemo(() => {
    const validated = routes.filter((route) => route.status === 'VALIDATED').length;
    const invalid = routes.filter((route) => route.status === 'INVALID').length;
    return { validated, invalid };
  }, [routes]);

  function addRoute() {
    if (!draft.name.trim() || !draft.sellerName.trim() || !draft.date) return;
    setRoutes((current) => [
      {
        id: `local-route-${Date.now()}`,
        name: draft.name.trim(),
        date: new Date(draft.date).toISOString(),
        status: 'PLANNED',
        seller: { name: draft.sellerName.trim() },
        stops: Array.from({ length: Math.max(0, Number(draft.stopCount || 0)) }, (_, index) => ({
          id: `local-stop-${index + 1}`,
        })),
      },
      ...current,
    ]);
    setDraft(emptyDraft);
    setShowForm(false);
  }

  function validateRoute(route: RouteRow): RouteRow {
    const hasName = Boolean(route.name?.trim());
    const hasDate = !Number.isNaN(new Date(route.date).getTime());
    const hasSeller = Boolean(route.seller?.name?.trim());
    const hasStops = (route.stops?.length ?? 0) > 0;
    const valid = hasName && hasDate && hasSeller && hasStops;
    return {
      ...route,
      status: valid ? 'VALIDATED' : 'INVALID',
      validationMessage: valid
        ? 'Rota pronta para uso local.'
        : 'Revise nome, data, vendedor e paradas.',
    };
  }

  function validateOne(id: string) {
    setRoutes((current) =>
      current.map((route) => (route.id === id ? validateRoute(route) : route)),
    );
  }

  function validateAll() {
    setRoutes((current) => current.map(validateRoute));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rotas"
        description="Crie rotas por vendedor, ordene paradas e acompanhe o status."
        action={
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={validateAll}>
              Validar rotas
            </Button>
            <Button
              type="button"
              onClick={() => setShowForm((open) => !open)}
              aria-expanded={showForm}
            >
              Nova rota
            </Button>
          </div>
        }
      />
      <Card className="flex flex-wrap gap-4 text-sm text-slate-600">
        <span>
          Validadas: <strong className="text-slate-950">{validationSummary.validated}</strong>
        </span>
        <span>
          Com pendencia: <strong className="text-slate-950">{validationSummary.invalid}</strong>
        </span>
        <span>
          Total: <strong className="text-slate-950">{routes.length}</strong>
        </span>
      </Card>
      {showForm ? (
        <Card>
          <h2 className="mb-4 text-xl font-black text-slate-950">Nova rota local</h2>
          <div className="grid gap-3 md:grid-cols-[1fr_160px_1fr_140px_auto]">
            <Input
              placeholder="Nome da rota"
              value={draft.name}
              onChange={(event) =>
                setDraft((current) => ({ ...current, name: event.target.value }))
              }
            />
            <Input
              type="date"
              value={draft.date}
              onChange={(event) =>
                setDraft((current) => ({ ...current, date: event.target.value }))
              }
            />
            <Input
              placeholder="Vendedor"
              value={draft.sellerName}
              onChange={(event) =>
                setDraft((current) => ({ ...current, sellerName: event.target.value }))
              }
            />
            <Input
              type="number"
              min={0}
              placeholder="Paradas"
              value={draft.stopCount}
              onChange={(event) =>
                setDraft((current) => ({ ...current, stopCount: Number(event.target.value || 0) }))
              }
            />
            <Button type="button" onClick={addRoute}>
              Salvar
            </Button>
          </div>
        </Card>
      ) : null}
      <DataTable
        rows={routes}
        columns={[
          {
            header: 'Rota',
            cell: (row) => <span className="font-bold text-slate-950">{row.name}</span>,
          },
          { header: 'Data', cell: (row) => new Date(row.date).toLocaleDateString('pt-BR') },
          { header: 'Vendedor', cell: (row) => row.seller?.name ?? '-' },
          { header: 'Paradas', cell: (row) => row.stops?.length ?? 0 },
          { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
          { header: 'Validacao', cell: (row) => row.validationMessage ?? '-' },
          {
            header: 'Acoes',
            cell: (row) => (
              <Button type="button" variant="ghost" onClick={() => validateOne(row.id)}>
                Validar
              </Button>
            ),
          },
        ]}
      />
      <Card>
        <h2 className="text-xl font-black text-slate-950">Visualizacao no mapa</h2>
        <p className="mt-2 text-sm text-slate-500">
          A rota selecionada pode ser aberta no mapa comercial ou no Google Maps externo.
        </p>
      </Card>
    </div>
  );
}
