export default async function requete(url, { method = 'GET', body } = {}) {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let reponse;
  try {
    reponse = await fetch(`/api${url}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Erreur de connexion au serveur');
  }

  const data = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    throw new Error(data?.erreur || 'Erreur serveur');
  }

  return data;
}
