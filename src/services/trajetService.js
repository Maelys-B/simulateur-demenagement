import requete from './api';

export function suggererAdresses(texte) {
  return requete('/trajets/adresses', { method: 'POST', body: { texte } });
}

export function calculer(depart, arrivee) {
  return requete('/trajets', { method: 'POST', body: { depart, arrivee } });
}
