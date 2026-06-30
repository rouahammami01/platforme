import { TrendingUp, Users, BookOpen, Award } from 'lucide-react';

function BarChart({ data }: { data: { label: string; value: number; color?: string }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-2 h-40">
      {data.map((d) => (
        <div key={d.label} className="flex-1 flex flex-col items-center gap-1.5">
          <span className="text-xs font-semibold text-primary-800">{d.value}</span>
          <div
            className="w-full rounded-t-lg transition-all duration-700"
            style={{ height: `${(d.value / max) * 100}%`, backgroundColor: d.color || '#163A5F' }}
          />
          <span className="text-xs text-neutral-400 truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function LineChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value));
  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * 280 + 10,
    y: 80 - ((d.value - min) / (max - min + 1)) * 60,
  }));
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

  return (
    <div>
      <svg viewBox="0 0 300 100" className="w-full h-32">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#163A5F" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#163A5F" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`${path} L${points[points.length - 1].x},95 L${points[0].x},95 Z`}
          fill="url(#lineGrad)"
        />
        <path d={path} fill="none" stroke="#163A5F" strokeWidth="2" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#163A5F" />
        ))}
      </svg>
      <div className="flex justify-between text-xs text-neutral-400 mt-1 px-2">
        {data.map((d) => <span key={d.label}>{d.label}</span>)}
      </div>
    </div>
  );
}

const deptStats = [
  { dept: 'Génie Logiciel', total: 45, completed: 35, ongoing: 8, pending: 2 },
  { dept: 'Intelligence Artificielle', total: 41, completed: 30, ongoing: 9, pending: 2 },
  { dept: 'Systèmes d\'Information', total: 38, completed: 28, ongoing: 7, pending: 3 },
  { dept: 'Réseaux & Télécoms', total: 32, completed: 22, ongoing: 8, pending: 2 },
  { dept: 'Sécurité Informatique', total: 27, completed: 18, ongoing: 6, pending: 3 },
  { dept: 'Architecture Systèmes', total: 23, completed: 15, ongoing: 5, pending: 3 },
];

export default function AdminStats() {
  return (
    <div className="flex-1 p-6 lg:p-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="section-title">Statistiques & Analyses</h1>
        <p className="text-neutral-500 mt-1 text-sm">Vue analytique — Année universitaire 2023-2024</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Taux de validation', value: '94%', icon: <Award size={20} />, sub: '+2% vs l\'an dernier', color: 'bg-emerald-600' },
          { label: 'Projets complétés', value: '148', icon: <BookOpen size={20} />, sub: 'Sur 206 total', color: 'bg-primary-800' },
          { label: 'Étudiants actifs', value: '206', icon: <Users size={20} />, sub: '3ème et Master', color: 'bg-blue-600' },
          { label: 'Note moyenne', value: '14.8', icon: <TrendingUp size={20} />, sub: '/20 promoton 2024', color: 'bg-amber-500' },
        ].map((kpi) => (
          <div key={kpi.label} className="card">
            <div className={`w-11 h-11 rounded-xl ${kpi.color} text-white flex items-center justify-center mb-3`}>
              {kpi.icon}
            </div>
            <div className="text-2xl font-bold text-primary-800">{kpi.value}</div>
            <div className="text-sm font-medium text-neutral-700 mt-0.5">{kpi.label}</div>
            <div className="text-xs text-neutral-400 mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-base font-semibold text-primary-800 mb-1">Soutenances par mois</h2>
          <p className="text-xs text-neutral-400 mb-4">Nombre de soutenances planifiées/réalisées</p>
          <BarChart
            data={[
              { label: 'Jan', value: 8 },
              { label: 'Fév', value: 12 },
              { label: 'Mar', value: 15 },
              { label: 'Avr', value: 20 },
              { label: 'Mai', value: 18 },
              { label: 'Juin', value: 45, color: '#D8CFB8' },
            ]}
          />
        </div>

        <div className="card">
          <h2 className="text-base font-semibold text-primary-800 mb-1">Évolution des inscriptions</h2>
          <p className="text-xs text-neutral-400 mb-4">Nombre d'étudiants inscrits en PFE/PFA</p>
          <LineChart
            data={[
              { label: '2019', value: 152 },
              { label: '2020', value: 168 },
              { label: '2021', value: 175 },
              { label: '2022', value: 190 },
              { label: '2023', value: 206 },
            ]}
          />
        </div>
      </div>

      {/* Department breakdown */}
      <div className="card overflow-hidden p-0">
        <div className="p-6 border-b border-neutral-100">
          <h2 className="text-base font-semibold text-primary-800">Statistiques par département</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-100">
              <tr>
                <th className="table-header text-left">Département</th>
                <th className="table-header text-center">Total projets</th>
                <th className="table-header text-center">Complétés</th>
                <th className="table-header text-center">En cours</th>
                <th className="table-header text-center">En attente</th>
                <th className="table-header text-left">Progression</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {deptStats.map((d) => (
                <tr key={d.dept} className="hover:bg-neutral-50 transition-colors">
                  <td className="table-cell font-medium text-primary-800">{d.dept}</td>
                  <td className="table-cell text-center">
                    <span className="badge badge-neutral">{d.total}</span>
                  </td>
                  <td className="table-cell text-center">
                    <span className="badge badge-success">{d.completed}</span>
                  </td>
                  <td className="table-cell text-center">
                    <span className="badge badge-info">{d.ongoing}</span>
                  </td>
                  <td className="table-cell text-center">
                    <span className="badge badge-warning">{d.pending}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2 min-w-[120px]">
                      <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-800 rounded-full"
                          style={{ width: `${(d.completed / d.total) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-primary-800">
                        {Math.round((d.completed / d.total) * 100)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes distribution */}
      <div className="card">
        <h2 className="text-base font-semibold text-primary-800 mb-4">Distribution des notes — Promotion 2024</h2>
        <div className="grid grid-cols-5 gap-3">
          {[
            { range: '0-9', count: 8, color: 'bg-red-400' },
            { range: '10-11', count: 15, color: 'bg-orange-400' },
            { range: '12-13', count: 32, color: 'bg-amber-400' },
            { range: '14-15', count: 58, color: 'bg-primary-800' },
            { range: '16-20', count: 43, color: 'bg-emerald-500' },
          ].map((d) => (
            <div key={d.range} className="text-center">
              <div className="text-2xl font-bold text-primary-800 mb-2">{d.count}</div>
              <div className={`h-4 ${d.color} rounded-lg mb-2`} />
              <div className="text-xs text-neutral-500">{d.range}/20</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
