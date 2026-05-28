'use client';

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@op/ui';

const daily = [
  { day: 'Seg', value: 8200 },
  { day: 'Ter', value: 10400 },
  { day: 'Qua', value: 9300 },
  { day: 'Qui', value: 12700 },
  { day: 'Sex', value: 15100 },
  { day: 'Sab', value: 7600 },
];

const products = [
  { name: 'Pao Frances', value: 42 },
  { name: 'Pao Queijo', value: 34 },
  { name: 'Coxinha', value: 29 },
  { name: 'Croissant', value: 22 },
];

export function DashboardCharts() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <h2 className="text-lg font-black text-slate-950">Vendas por dia</h2>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#B22222" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card>
        <h2 className="text-lg font-black text-slate-950">Produtos mais vendidos</h2>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={products}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#111111" radius={[12, 12, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
