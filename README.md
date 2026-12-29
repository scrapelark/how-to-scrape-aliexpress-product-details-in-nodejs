# How to Scrape AliExpress Product Details in Node.js

This example gets full AliExpress product data in Node.js with the
[AliExpress Product Details Scraper](https://apify.com/scrapelark/aliexpress-product-details) on Apify: every
variant (SKU) with its own price and stock, the shipping options for your country, specs, photos and the seller.
No browser automation, no HTML parsing and no AliExpress login.

![AliExpress product details in Apify Console](results.png)

## What you get for each product

- **Every variant (SKU):** color, size or "ships from" option, each with its own price, original price and stock
- **New-shopper deals marked:** many AliExpress prices are first-order deals ("New shoppers save $20.97");
  `newShopperDeal` says so, and `priceWithoutNewShopperDeal` gives the price another visitor was shown without the deal
  (empty when none was found)
- **Shipping for your country:** every option the page lists, with carrier, fee, delivery days and ship-from country
- **Prices in your currency:** 39 ship-to countries and 28 currencies
- **Product data:** title, price range, rating, reviews, orders, specs, photos, video
- **Seller:** store name, rating, positive feedback, country, opening date
- **A status for every link:** `ok`, `not_found`, `unavailable_in_region` or `failed`

## Requirements

- [Node.js](https://nodejs.org/) 20.6 or newer
- An [Apify account](https://console.apify.com/sign-up) (the free plan works)
- Your Apify API token from [Console > Settings > API & Integrations](https://console.apify.com/settings/integrations)

## Setup

```bash
git clone https://github.com/scrapelark/how-to-scrape-aliexpress-product-details-in-nodejs.git
cd how-to-scrape-aliexpress-product-details-in-nodejs
npm install
cp .env.example .env
```

Open `.env` and put your token after `APIFY_TOKEN=`.

## Run it

```bash
npm start
```

It gets two products for the US in USD, prints their variants and shipping options, and saves everything to
`products.json`. Put your own product links in `src/index.js`.

## The code

```js
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const run = await client.actor('scrapelark/aliexpress-product-details').call({
    productUrls: [
        { url: 'https://www.aliexpress.com/item/1005005433621337.html' },
        { url: 'https://www.aliexpress.com/item/32848744075.html' },
    ],
    shipTo: 'US',
    currency: 'USD',
    maxItems: 10,
});

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(items);
```

## Example output

One product, shortened. The full row is in [`sample-output.json`](./sample-output.json).

```json
{
  "productId": "1005005433621337",
  "status": "ok",
  "title": "2027 Luxury Smart Watches Fitness Bluetooth Call Waterproof Sports Smart Band ...",
  "price": { "min": 25.69, "max": 25.69 },
  "originalPrice": { "min": 28.68, "max": 28.69 },
  "newShopperDeal": false,
  "priceWithoutNewShopperDeal": { "min": 25.69, "max": 25.69 },
  "currency": "USD",
  "shipTo": "US",
  "rating": 4.4,
  "reviewCount": 34,
  "totalStock": 800,
  "skus": [
    {
      "skuId": "12000058639606200",
      "attributes": { "Color": "Wine Red", "Size": "With Original Box" },
      "price": 25.69,
      "originalPrice": 28.68,
      "stock": 200,
      "available": true,
      "newShopperDeal": false,
      "priceWithoutNewShopperDeal": 25.69
    }
  ],
  "shipping": [
    {
      "method": "AliExpress Selection Standard Shipping",
      "fee": 1.99,
      "freeShipping": false,
      "shipFrom": "CN",
      "shipTo": "US",
      "deliveryDaysMin": 9,
      "deliveryDaysMax": 18,
      "tracking": true
    }
  ],
  "store": {
    "name": "CRTORRS Smart Wear Official Store",
    "rating": 4.9,
    "positiveRate": "94.8%",
    "country": "China"
  }
}
```

## Search first, then get the details

Don't have product links yet? `src/search-then-details.js` searches AliExpress by keyword with the
[AliExpress Search Scraper](https://apify.com/scrapelark/aliexpress-search-scraper) (best sellers first, with price,
exact order count and rating), then gets every variant, stock and shipping option for the top 5:

```bash
npm run search-then-details
```

## What it costs

- **Product details:** $3 per 1,000 products. You pay only for products that come back with data; dead links,
  products not sold to your country and pages that could not be read are free.
- **Search:** $2 per 1,000 products. You pay only for products with a price.
- `npm start` (2 products) costs about $0.015. Apify's free plan includes $5 of usage every month.

## What people use it for

- Dropshipping product research: variants, stock and real shipping cost before you list a product
- Price and stock tracking: run it on a schedule and compare the rows
- Shipping costs and delivery times by country
- Product data for AI agents and LLM tools

## Links

- [AliExpress Product Details Scraper](https://apify.com/scrapelark/aliexpress-product-details) on Apify
- [AliExpress Search Scraper](https://apify.com/scrapelark/aliexpress-search-scraper) on Apify
- [AliExpress search results in Python](https://github.com/scrapelark/aliexpress-search-scraper-python): search,
  best sellers and a daily rank tracker, saved to CSV
- [Temu in Python](https://github.com/scrapelark/temu-scraper-python): search, best sellers and a price and stock
  tracker for every variant, saved to CSV
- [Apify JavaScript client docs](https://docs.apify.com/api/client/js/docs)

Questions or a missing field? Open an issue here or on the actor's Issues tab.

## License

MIT
