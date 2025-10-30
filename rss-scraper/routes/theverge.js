const axios = require('axios');
const cheerio = require('cheerio');
const RSS = require('rss');

module.exports = async (req, res) => {
    try {
        const { data } = await axios.get('https://www.theverge.com/', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        });

        const $ = cheerio.load(data);
        
        const feed = new RSS({
            title: 'The Verge - Custom Feed',
            description: 'Latest articles from The Verge',
            feed_url: 'http://localhost:3001/theverge',
            site_url: 'https://www.theverge.com/',
            language: 'en',
        });

        $('h2 a').each((i, el) => {
            if (i < 20) {
                const title = $(el).text().trim();
                const link = $(el).attr('href');
                
                if (title && link) {
                    // The Verge utilise des URLs relatives
                    const fullLink = link.startsWith('http') ? link : `https://www.theverge.com${link}`;
                    
                    feed.item({
                        title: title,
                        url: fullLink,
                        description: title,
                        date: new Date()
                    });
                }
            }
        });

        res.set('Content-Type', 'application/rss+xml');
        res.send(feed.xml({ indent: true }));
        
    } catch (error) {
        console.error('Error in TheVerge route:', error.message);
        res.status(500).send('Error generating The Verge feed');
    }
};
