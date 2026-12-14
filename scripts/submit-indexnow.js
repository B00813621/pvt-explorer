'use strict';

const SITE = 'https://pvt-explorer.fr';
const KEY = '61883d84a3d34ea6abf2b366355c6774';

async function main() {
  const sitemapResponse = await fetch(`${SITE}/sitemap.xml`);
  if (!sitemapResponse.ok) throw new Error(`Sitemap indisponible : HTTP ${sitemapResponse.status}`);
  const sitemap = await sitemapResponse.text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map(match => match[1].replace(/&amp;/g, '&'))
    .filter(value => {
      try { return new URL(value).origin === SITE; } catch { return false; }
    });
  if (!urls.length) throw new Error('Aucune URL PVT Explorer trouvée dans le sitemap.');

  const keyResponse = await fetch(`${SITE}/${KEY}.txt`);
  if (!keyResponse.ok || (await keyResponse.text()).trim() !== KEY) {
    throw new Error('La clé IndexNow n’est pas encore vérifiable sur le site en production.');
  }

  let next = 0;
  let errors = 0;
  async function worker() {
    while (next < urls.length) {
      const url = urls[next++];
      const endpoint = new URL('https://www.bing.com/indexnow');
      endpoint.searchParams.set('url', url);
      endpoint.searchParams.set('key', KEY);
      try {
        const response = await fetch(endpoint, { signal: AbortSignal.timeout(10000) });
        if (response.ok) console.log(`Acceptée (${response.status}) ${url}`);
        else {
          errors++;
          console.error(`Refusée (${response.status}) ${url}`);
        }
      } catch (error) {
        errors++;
        console.error(`Erreur ${url} : ${error.message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: 3 }, worker));
  console.log(`${urls.length - errors}/${urls.length} URLs acceptées par Bing IndexNow.`);
  if (errors) process.exitCode = 1;
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
