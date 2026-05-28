import Link from 'next/link';
import {
  Bot,
  Building2,
  ChartNoAxesCombined,
  ClipboardList,
  LayoutDashboard,
  Map,
  MessageCircle,
  Package,
  Route,
  Settings,
  Users,
  Warehouse,
} from 'lucide-react';

const nav = [
  ['Dashboard', '/dashboard', LayoutDashboard],
  ['Clientes', '/clientes', Building2],
  ['Produtos', '/produtos', Package],
  ['Estoque', '/estoque', Warehouse],
  ['Pedidos', '/pedidos', ClipboardList],
  ['Vendedores', '/vendedores', Users],
  ['Mapa', '/mapa', Map],
  ['Rotas', '/rotas', Route],
  ['WhatsApp', '/whatsapp', MessageCircle],
  ['IA', '/ia', Bot],
  ['Relatorios', '/relatorios', ChartNoAxesCombined],
  ['Configuracoes', '/configuracoes', Settings],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen commercial-grid">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-oven/10 bg-dough/90 p-5 shadow-soft backdrop-blur-xl lg:block">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lg font-black text-dough">
            OP
          </div>
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-slate-950">
              Distribuidora
            </p>
            <p className="text-xs text-slate-500">Paes e salgados congelados</p>
          </div>
        </Link>
        <nav className="mt-8 space-y-1">
          {nav.map(([label, href, Icon]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-oven hover:text-white"
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-oven/10 bg-dough/80 px-4 py-3 backdrop-blur-xl lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-oven">
                Operacao comercial
              </p>
              <p className="text-sm text-slate-500">Timezone America/Sao_Paulo, moeda BRL.</p>
            </div>
            <div className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-dough">
              admin@op.local
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
