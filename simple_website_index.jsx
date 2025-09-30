# HAVOC Dropshipping Store — Full Deployable Template (React + Vite + Tailwind + Stripe Checkout)

> This single-file canvas contains a ready-to-deploy project you can copy into a new repo. It implements a **real** frontend and a minimal Node/Express backend that uses **Stripe Checkout** (test mode). Follow the steps in **Deployment** to get a live site link on Vercel (frontend + serverless backend) or Render/Heroku.

---

## What you get
- React + Vite frontend (product grid, cart, checkout flow) — ready to build and customize.
- Minimal Express backend with one route to create Stripe Checkout sessions (test mode).
- TailwindCSS for styling.
- Instructions to deploy to Vercel and obtain a live site URL.

---

## Project file map (copy these into your repo)

### package.json (root)
```json
{
  "name": "havoc-dropship",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "start": "node server/index.js",
    "server": "node server/index.js"
  }
}
```

---

### Frontend: `index.html`
```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>HAVOC Official — Dropship</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

---

### Frontend: `src/main.jsx`
```jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')).render(<App />)
```

---

### Frontend: `src/App.jsx`
```jsx
import React, { useState } from 'react'
import products from './data/products'

function formatINR(n){ return '₹' + n.toFixed(2) }

export default function App(){
  const [cart, setCart] = useState([])
  const add = (p)=> setCart(c=>{
    const ex = c.find(x=>x.id===p.id)
    if(ex) return c.map(x=> x.id===p.id ? {...x, qty: x.qty+1} : x)
    return [...c, {...p, qty:1}]
  })
  const remove = (id)=> setCart(c=> c.filter(x=> x.id!==id))
  const total = cart.reduce((s,i)=> s + i.price * i.qty, 0)

  async function checkout(){
    // call backend to create Stripe Checkout session
    const res = await fetch('/api/create-checkout', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({items: cart})
    })
    const {url, error} = await res.json()
    if(error) return alert(error)
    window.location = url // redirect to Stripe Checkout
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="font-bold">HAVOC OFFICIAL</div>
          <div>Cart: {cart.length} items</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Shop</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {products.map(p=> (
            <div key={p.id} className="bg-white p-4 rounded shadow">
              <img src={p.image} alt={p.name} className="w-full h-48 object-cover rounded" />
              <h3 className="mt-3 font-semibold">{p.name}</h3>
              <div className="text-gray-600">{p.description}</div>
              <div className="mt-3 flex items-center justify-between">
                <div className="font-bold">{formatINR(p.price)}</div>
                <button className="px-3 py-1 rounded bg-indigo-600 text-white" onClick={()=>add(p)}>Add</button>
              </div>
            </div>
          ))}
        </div>

        <aside className="mt-10 bg-white p-4 rounded shadow">
          <h2 className="font-semibold">Cart</h2>
          {cart.length===0 ? <div className="text-gray-600 mt-2">No items</div> : (
            <div className="mt-3 space-y-2">
              {cart.map(i=> (
                <div key={i.id} className="flex justify-between items-center">
                  <div>{i.name} x{i.qty}</div>
                  <div className="flex items-center gap-3">
                    <div>{formatINR(i.price * i.qty)}</div>
                    <button className="text-sm text-red-500" onClick={()=>remove(i.id)}>Remove</button>
                  </div>
                </div>
              ))}

              <div className="mt-4 flex justify-between font-bold">Total: {formatINR(total)}</div>

              <div className="mt-4">
                <button disabled={cart.length===0} onClick={checkout} className="w-full px-4 py-2 bg-green-600 text-white rounded">Checkout</button>
              </div>
            </div>
          )}
        </aside>
      </main>

      <footer className="mt-12 py-8 text-center text-sm text-gray-600">© {new Date().getFullYear()} HAVOC OFFICIAL</footer>
    </div>
  )
}
```

---

### Frontend: `src/data/products.js`
```js
const products = [
  { id: 'p1', name: 'Oversized Tee', price: 899.00, description: 'Relaxed fit cotton tee', image: 'https://picsum.photos/seed/p1/800/800' },
  { id: 'p2', name: 'Street Hoodie', price: 1499.00, description: 'Cozy fleece hoodie', image: 'https://picsum.photos/seed/p2/800/800' },
  { id: 'p3', name: 'Cargo Pants', price: 1299.00, description: 'Utility cargo joggers', image: 'https://picsum.photos/seed/p3/800/800' }
]
export default products
```

---

### Frontend: `src/styles.css` (Tailwind base)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body { font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial }
```

