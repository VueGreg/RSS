module.exports = async (ctx) => {
    const got = require('@/utils/got');
    const cheerio = require('cheerio');
    
    const response = await got({
        method: 'get',
        url: 'https://techcrunch.com/',
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
    });

    const $ = cheerio.load(response.data);
    const items = [];

    $('h2 a, h3 a').each((_, el) => {
        const title = $(el).text().trim();
        const link = $(el).attr('href');
        
        if (title && link && link.startsWith('http')) {
            items.push({
                title: title,
                link: link,
                description: title,
                pubDate: new Date().toUTCString(),
            });
        }
    });

    ctx.state.data = {
        title: 'TechCrunch Latest',
        link: 'https://techcrunch.com/',
        description: 'Latest articles from TechCrunch',
        item: items.slice(0, 20),
    };
};
