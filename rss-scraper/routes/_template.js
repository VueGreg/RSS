const axios = require('axios');
const cheerio = require('cheerio');
const RSS = require('rss');

/**
 * Template pour créer une nouvelle route de scraping
 * 
 * Instructions:
 * 1. Copier ce fichier et le renommer (ex: monsite.js)
 * 2. Modifier l'URL du site à scraper
 * 3. Adapter les sélecteurs CSS à la structure du site
 * 4. Ajuster les métadonnées du flux RSS
 */

module.exports = async (req, res) => {
    try {
        // MODIFIER ICI : URL du site à scraper
        const { data } = await axios.get('https://example.com/', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        });

        const $ = cheerio.load(data);
        
        // MODIFIER ICI : Métadonnées du flux RSS
        const feed = new RSS({
            title: 'Mon Site - Custom Feed',
            description: 'Description de mon flux',
            feed_url: 'http://localhost:3001/monsite',
            site_url: 'https://example.com/',
            language: 'fr',
        });

        // MODIFIER ICI : Sélecteurs CSS adaptés au site
        // Utilisez les outils de développement (F12) pour trouver les bons sélecteurs
        $('article h2 a').each((i, el) => {
            if (i < 20) {
                const title = $(el).text().trim();
                const link = $(el).attr('href');
                
                // Optionnel : récupérer la description
                // const description = $(el).closest('article').find('.excerpt').text();
                
                // Optionnel : récupérer l'image
                // const image = $(el).closest('article').find('img').attr('src');
                
                if (title && link) {
                    // Gérer les URLs relatives
                    const fullLink = link.startsWith('http') 
                        ? link 
                        : `https://example.com${link}`;
                    
                    feed.item({
                        title: title,
                        url: fullLink,
                        description: title, // ou description si extraite
                        date: new Date()
                        // enclosure: { url: image } // Pour ajouter l'image
                    });
                }
            }
        });

        res.set('Content-Type', 'application/rss+xml');
        res.send(feed.xml({ indent: true }));
        
    } catch (error) {
        console.error('Error in route:', error.message);
        res.status(500).send('Error generating feed');
    }
};
