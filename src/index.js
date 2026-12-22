// Get full AliExpress product details in Node.js: every variant (SKU) with its
// price and stock, and the shipping options for your country.
// Actor: https://apify.com/scrapelark/aliexpress-product-details
import { writeFile } from 'node:fs/promises';
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const input = {
    // AliExpress product links (or put your own here)
    productUrls: [
        { url: 'https://www.aliexpress.com/item/1005005433621337.html' },
        { url: 'https://www.aliexpress.com/item/32848744075.html' },
    ],
    shipTo: 'US', // prices and shipping for this country (39 to choose from)
    currency: 'USD', // 28 currencies
    maxItems: 10, // stop after this many products
};

console.log('Running the AliExpress Product Details Scraper on Apify...');
const run = await client.actor('scrapelark/aliexpress-product-details').call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();

for (const product of items) {
    if (product.status !== 'ok') {
        // not_found, unavailable_in_region or failed: these rows are free
        console.log(`\n${product.productId}: ${product.status}`);
        continue;
    }
    console.log(`\n${product.title}`);
    console.log(`  Price: ${product.price.min} to ${product.price.max} ${product.currency}`);
    if (product.newShopperDeal) {
        // A first-order deal for new shoppers. The price another visitor was shown without it; null when none was found.
        const normal = product.priceWithoutNewShopperDeal;
        const text = normal.min === null ? 'not found' : `${normal.min} to ${normal.max} ${product.currency}`;
        console.log(`  Without the new-shopper deal: ${text}`);
    }
    console.log(`  Variants: ${product.skus.length}, total stock: ${product.totalStock}`);
    for (const sku of product.skus.slice(0, 3)) {
        const name = Object.values(sku.attributes).join(' / ');
        console.log(`    ${name}: ${sku.price} ${product.currency}, stock ${sku.stock}`);
    }
    for (const option of product.shipping) {
        const fee = option.freeShipping ? 'free' : `${option.fee} ${product.currency}`;
        console.log(
            `  Shipping to ${option.shipTo} from ${option.shipFrom}: ${option.method}, ${fee}, `
            + `${option.deliveryDaysMin}-${option.deliveryDaysMax} days`,
        );
    }
    console.log(`  Seller: ${product.store.name} (rating ${product.store.rating})`);
}

await writeFile('products.json', JSON.stringify(items, null, 2));
console.log(`\nSaved ${items.length} rows to products.json`);
console.log(`All results on Apify: https://console.apify.com/storage/datasets/${run.defaultDatasetId}`);
