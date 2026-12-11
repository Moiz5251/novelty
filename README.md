# Novelty Kitchen Appliances

React storefront for cooking equipment, food prep and kitchen accessories.

## Run locally

```sh
npm ci
npm run dev
```

Run `npm run build` to generate the static site in `dist/`. Run `npm run preview` to inspect that build.

## Catalog and orders

The storefront uses a curated snapshot of the existing Novelty Kitchen catalog. Update products and INR prices in `src/catalog.json` and keep product images in `public/images/`.

The cart saves quantities in the visitor’s browser. The WhatsApp order enquiry sends the item list and subtotal to Novelty’s existing business number. The team confirms stock, shipping and payment in WhatsApp.
