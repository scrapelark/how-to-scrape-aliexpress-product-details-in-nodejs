// Search AliExpress by keyword, then get full details for the best sellers.
// Step 1: https://apify.com/scrapelark/aliexpress-search-scraper
// Step 2: https://apify.com/scrapelark/aliexpress-product-details
import { writeFile } from 'node:fs/promises';
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const keyword = 'wireless earbuds';
const shipTo = 'US';
const currency = 'USD';

// Step 1: the 10 best-selling products for the keyword
console.log(`Searching AliExpress for "${keyword}"...`);
const searchRun = await client.actor('scrapelark/aliexpress-search-scraper').call({
    searchQueries: [keyword],
    sort: 'orders', // best sellers first
    maxResults: 10,
    shipTo,
    currency,
});
const { items: found } = await client.dataset(searchRun.defaultDatasetId).listItems();

// Keep products with a price ("FREE with any purchase" welcome gifts have none)
const top = found.filter((row) => row.price !== null).slice(0, 5);
for (const row of top) console.log(`  #${row.rank} ${row.price} ${currency}  ${row.title}`);

// Step 2: every variant, stock and shipping option for those products
console.log(`\nGetting full details for ${top.length} products...`);
const detailsRun = await client.actor('scrapelark/aliexpress-product-details').call({
    productUrls: top.map((row) => ({ url: row.productUrl })),
    shipTo,
    currency,
    maxItems: top.length,
});
const { items: products } = await client.dataset(detailsRun.defaultDatasetId).listItems();

for (const product of products.filter((p) => p.status === 'ok')) {
    const cheapest = [...product.shipping].sort((a, b) => a.fee - b.fee)[0];
    console.log(
        `  ${product.skus.length} variants, stock ${product.totalStock}, `
        + `shipping from ${cheapest ? `${cheapest.fee} ${currency}` : 'n/a'}: ${product.title}`,
    );
}

await writeFile('products.json', JSON.stringify(products, null, 2));
console.log(`\nSaved ${products.length} rows to products.json`);
