# Aurora Cleaning Services

The website and shop of a commercial cleaning company in Sydney, built with Next.js on a Frappe backend.

## Features

- Service pages and a blog written in Markdown
- Product shop with cart and Stripe checkout
- Contact and quote form through EmailJS
- Location map with Leaflet
- A same-origin proxy (`/api/aurora/[method]`) that passes requests, cookies and CSRF tokens to Frappe

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, MDX, Zustand, Motion

## Run it locally

You need Node.js 24 (see `.nvmrc`).

```bash
git clone https://github.com/Ashutosh-Neupane/Aurora-Frontend.git
cd Aurora-Frontend
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open <http://localhost:3000>.

### Environment variables

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_FRAPPE_URL` | Address of the Frappe site, `http://localhost:8080` by default |
| `AURORA_API_URL` | API address used on the server |
| `NEXT_PUBLIC_AURORA_API_URL` | API address used in the browser |
| `NEXT_PUBLIC_AURORA_BACKEND_URL` | Backend address for files |
| `NEXT_PUBLIC_BLOG_API_URL` | Blog API address |
| `NEXT_PUBLIC_BLOG_API_KEY` | Blog API key. It is visible in the browser, so it must be read-only |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID` | EmailJS service |
| `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` | EmailJS template |
| `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | EmailJS public key |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Structure

```
src/
├── app/          Routes and the API proxy
├── components/   Page sections and UI
└── lib/          Aurora API client, services, blog and helpers
```
