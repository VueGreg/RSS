const axios = require('axios');
const cheerio = require('cheerio');
const RSS = require('rss');

module.exports = async (req, res) => {
    try {
        const { data } = await axios.get('https://techcrunch.com/', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        });

        const $ = cheerio.load(data);
        
        const feed = new RSS({
            title: 'TechCrunch - Custom Feed',
            description: 'Latest articles from TechCrunch',
            feed_url: 'http://localhost:3001/techcrunch',
            site_url: 'https://techcrunch.com/',
            language: 'en',
        });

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

        res.set('Content-Type', 'application/rss+xml');
        res.send(feed.xml({ indent: true }));
        
    } catch (error) {
        console.error('Error in TechCrunch route:', error.message);
        res.status(500).send('Error generating TechCrunch feed');
    }
};
