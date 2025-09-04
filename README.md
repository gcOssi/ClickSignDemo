# Clicksign Embedded – Full Local Prototype

This repo contains a minimal **frontend (Vite + React)** and **backend (Express)** to test the **Clicksign Embedded Widget** locally.

> ⚠️ You still need a valid **signer/request_signature ID** from a running Envelope in Clicksign to load the widget. You can paste it in the UI.
> For production verification of signatures, configure **webhooks** to this backend and validate on your server.

## Structure
```
clicksign-embedded-demo/
  frontend/   -> Vite + React app that mounts the Clicksign widget
  backend/    -> Express server with a webhook endpoint to receive Clicksign events
```
---

## Quick start

### 1) Backend
```bash
cd backend
cp .env.example .env
# Edit .env (PORT, FRONTEND_URL). Default PORT=4001
npm install
npm run dev
```
The backend listens on `http://localhost:4001` and exposes:
- `POST /webhooks/clicksign` – receives and logs Clicksign webhooks (configure in Clicksign dashboard or API)
- `GET  /health` – simple health check

### 2) Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Open the printed **local URL** (usually `http://localhost:5173`).

### 3) Test the widget
- Select **Sandbox** or **Producción**.
- Paste a **signer/request_signature ID** from a running Envelope.
- Click **“Carregar widget”**.
- Watch console logs for `loaded`, `signed`, and automatic height `resized` events.
- In production, rely on **webhooks** (this backend) to confirm signatures.

---

## Notes
- The frontend loads the official Clicksign embedded library from the CDN.
- For *true* confirmation of signature status, handle and **verify** webhooks on the backend (HMAC or token pattern depending on your setup).
- You can serve the frontend from any dev server / framework (Next.js, CRA, etc.). This Vite app is just a small demo.

Enjoy! 🚀
