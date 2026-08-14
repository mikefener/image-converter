const fs = require('fs');
const path = require('path');

const outDir = path.resolve(__dirname, '..');
const templatePath = path.join(outDir, 'template.html');

const pages = [
  { slug: 'heic-to-jpg', title: 'HEIC to JPG', desc: 'Convert HEIC images to JPG in your browser. No upload.', target: 'jpg', accept: '.heic,image/*' },
  { slug: 'png-to-webp', title: 'PNG to WEBP', desc: 'Convert PNG to WEBP in your browser. Files never leave your device.', target: 'webp', accept: 'image/png,image/*' },
  { slug: 'jpg-to-png', title: 'JPG to PNG', desc: 'Convert JPG images to PNG in the browser — private and fast.', target: 'png', accept: 'image/jpeg,image/*' },
  { slug: 'jpg-to-webp', title: 'JPG to WEBP', desc: 'Convert JPG images to WEBP for smaller file sizes.', target: 'webp', accept: 'image/jpeg,image/*' },
  { slug: 'png-to-jpg', title: 'PNG to JPG', desc: 'Convert PNG images to JPG in-browser.', target: 'jpg', accept: 'image/png,image/*' },
  { slug: 'webp-to-jpg', title: 'WEBP to JPG', desc: 'Convert WEBP images to JPG for compatibility.', target: 'jpg', accept: 'image/webp,image/*' }
];

if(!fs.existsSync(templatePath)){
  console.error('Missing template.html in project root. Create one first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath,'utf8');

// Optional analytics injection (Plausible) when PLAUSIBLE_DOMAIN is set in env
const analyticsSnippet = process.env.PLAUSIBLE_DOMAIN ?
  `<script defer data-domain="${process.env.PLAUSIBLE_DOMAIN}" src="https://plausible.io/js/plausible.js"></script>` : '';

pages.forEach(p=>{
  const out = template
    .replace(/{{TITLE}}/g, p.title + ' — Fast & Private')
    .replace(/{{DESCRIPTION}}/g, p.desc)
    .replace(/{{DEFAULT_TARGET}}/g, p.target)
    .replace(/{{ACCEPT}}/g, p.accept)
    .replace(/{{SLUG}}/g, p.slug)
    .replace(/{{ANALYTICS}}/g, analyticsSnippet);
  fs.writeFileSync(path.join(outDir, p.slug + '.html'), out);
  console.log('Wrote', p.slug + '.html');
});
