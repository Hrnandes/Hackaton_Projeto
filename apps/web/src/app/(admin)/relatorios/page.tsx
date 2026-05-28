import { Button, Card, PageHeader, Select } from '@op/ui';
import { DateRangePicker } from '@/components/date-range-picker';

const reports = ['Vendas por periodo', 'Vendas por produto', 'Vendas por cliente', 'Vendas por vendedor', 'Clientes sem compra', 'Estoque'];

export default function RelatoriosPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Relatorios" description="Relatorios comerciais e operacionais com exportacao CSV e PDF." action={<div className="flex gap-3"><Button>Exportar CSV</Button><Button variant="secondary">Exportar PDF</Button></div>} />
      <Card className="grid gap-4 md:grid-cols-3">
        <Select>{reports.map((report) => <option key={report}>{report}</option>)}</Select>
        <DateRangePicker />
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => (
          <Card key={report}>
            <h2 className="text-lg font-black text-slate-950">{report}</h2>
            <p className="mt-2 text-sm text-slate-500">Pronto para filtros por periodo, vendedor, produto e cliente.</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
