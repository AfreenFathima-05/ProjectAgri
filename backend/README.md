# AgriSense-AI Backend API

Complete Node.js + Express + MongoDB Atlas (Mongoose) REST API backend for **AgriSense-AI** (IoT–Edge AI Integrated Smart Crop Advisory and Autonomous Precision Irrigation System).

> **Transparency & Simulation Notice:**
> - **Disease Detection (`DISEASE_AI_SERVICE_URL`):** No Python ML model is bundled in this Node.js service. Until an external Python AI endpoint is connected, uploaded leaf images are validated and saved, and a clearly labelled demo response (`isDemoResult: true`, `modelConfigured: false`, `confidence: null`) is returned.
> - **Irrigation Control:** `ON_SIMULATED` / `OFF` commands are software simulations only and default safely to `OFF`. No physical pumps or valves are actuated.
> - **What-if Simulator & Crop Recommendations:** Use transparent rule-based JavaScript formulas, separate from live sensor records.

---

## 1. What the Backend Does

- Authenticates farmers with **JWT** and **bcryptjs** password hashing (`User` accounts own their own farms, fields, sensors, readings, crops, scans, irrigations, water logs, advisories, and notifications).
- Connects to **MongoDB Atlas** using Mongoose (`MONGODB_URI`).
- Exposes modular REST endpoints under `/api` for Dashboard, Farms & Fields, Sensors & Soil Readings, Crop Intelligence, AI Disease Detection uploads (Multer), Irrigation Decisions & Safe Simulated Controls, Water Intelligence, What-if Simulator, Rule-based Crop Recommendations, Multilingual Advisory (English, Tamil, Hindi), Notifications, and Reports + CSV export.
- Secures endpoints with Helmet, CORS, `express-validator`, centralized error handling, and user-scoped database queries.

---

## 2. How to Install Node.js Dependencies

```bash
cd ProjectAgri/backend
npm install
```

---

## 3. How to Create a MongoDB Atlas Database

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in (free M0 Shared cluster is enough).
2. Click **Create Deployment** -> choose **M0 Free** -> **Create Cluster**.
3. Under **Database Access**, create a database user with a username and strong password (save these!).
4. Under **Network Access**, click **Add IP Address** -> **Add Current IP Address** (or `0.0.0.0/0` for development testing).
5. Go to **Database** -> **Connect** -> **Drivers (Node.js)** -> copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/agrisense?retryWrites=true&w=majority
   ```
6. Replace `<username>` and `<password>` with your database user credentials (URL-encode special characters in passwords).

---

## 4. How to Configure `.env`

Copy `.env.example` to `.env` inside `ProjectAgri/backend/`:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/agrisense?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
DISEASE_AI_SERVICE_URL=
DISEASE_AI_API_KEY=
```

> Never commit `.env` to Git (it is already listed in `.gitignore`).

---

## 5. How to Start the Backend

Development mode (auto-reloads with nodemon):
```bash
npm run dev
```

Production / standard start:
```bash
npm start
```

Run automated test suite:
```bash
npm test
```

---

## 6. How to Test the Health Endpoint

Open your browser or run curl/PowerShell:

```bash
curl http://localhost:5000/api/health
```

Expected response when MongoDB Atlas is connected:
```json
{
  "success": true,
  "service": "AgriSense-AI Backend API",
  "environment": "development",
  "database": {
    "connected": true,
    "readyState": 1,
    "configured": true
  },
  "timestamp": "2026-12-03T08:30:00.000Z"
}
```

If `MONGODB_URI` is not yet set, `database.connected` will honestly report `false`.

---

## 7. How to Test APIs Using Postman

1. **Register a user** (`POST http://localhost:5000/api/auth/register`):
   ```json
   {
     "farmerName": "Karthik Rajan",
     "email": "karthik@example.com",
     "password": "password123",
     "farmName": "North Plot Demo Farm",
     "farmLocation": "Coimbatore, Tamil Nadu",
     "farmAreaHa": 2.4,
     "language": "en"
   }
   ```
2. **Copy the `token`** from the response, or login (`POST http://localhost:5000/api/auth/login`).
3. For all protected routes, add header:
   `Authorization: Bearer <YOUR_JWT_TOKEN>`
