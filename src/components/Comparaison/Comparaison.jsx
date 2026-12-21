import { Check, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './Comparaison.css';
import useComparaison from './useComparaison';

function LegendeAccessible({ payload }) {
  return (
    <ul className="comp-legend" aria-label="Légende du graphique">
      {payload.map((entry) => (
        <li key={entry.value} className="comp-legend-item">
          <span
            className="comp-legend-swatch"
            style={{ backgroundColor: entry.color }}
            aria-hidden="true"
          />
          {entry.value}
        </li>
      ))}
    </ul>
  );
}

export default function Comparaison({ budgetSolo, budgetPro }) {
  const { encart, donnees, tableaux } = useComparaison({ budgetSolo, budgetPro });

  return (
    <div>
      <div className="card">
        <h2 className="comp-title">Comparaison des budgets</h2>
        <p className="sr-only">
          Budget minimum : solo {Math.round(budgetSolo.min)} euros, professionnel{' '}
          {Math.round(budgetPro.min)} euros. Budget maximum : solo {Math.round(budgetSolo.max)}{' '}
          euros, professionnel {Math.round(budgetPro.max)} euros.
        </p>
        <div aria-hidden="true">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={donnees}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="categorie" />
              <YAxis />
              <Tooltip formatter={(value) => `${value} €`} />
              <Legend content={<LegendeAccessible />} />
              <Bar dataKey="Solo" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Professionnel" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="comp-savings">
          <p className="comp-savings-title icon">
            <encart.Icone size={16} /> {encart.titre}
          </p>
          <p className="comp-savings-detail">{encart.texte}</p>
        </div>
      </div>
      <div className="comp-tables">
        {tableaux.map((col) => (
          <div key={col.titre} className="comp-table card">
            <h3 className={`comp-table-title comp-table-title--${col.couleur}`}>{col.titre}</h3>
            <p className="comp-table-section">Avantages</p>
            <ul className="comp-advantages">
              {col.avantages.map((a) => (
                <li key={a} className="comp-item icon">
                  <Check size={14} color="#16a34a" /> {a}
                </li>
              ))}
            </ul>
            <p className="comp-table-section">Inconvénients</p>
            <ul>
              {col.inconvenients.map((i) => (
                <li key={i} className="comp-item comp-item--disadvantage icon">
                  <X size={14} color="#dc2626" /> {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