---

### Tailwind config & PostCSS (brief)
- `tailwind.config.cjs` — standard setup with content pointing to `./index.html` and `./src/**/*.{js,jsx}`.
- Install tailwind per docs: `npm i -D tailwindcss postcss autoprefixer` then `npx tailwindcss init -p`.

---

### Backend: `server/index.js` (Express + Stripe)
```js
// server/index.js
const express = require('express')
const app = express()
app.use(express.json())

// Load stripe secret from env
const Stripe = require('stripe')
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_YOUR_TEST_KEY')

app.post('/api/create-checkout', async (req, res) => {
  try{
    const { items } = req.body
    if(!items || items.length===0) return res.json({ error: 'No items in cart' })

    const line_items = items.map(i=> ({
      price_data: {
        currency: 'inr',
        product_data: { name: i.name },
        unit_amount: Math.round(i.price * 100)
      },
      quantity: i.qty
    }))

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: (process.env.SUCCESS_URL || 'https://example.com') + '?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: (process.env.CANCEL_URL || 'https://example.com/cancel')
    })

    return res.json({ url: session.url })
  }catch(err){
    console.error(err)
    return res.json({ error: err.message })
  }
})

const port = process.env.PORT || 3000
app.listen(port, ()=> console.log('Server listening on', port))
```

---

## How to run locally (quick)
1. Create project folder and copy files.
2. Install dependencies:
```
npm init -y
npm i react react-dom
npm i stripe express
npm i -D vite tailwindcss postcss autoprefixer
npx tailwindcss init -p
```
3. Add scripts to `package.json` (`dev` runs `vite`, `server` runs `node server/index.js`).
4. Create a `.env` file with `STRIPE_SECRET_KEY=sk_test_...` (your Stripe test key). Also set `SUCCESS_URL` and `CANCEL_URL` for local testing (e.g., http://localhost:5173).
5. Run frontend: `npm run dev` (Vite default port 5173). Run backend: `node server/index.js` (port 3000). When testing locally, configure a proxy in `vite.config.js` or call the full backend URL (`http://localhost:3000/api/create-checkout`).

---

## Deploying to Vercel (recommended for simplicity)
1. Create a GitHub repo and push the project.
2. Sign in to Vercel and import the repo.
3. In Vercel, set Environment Variables for the project:
   - `STRIPE_SECRET_KEY` = your Stripe **test** secret key (for production use live key later).
   - `SUCCESS_URL` = `https://<your-vercel-domain>/success`
   - `CANCEL_URL` = `https://<your-vercel-domain>/cancel`
4. Set the build command to `npm run build` and output directory to `dist`.
5. For the backend route, Vercel can run serverless functions — move `server/index.js` endpoints into `api/create-checkout.js` under an `/api` folder for Vercel Serverless functions. (I can provide that conversion if you want.)
6. Deploy — Vercel will give you a live site link.

**Important:** I cannot deploy to your Vercel/GitHub account for you. Once you deploy and share the live URL, I can help test and finalize the Stripe production settings.

---

## Next steps I can do immediately (pick any):
- ✔ Convert server to a Vercel-friendly serverless function (`/api/create-checkout.js`) and add to the repo here.
- ✔ Produce a GitHub-ready zip of all files you can paste into a repo.
- ✔ Customize product list, copy, and images for HAVOC OFFICIAL.
- ✔ Walk you step-by-step to deploy on Vercel and set Stripe keys so you get a live site link.

Tell me which of those you want me to do _now_ and I will update this canvas with the exact files (serverless function, Vercel config, and any other files).
