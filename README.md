# Simulateur de déménagement

Application web qui aide à préparer un déménagement : inventaire par pièce, volume, taille du camion, cartons, durée, budget et démarches administratives.

Projet réalisé dans le cadre du BTS SIO, option SLAM.

![Onglet Inventaire](captures/inventaire.png)

## Fonctionnalités

- **Compte utilisateur** : inscription, connexion et plusieurs déménagements par compte
- **Inventaire** : ajout de pièces, recherche parmi environ 500 objets, création d'objets personnalisés
- **Calculs** : volume, camion, nombre de personnes, cartons, durée et budget
- **Trajet** : distance et durée entre deux adresses, avec l'API de l'IGN
- **Comparaison** : budget solo ou professionnel, sous forme de graphique
- **Checklist** : 20 démarches datées selon le jour du déménagement, plus les tâches ajoutées par l'utilisateur
- **Historique** : chaque changement de date est conservé
- **Export PDF** du dossier complet
- **Confort** : mode sombre, affichage adapté au mobile, navigation au clavier et avec un lecteur d'écran

<details>
<summary>Voir les autres écrans</summary>

### Calculs

![Onglet Calculs](captures/calculs.png)

### Comparaison

![Onglet Comparaison](captures/comparaison.png)

### Checklist

![Onglet Checklist](captures/checklist.png)

</details>

## Technologies

| Partie          | Outils                                       |
| --------------- | -------------------------------------------- |
| Site            | React 19, Vite, Recharts, jsPDF              |
| API             | Node.js, Express 5, Swagger                  |
| Base de données | MySQL, Prisma 7                              |
| Sécurité        | JWT, bcrypt                                  |
| Qualité         | Vitest, ESLint, Prettier                     |
| Service externe | Géoplateforme de l'IGN (adresses et trajets) |

## Installation

### Prérequis

- Node.js (testé avec la version 24)
- MySQL sur le port 3306 (testé avec la version 9.1, fournie par WampServer)

### 1. Récupérer le projet

```bash
git clone https://github.com/Maelys-B/simulateur-demenagement.git
cd simulateur-demenagement
npm install --legacy-peer-deps
```

L'option `--legacy-peer-deps` est nécessaire : le plugin d'accessibilité d'ESLint n'accepte pas encore officiellement ESLint 10.

### 2. Créer la base

Dans MySQL :

```sql
CREATE DATABASE demenagement CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configurer l'API

Créer un fichier `server/.env` :

```env
PORT=5000
DB_HOST=localhost
DB_USER=votre_utilisateur
DB_PASSWORD=votre_mot_de_passe
DB_NAME=demenagement
JWT_SECRET=une_longue_chaine_aleatoire
FRONT_URL=http://localhost:5173
```

Le port 5000 est celui que le site utilise pour joindre l'API (voir `vite.config.js`). Ce fichier contient des secrets : il ne doit jamais être envoyé sur GitHub.

Puis installer l'API et créer les tables :

```bash
cd server
npm install
npx prisma migrate deploy
```

### 4. Lancer le projet

Dans un premier terminal, l'API :

```bash
cd server
npm run dev
```

Dans un second terminal, à la racine, le site :

```bash
npm run dev
```

- Site : <http://localhost:5173>
- Documentation de l'API : <http://localhost:5000/api-docs>

## Tests

```bash
npm run test -- --run
```

Cette commande, lancée à la racine, exécute les 48 tests : les calculs du site et l'API.

## Architecture

```
src/                 site React
├── components/      écrans et éléments d'interface
├── hooks/           données et logique partagées
├── services/        appels à l'API
└── utils/           calculs, checklist, export PDF

server/              API Express
├── routes/          adresses de l'API et documentation Swagger
├── middleware/      vérification du token, gestion des erreurs
├── controllers/     lecture de la requête, envoi de la réponse
├── services/        règles métier
├── repositories/    accès à la base avec Prisma
├── clients/         appels à l'API de l'IGN
└── prisma/          modèles et migrations
```

Une requête traverse les couches dans cet ordre : route, middleware, contrôleur, service, repository, base de données.

## Base de données

```mermaid
erDiagram
    users ||--o{ demenagements : possede
    users ||--o{ objets_personnels : cree
    demenagements ||--o{ pieces : contient
    demenagements ||--o{ checklist_items : prevoit
    demenagements ||--o{ historique_dates : garde
    pieces ||--o{ objets_inventaire : contient

    users {
        int id PK
        varchar email UK
        varchar mot_de_passe
        varchar nom
        datetime date_creation
    }
    demenagements {
        int id PK
        int user_id FK
        varchar nom
        date date_demenagement
        varchar type_profil
        int distance_km
        int duree_min
        int etage
        boolean ascenseur
        boolean parking
        int nb_personnes
        varchar formule
        boolean melanger_cartons
        datetime date_creation
    }
    pieces {
        int id PK
        int demenagement_id FK
        varchar nom
    }
    objets_inventaire {
        int id PK
        int piece_id FK
        varchar nom
        decimal volume
        int quantite
        varchar type
        varchar carton
    }
    objets_personnels {
        int id PK
        int user_id FK
        varchar nom
        decimal volume
        varchar type
        varchar carton
    }
    checklist_items {
        int id PK
        int demenagement_id FK
        varchar titre
        text description
        date date_limite
        varchar type
        boolean complete
    }
    historique_dates {
        int id PK
        int demenagement_id FK
        date ancienne_date
        date nouvelle_date
        datetime date_modification
    }
```

La table `historique_dates` est remplie par un trigger MySQL à chaque changement de date. Les liens entre les tables et les suppressions en cascade sont gérés par Prisma (`relationMode = "prisma"`).