4. **Create a Farm** (`POST http://localhost:5000/api/farms`):
   ```json
   {
     "name": "North Plot Farm",
     "location": "Coimbatore",
     "areaHa": 2.4,
     "primaryCrop": "Tomato",
     "soilType": "Loam"
   }
   ```
5. **Create a Field/Zone** (`POST http://localhost:5000/api/fields`):
   ```json
   {
     "farm": "<FARM_ID>",
     "name": "Zone A3",
     "crop": "Tomato",
     "areaM2": 4000,
     "moisture": 38,
     "temperature": 30
   }
   ```
6. **Register a Sensor** (`POST http://localhost:5000/api/sensors`):
   ```json
   {
     "farm": "<FARM_ID>",
     "field": "<FIELD_ID>",
     "name": "Soil Probe A3",
     "zoneName": "Zone A3",
     "category": "soil",
     "depthCm": 20,
     "battery": 75,
     "signal": 88
   }
   ```
7. **Post a Sensor Reading** (`POST http://localhost:5000/api/readings`):
   ```json
   {
     "sensor": "<SENSOR_ID>",
     "moisture": 38,
     "temperature": 30,
     "humidity": 62,
     "ph": 6.5,
     "ec": 1.2,
     "source": "simulated"
   }
   ```
8. **Evaluate Irrigation Decision** (`POST http://localhost:5000/api/irrigation/evaluate`):
   ```json
   {
     "farm": "<FARM_ID>",
     "field": "<FIELD_ID>",
     "zone": "Zone A3",
     "moisture": 38,
     "temperature": 30,
     "humidity": 62,
     "mode": "auto"
   }
   ```
9. **Test Disease Upload** (`POST http://localhost:5000/api/disease/scan`):
   - Body -> `form-data` -> key `image` (Type: `File`, pick a `.jpg`/`.png`/`.webp` leaf image) + key `cropName` (`Tomato`).
10. **Test What-if Simulator** (`POST http://localhost:5000/api/simulator/what-if`):
    ```json
    {
      "moisture": 35,
      "temperature": 30,
      "humidity": 55,
      "durationMin": 20
    }
    ```

---

## 8. How to Connect the React Frontend

Your React frontend (`ProjectAgri/frontend/src/services/api.ts`) already reads:
```ts
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'
```
To connect it later:
1. Create `ProjectAgri/frontend/.env` with:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
2. Replace the mock delay calls in `frontend/src/services/api.ts` with `fetch()` calls using the JWT token in `Authorization: Bearer <token>`.
3. Ensure `CLIENT_URL=http://localhost:5173` matches the Vite dev URL in `backend/.env`.

---

## 9. API Endpoint Documentation

Base URL: `/api`

