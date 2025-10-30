const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

const routesPath = path.join(__dirname, 'routes');

console.log('Loading routes from:', routesPath);

fs.readdirSync(routesPath).forEach(file => {
    if (file.startsWith('_') || !file.endsWith('.js')) {
        return;
    }
    
    const routeName = path.basename(file, '.js');
    const routePath = path.join(routesPath, file);
    
    try {
        const routeHandler = require(routePath);
        app.get(`/${routeName}`, routeHandler);
        console.log(`Route loaded: /${routeName}`);
    } catch (error) {
        console.error(`Error loading route ${routeName}:`, error.message);
    }
});

//List Routes
app.get('/', (req, res) => {
    const routes = fs.readdirSync(routesPath)
        .filter(file => !file.startsWith('_') && file.endsWith('.js'))
        .map(file => path.basename(file, '.js'));
    
    res.json({
        message: 'RSS Scraper API',
        version: '1.0.0',
        availableRoutes: routes.map(route => ({
            name: route,
            url: `http://localhost:${PORT}/${route}`
        }))
    });
});

// Health
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`\n RSS Scraper running on http://localhost:${PORT}`);
    console.log(`Available endpoints:`);
    console.log(`   - http://localhost:${PORT}/ (list all routes)`);
    console.log(`   - http://localhost:${PORT}/health (health check)`);
    console.log('');
});
