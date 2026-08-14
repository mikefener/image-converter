const fs = require('fs');
const path = require('path');

const siteRoot = '.'; // relative
const pages = fs.readdirSync(path.resolve(__dirname,'..'))
  .filter(f => f.endsWith('.html'))
  .map(f => f);

const urls = pages.map(p => `/${p}`);

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>`;

fs.writeFileSync(path.join(__dirname,'..','sitemap.xml'), xml);
console.log('sitemap.xml written with', pages.length, 'pages');