| Module | Method & Path | Auth | Purpose |
|---|---|---|---|
| **Health** | `GET /api/health` | Public | Server & MongoDB Atlas connection status |
| **Auth** | `POST /api/auth/register` | Public | Register new farmer user & receive JWT |
| | `POST /api/auth/login` | Public | Authenticate user & receive JWT |
| | `GET /api/auth/me` | Bearer | Get current user profile & preferences |
| | `PUT /api/auth/me` | Bearer | Update user profile, farm settings, language, thresholds |
| | `PUT /api/auth/password` | Bearer | Change password |
| **Users** | `GET /api/users/profile` | Bearer | Alias for user profile |
| | `PUT /api/users/profile` | Bearer | Alias to update profile/settings |
| | `PUT /api/users/change-password` | Bearer | Alias to change password |
| **Farms** | `GET /api/farms` · `POST /api/farms` | Bearer | List (paginated) or create farm |
| | `GET /api/farms/:id` · `PUT /api/farms/:id` · `DELETE /api/farms/:id` | Bearer | View (with fields), update, or delete farm |
| **Fields** | `GET /api/fields` · `POST /api/fields` | Bearer | List (optional `?farmId=`) or create zone/field |
| | `GET /api/fields/:id` · `PUT /api/fields/:id` · `DELETE /api/fields/:id` | Bearer | View, update, or delete field |
| **Sensors** | `GET /api/sensors` · `POST /api/sensors` | Bearer | List (`?farmId=&category=`) or register sensor |
| | `GET /api/sensors/:id` · `PUT /api/sensors/:id` · `DELETE /api/sensors/:id` | Bearer | View, update status/battery, or delete sensor |
| **Readings** | `POST /api/readings` · `GET /api/readings` | Bearer | Ingest soil/env reading or query history (`?startDate=&endDate=&page=&limit=`) |
| | `GET /api/readings/latest` | Bearer | Latest sensor snapshots and recent readings |
| **Dashboard** | `GET /api/dashboard` | Bearer | Aggregated farm KPIs, sensor counts, moisture, weather, alerts, trend |
| **Crops** | `GET /api/crops` · `POST /api/crops` | Bearer | List or create crop cycle records |
| | `GET /api/crops/:id` · `PUT /api/crops/:id` · `DELETE /api/crops/:id` | Bearer | View, update, or delete crop record |
| **Disease** | `POST /api/disease/scan` | Bearer | Multer leaf image upload + demo/external AI service hook |
| | `GET /api/disease/history` | Bearer | Paginated disease scan history |
| | `GET /api/disease/:id/image` | Bearer | Authorized access to uploaded leaf image |
| | `DELETE /api/disease/:id` | Bearer | Delete scan & stored image file |
| **Irrigation** | `GET /api/irrigation` | Bearer | List irrigation decisions & sensor reliability summary |
| | `POST /api/irrigation/evaluate` | Bearer | Compute moisture-based decision (`Irrigate` / `Hold` / `Delay`) |
| | `POST /api/irrigation/:id/command` | Bearer | Record simulated `ON_SIMULATED` / `OFF` command (no hardware control) |
| | `PUT /api/irrigation/:id/schedule` | Bearer | Update schedule (`time`, `days`, `active`) |
| **Water** | `GET /api/water` · `POST /api/water` | Bearer | Water usage analytics (`daily`, `byZone`, savings) or log water event |
| **Simulator** | `POST /api/simulator/what-if` | Public | Stateless JS moisture/water/stress calculation |
| **Recommend** | `POST /api/recommendations` | Public | Rule-based crop suitability scoring |
| **Advisory** | `GET /api/advisory` · `POST /api/advisory` | Bearer | Multilingual (`en`, `ta`, `hi`) advisory tips & saved Q&A |
| **Notifications** | `GET /api/notifications` · `POST /api/notifications` | Bearer | List (`?category=&read=`) or create alert |
| | `PUT /api/notifications/read-all` · `PUT /api/notifications/:id/read` | Bearer | Mark all or single notification read/unread |
| | `DELETE /api/notifications/:id` | Bearer | Delete notification |
| **Reports** | `GET /api/reports/summary` | Bearer | Aggregated summary counts & water savings |
| | `GET /api/reports/soil` · `irrigation` · `water` | Bearer | Paginated date-filtered (`?startDate=&endDate=`) report data |
| | `GET /api/reports/export?type=soil` | Bearer | Download CSV (`type=soil`, `irrigation`, or `water`) |

---

## 10. Common Errors & Solutions

| Error | Cause | Solution |
|---|---|---|
| `Database is not connected` (`503`) | `MONGODB_URI` missing in `.env` or Atlas IP not whitelisted | Set valid `MONGODB_URI` in `backend/.env` and allow your IP in MongoDB Atlas Network Access |
| `MongoServerSelectionError` | Wrong password, unencoded special characters, or firewall blocking port 27017 | URL-encode special characters in password (`@` -> `%40`) and verify internet access |
| `Authentication required` (`401`) | Missing `Authorization: Bearer <token>` header | Login via `/api/auth/login` and pass the returned JWT token |
| `Only JPEG, PNG, and WEBP image uploads are permitted` (`400`) | Uploaded unsupported file type (e.g. PDF/SVG) | Upload a `.jpg`, `.png`, or `.webp` image under 5 MB |
| `CORS error in browser` | Frontend running on a different port than `CLIENT_URL` | Set `CLIENT_URL=http://localhost:5173` (or your active Vite port) in `backend/.env` |
