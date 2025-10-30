cd ~/Dev/veille-benchmark

# Créer le fichier Markdown de documentation
cat > DOCUMENTATION.md << 'EOF'
# Documentation - Système de Veille Technologique

**Version:** 1.0  
**Date:** 30 octobre 2025  
**Auteur:** Grégory

---

## Vue d'ensemble

Ce système permet de créer des flux RSS personnalisés à partir de sites web qui n'offrent pas de flux RSS natif, et de les agréger dans FreshRSS pour une veille technologique centralisée.

### Architecture
```
┌─────────────────┐
│   Navigateur    │
│  (localhost)    │
└────────┬────────┘
         │
    ┌────┴──────────────────────────┐
    │                               │
┌───▼────────┐              ┌──────▼──────┐
│  FreshRSS  │              │ RSS Scraper │
│   :8080    │◄─────────────┤    :3001    │
└────────────┘              └─────────────┘
         │                          │
         │                    ┌─────▼──────┐
         │                    │ TechCrunch │
         │                    │   (web)    │
         │                    └────────────┘
    ┌────▼─────┐
    │  Redis   │
    │  (cache) │
    └──────────┘
```

---

## Composants

### 1. RSS Scraper (Node.js)

**Rôle:** Scraper personnalisé qui génère des flux RSS à partir de sites web.

**Technologies:**
- Express.js (serveur HTTP)
- Axios (requêtes HTTP)
- Cheerio (parsing HTML)
- RSS (génération de flux RSS)

**Port:** 3001

### 2. FreshRSS

**Rôle:** Agrégateur de flux RSS avec interface web.

**Technologies:** PHP, SQLite/MySQL

**Port:** 8080

### 3. RSSHub

**Rôle:** Hub de flux RSS pour des milliers de sites pré-configurés.

**Port:** 1200

### 4. Redis

**Rôle:** Cache pour améliorer les performances.

**Port:** 6379 (interne)

---

## Structure du projet
```
veille-benchmark/
├── docker-compose.yml          # Orchestration des services
├── DOCUMENTATION.md            # Ce fichier
└── rss-scraper/               # Scraper personnalisé
    ├── Dockerfile             # Image Docker du scraper
    ├── package.json           # Dépendances Node.js
    └── server.js              # Code du serveur
```

---

## Code expliqué

### docker-compose.yml
```yaml
services:
  rss-scraper:
    build: ./rss-scraper
    restart: always
    ports:
      - "3001:3001"
    networks:
      - veille-network
```

**Explication:**
- `build: ./rss-scraper` : Construit l'image depuis le dossier local
- `ports: "3001:3001"` : Expose le port 3001 vers l'extérieur
- `networks` : Permet la communication entre conteneurs

---

### server.js - Scraper RSS

#### 1. Imports et configuration
```javascript
const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const RSS = require('rss');

const app = express();
const PORT = 3001;
```

**Rôle:**
- `express` : Framework web pour créer le serveur HTTP
- `axios` : Client HTTP pour télécharger les pages web
- `cheerio` : Parser HTML (comme jQuery côté serveur)
- `RSS` : Bibliothèque pour générer des flux RSS valides

---

#### 2. Route principale
```javascript
app.get('/techcrunch')
```

**Explication:**
- Crée un endpoint HTTP GET sur `/techcrunch`
- `async` permet d'utiliser `await` pour les opérations asynchrones

---

#### 3. Téléchargement de la page
```javascript
const { data } = await axios.get('https://techcrunch.com/', {
    headers: {
        'User-Agent': 'Mozilla/5.0...'
    }
});
```

**Pourquoi le User-Agent ?**
- Certains sites bloquent les requêtes sans User-Agent
- On se fait passer pour un navigateur classique

---

#### 4. Parsing HTML avec Cheerio
```javascript
const $ = cheerio.load(data);
```

**Explication:**
- Charge le HTML dans Cheerio
- `$` fonctionne comme jQuery pour sélectionner des éléments

---

#### 5. Création du flux RSS
```javascript
const feed = new RSS({
    title: 'TechCrunch - Custom Feed',
    description: 'Latest articles from TechCrunch',
    feed_url: 'http://localhost:3001/techcrunch',
    site_url: 'https://techcrunch.com/',
    language: 'en',
});
```

