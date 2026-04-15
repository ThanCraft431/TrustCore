## Gestionnaire de comptes local

Petit coffre de comptes en local avec profils separes, PIN, export JSON securise et stockage persistant via Docker.

### Fonctions

- profils locaux multiples
- PIN par profil
- comptes avec champs optionnels
- valeurs par defaut par profil
- export/import JSON securise
- stockage persistant dans un volume Docker

### Lancer

```bash
docker compose up --build
```

Puis ouvre `http://localhost:3000`.

### Persistance

Les donnees sont stockees dans le volume Docker `gestionnaire_comptes_data`.

### Fichiers utiles

- `index.html` : interface
- `app.js` : logique client
- `server.js` : serveur local
- `docker-compose.yml` : lancement Docker
