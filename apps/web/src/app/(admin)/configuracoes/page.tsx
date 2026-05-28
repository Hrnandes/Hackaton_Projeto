import { Card, Input, PageHeader, Select } from '@op/ui';

const sections = ['Usuarios', 'Permissoes', 'Dados da empresa', 'Integracoes', 'WhatsApp', 'Google Maps', 'OpenAI'];

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Configuracoes" description="Usuarios, RBAC, dados da empresa e chaves de integracao sem expor tokens no frontend." />
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="space-y-2">
          {sections.map((section) => (
            <button key={section} className="block w-full rounded-2xl px-3 py-2 text-left text-sm font-semibold text-slate-600 hover:bg-freezer hover:text-oven">
              {section}
            </button>
          ))}
        </Card>
        <Card className="space-y-4">
          <h2 className="text-xl font-black text-slate-950">Integracoes</h2>
          <Input placeholder="APP_URL" defaultValue="http://localhost:3000" />
          <Input placeholder="API_URL" defaultValue="http://localhost:3333" />
          <Input placeholder="Google Maps API Key" type="password" />
          <Input placeholder="WhatsApp Phone Number ID" type="password" />
          <Input placeholder="OpenAI API Key" type="password" />
          <Select defaultValue="mock">
            <option value="mock">Modo mock local</option>
            <option value="real">Modo real com credenciais</option>
          </Select>
        </Card>
      </div>
    </div>
  );
}
