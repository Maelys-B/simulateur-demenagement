import { Scale, TrendingDown, TrendingUp } from 'lucide-react';

export default function useComparaison({ budgetSolo, budgetPro }) {
  const economie = Math.round(budgetPro.min - budgetSolo.min);

  let encart;
  if (economie > 0) {
    encart = {
      Icone: TrendingUp,
      titre: `Économie potentielle : ${economie} €`,
      texte: `En choisissant un déménagement solo, vous pourriez économiser jusqu'à ${economie}€, mais cela nécessitera plus de temps et d'efforts de votre part.`,
    };
  } else if (economie < 0) {
    const surcout = Math.abs(economie);
    encart = {
      Icone: TrendingDown,
      titre: `Surcoût professionnel : ${surcout} €`,
      texte: `Le service professionnel vous coûtera ${surcout}€ de plus, mais vous bénéficierez d'une prestation complète et sécurisée.`,
    };
  } else {
    encart = {
      Icone: Scale,
      titre: 'Budgets équivalents',
      texte:
        "Les deux options ont un coût similaire. Le choix dépend alors de votre temps disponible et de votre préférence pour le confort ou l'autonomie.",
    };
  }

  const donnees = [
    {
      categorie: 'Budget min',
      Solo: Math.round(budgetSolo.min),
      Professionnel: Math.round(budgetPro.min),
    },
    {
      categorie: 'Budget max',
      Solo: Math.round(budgetSolo.max),
      Professionnel: Math.round(budgetPro.max),
    },
  ];

  const tableaux = [
    {
      titre: 'Déménagement solo',
      couleur: 'blue',
      avantages: ['Coût moins élevé', 'Flexibilité des horaires', 'Contrôle total du déménagement'],
      inconvenients: [
        'Effort physique important',
        'Risque de casse plus élevé',
        'Temps de préparation long',
        "Besoin d'organiser aide extérieure",
      ],
    },
    {
      titre: 'Déménagement professionnel',
      couleur: 'green',
      avantages: [
        "Rapidité d'exécution",
        'Assurance en cas de casse',
        'Équipement professionnel fourni',
        'Expérience et efficacité',
        'Moins de stress',
      ],
      inconvenients: [
        'Coût plus élevé',
        'Dépendance aux horaires du prestataire',
        "Besoin de réserver à l'avance",
      ],
    },
  ];

  return {
    encart,
    donnees,
    tableaux,
  };
}