**Métadonnées du flux:**
- `title` : Nom du flux
- `feed_url` : URL de votre flux RSS
- `site_url` : Site d'origine
- `language` : Langue du contenu

---

#### 6. Extraction des articles
```javascript
$('h2 a, h3 a').each((i, el) => {
    if (i < 20) {
        const title = $(el).text().trim();
        const link = $(el).attr('href');
        
        if (title && link && link.startsWith('http')) {
            feed.item({
                title: title,
                url: link,
                description: title,
                date: new Date()
            });
        }
    }
});
```

**Détails:**
- `$('h2 a, h3 a')` : Sélectionne tous les liens dans les balises h2 et h3
- `.each()` : Itère sur chaque élément trouvé
- `i < 20` : Limite à 20 articles
- `.text().trim()` : Récupère le texte et supprime les espaces
- `.attr('href')` : Récupère l'attribut href (le lien)
- `link.startsWith('http')` : Vérifie que c'est une URL valide

---

#### 7. Envoi de la réponse
```javascript
res.set('Content-Type', 'application/rss+xml');
res.send(feed.xml());
```

**Explication:**
- Définit le bon type MIME pour un flux RSS
- Convertit l'objet feed en XML et l'envoie

---

### Dockerfile
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install

COPY server.js ./

EXPOSE 3001

CMD ["node", "server.js"]
```

**Ligne par ligne:**
1. `FROM node:20-alpine` : Image Node.js légère
2. `WORKDIR /app` : Définit le répertoire de travail
3. `COPY package.json` : Copie les dépendances
4. `RUN npm install` : Installe les dépendances
5. `COPY server.js` : Copie le code source
6. `EXPOSE 3001` : Documente le port utilisé
7. `CMD` : Commande de démarrage

---

## Installation et utilisation

### Prérequis

- Docker et Docker Compose installés
- Ports 3001, 8080, 1200 disponibles

### Installation
```bash
# 1. Cloner ou créer le projet
cd ~/Dev/veille-benchmark

# 2. Lancer tous les services
docker compose up -d

# 3. Attendre le démarrage
sleep 10

# 4. Vérifier que tout fonctionne
curl http://localhost:3001/techcrunch
```

### Configuration de FreshRSS

1. Ouvrir http://localhost:8080
2. Créer un compte administrateur
3. Ajouter un flux RSS avec l'URL : `http://rss-scraper:3001/techcrunch`

---

## Personnalisation

### Ajouter un nouveau site

Modifiez `rss-scraper/server.js` :
```javascript
app.get('/monsite', async (req, res) => {
    try {
        const { data } = await axios.get('https://monsite.com/');
        const $ = cheerio.load(data);
        
        const feed = new RSS({
            title: 'Mon Site',
            site_url: 'https://monsite.com/',
        });

        // Adaptez les sélecteurs CSS à la structure du site
        $('.article-title').each((i, el) => {
            feed.item({
                title: $(el).text(),
                url: $(el).attr('href'),
                date: new Date()
            });
        });

        res.set('Content-Type', 'application/rss+xml');
        res.send(feed.xml());
    } catch (error) {
        res.status(500).send('Error');
    }
});
```

Puis redémarrer :
```bash
docker compose restart rss-scraper
```

Le nouveau flux sera disponible sur : `http://localhost:3001/monsite`

---

## Dépannage

### Le flux ne se charge pas dans FreshRSS

**Solution 1 :** Utiliser `http://host.docker.internal:3001/techcrunch`

**Solution 2 :** Vérifier les logs
```bash
docker compose logs freshrss
docker compose logs rss-scraper
```

### Le scraper ne trouve pas d'articles

**Cause :** Les sélecteurs CSS ne correspondent pas à la structure du site.

**Solution :** Inspecter le HTML du site :
```bash
curl https://monsite.com/ | grep "article\|title"
```

Ou utiliser les outils de développement du navigateur (F12) pour identifier les bons sélecteurs.

### Port déjà utilisé

**Erreur :** `Bind for 0.0.0.0:3001 failed: port is already allocated`

**Solution :** Changer le port dans docker-compose.yml
```yaml
ports:
  - "3002:3001"
```

---

## Sélecteurs CSS courants

