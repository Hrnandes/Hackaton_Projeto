import { Button, Card, Input } from '@op/ui';

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <Card className="w-full max-w-md overflow-hidden p-8 shadow-soft">
        <div className="mb-8">
          <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-ink text-xl font-black text-dough">
            OP
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Entrar</h1>
          <p className="mt-2 text-sm text-slate-500">
            Acesse o painel administrativo da operacao comercial.
          </p>
        </div>
        <form className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Email
            <Input className="mt-2" type="email" placeholder="admin@op.local" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Senha
            <Input className="mt-2" type="password" placeholder="Sua senha" />
          </label>
          <Button className="w-full" type="submit">
            Entrar no dashboard
          </Button>
          <a className="block text-center text-sm font-semibold text-oven" href="#">
            Recuperar senha
          </a>
        </form>
      </Card>
    </main>
  );
}
