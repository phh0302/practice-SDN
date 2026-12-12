# Product Module (ExpressJS + EJS + Bootstrap + MongoDB)

## Run
1. Start MongoDB (default `mongodb://127.0.0.1:27017`)
2. `npm install`
3. `npm run seed` (optional – inserts sample products, incl. A12 / Product 1 / S10)
4. `npm start` → http://localhost:3000

Database: `ProductDB` — Collection: `ProductCollection`

## Question 1 – REST API
| Method | URL | Description |
|---|---|---|
| GET | `/api/products` | List all (`?sort=store_desc`, `?store=S10`) |
| POST | `/api/products` | Insert a product (JSON body) |
| DELETE | `/api/products/:id` | Delete by `_id` **or** ProductCode (e.g. `/api/products/A12`) |

Example body for POST (dates `dd/mm/yyyy` or `yyyy-mm-dd`, price `5000000` or `"5.000.000"`):
```json
{
  "ProductCode": "A12",
  "ProductName": "Product 1",
  "ProductDate": "22/08/2023",
  "ProductOriginPrice": "5.000.000",
  "Quantity": 1000,
  "ProductStoreCode": "S10"
}
```
Responses: `201` created, `400` validation errors, `409` duplicate ProductCode, `404` not found on delete.

## Question 2 – Website
`/` shows every product with all fields, a form to insert, and a delete button on each row.

## Question 3 – Sort
Click **Sort by Store (desc)**: products with the same ProductStoreCode are grouped together,
stores in descending order (S30 → S20 → S10), and inside each store by price descending.
The store dropdown filters to a single store.

Files: `routes/api.js` (Q1), `routes/web.js` + `views/index.ejs` (Q2, Q3), `utils/product.js` (validation, sort).