| Sélecteur | Description | Exemple |
|-----------|-------------|---------|
| `h1`, `h2`, `h3` | Titres | `$('h2')` |
| `.class` | Par classe CSS | `$('.article-title')` |
| `#id` | Par ID | `$('#main-content')` |
| `a` | Tous les liens | `$('a')` |
| `article a` | Liens dans articles | `$('article a')` |
| `[href]` | Éléments avec attribut | `$('[href]')` |

### Combinaisons
```javascript
// Sélectionner plusieurs types
$('h2, h3, .title')

// Hiérarchie
$('article > h2')  // h2 enfant direct d'article
$('article h2')    // h2 descendant d'article

// Filtres
$('a').filter((i, el) => $(el).text().includes('Tech'))
```

---

## Sécurité

### Bonnes pratiques

1. **Ne pas exposer les ports publiquement** sans authentification
2. **Limiter le taux de requêtes** pour ne pas surcharger les sites
3. **Respecter robots.txt** des sites scrapés
4. **Ajouter un cache** pour réduire les requêtes

### Exemple de cache simple
```javascript
const cache = new Map();
const CACHE_DURATION = 300000;

app.get('/techcrunch', async (req, res) => {
    const cached = cache.get('techcrunch');
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return res.send(cached.data);
    }
    
    cache.set('techcrunch', {
        data: feed.xml(),
        timestamp: Date.now()
    });
});
```

---

## Améliorations possibles

### 1. Extraire le contenu complet

Au lieu d'utiliser seulement le titre comme description, récupérer l'article complet :
```javascript
$('article').each((i, el) => {
    const title = $(el).find('h2').text();
    const content = $(el).find('.content').html();
    const link = $(el).find('a').attr('href');
    
    feed.item({
        title: title,
        description: content,
        url: link,
    });
});
```

### 2. Ajouter les images
```javascript
const image = $(el).find('img').attr('src');

feed.item({
    title: title,
    description: `<img src="${image}"/><p>${content}</p>`,
    url: link,
});
```

### 3. Extraire les dates de publication
```javascript
const dateStr = $(el).find('.publish-date').text();
const pubDate = new Date(dateStr);

feed.item({
    date: pubDate,  // Date réelle au lieu de Date.now()
});
```

### 4. Ajouter des catégories
```javascript
const category = $(el).find('.category').text();

feed.item({
    categories: [category],
});
```

---

## Sites d'exemple

### The Verge
```javascript
app.get('/theverge', async (req, res) => {
    const { data } = await axios.get('https://www.theverge.com/');
    const $ = cheerio.load(data);
    
    $('h2 a').each((i, el) => {
        // ...
    });
});
```

### Hacker News
```javascript
app.get('/hackernews', async (req, res) => {
    const { data } = await axios.get('https://news.ycombinator.com/');
    const $ = cheerio.load(data);
    
    $('.titleline > a').each((i, el) => {
        // ...
    });
});
```

---

## Commandes utiles
```bash
# Voir les logs en temps réel
docker compose logs -f rss-scraper

# Redémarrer un service
docker compose restart rss-scraper

# Voir les conteneurs actifs
docker compose ps

# Arrêter tout
docker compose down

# Supprimer tout (y compris les volumes)
docker compose down -v

# Reconstruire après modification
docker compose up -d --build

# Entrer dans un conteneur
docker compose exec rss-scraper sh
```

---

## Ressources

### Documentation officielle

- **Express.js:** https://expressjs.com/
- **Cheerio:** https://cheerio.js.org/
- **Axios:** https://axios-http.com/
- **RSS Module:** https://www.npmjs.com/package/rss
- **Docker Compose:** https://docs.docker.com/compose/

### Tutoriels

- Web scraping avec Node.js
- Création de flux RSS personnalisés
- Sélecteurs CSS avancés

---

## Licence

Ce projet est fourni tel quel à des fins éducatives.

**Important :** Respectez les conditions d'utilisation des sites que vous scrapez.

---

## Checklist de déploiement

- [ ] Docker et Docker Compose installés
- [ ] Ports disponibles (3001, 8080, 1200)
- [ ] Code du scraper adapté aux sites cibles
- [ ] Sélecteurs CSS testés
- [ ] Cache configuré (optionnel)
- [ ] Flux ajoutés dans FreshRSS
- [ ] Tests effectués