# Routes Directory

Ce dossier contient toutes les routes de scraping RSS.

## Ajouter un nouveau site

1. Copiez le fichier `_template.js`
2. Renommez-le avec le nom du site (ex: `lemonde.js`)
3. Modifiez les 3 sections marquées `MODIFIER ICI`
4. Redémarrez le serveur : `docker compose restart rss-scraper`

## Fichiers

- `_template.js` : Template pour créer de nouvelles routes
- `techcrunch.js` : Exemple fonctionnel pour TechCrunch
- `theverge.js` : Exemple fonctionnel pour The Verge

## Trouver les bons sélecteurs CSS

1. Ouvrez le site web dans votre navigateur
2. Appuyez sur F12 pour ouvrir les outils de développement
3. Cliquez sur l'icône de sélection (flèche)
4. Cliquez sur un titre d'article
5. Dans l'inspecteur, notez la structure HTML (balises, classes, IDs)
6. Utilisez ces informations pour créer vos sélecteurs

Exemples :
- `h2 a` : Tous les liens dans les h2
- `.article-title` : Éléments avec la classe "article-title"
- `#main-content article` : Articles dans l'élément avec l'ID "main-content"

## Tester une route
```bash
curl http://localhost:3001/techcrunch
```

## Structure d'une route
```javascript
module.exports = async (req, res) => {
    try {
        // 1. Télécharger la page
        const { data } = await axios.get('URL');
        
        // 2. Parser le HTML
        const $ = cheerio.load(data);
        
        // 3. Créer le flux RSS
        const feed = new RSS({ ... });
        
        // 4. Extraire les articles
        $('selecteur').each((i, el) => {
            feed.item({ ... });
        });
        
        // 5. Envoyer la réponse
        res.set('Content-Type', 'application/rss+xml');
        res.send(feed.xml());
        
    } catch (error) {
        res.status(500).send('Error');
    }
};
```
