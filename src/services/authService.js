import requete from './api';

export async function connexion(email, motDePasse) {
  const data = await requete('/auth/login', {
    method: 'POST',
    body: { email, mot_de_passe: motDePasse },
  });
  localStorage.setItem('token', data.token);
}

export async function inscription(nom, email, motDePasse) {
  const data = await requete('/auth/register', {
    method: 'POST',
    body: { email, mot_de_passe: motDePasse, nom },
  });
  localStorage.setItem('token', data.token);
}
