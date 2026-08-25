# Nexus API Management & Gateway Platform

A developer-first API management platform for creating, documenting, testing, monitoring, securing, and operating enterprise REST & GraphQL microservices.

![Nexus API Management Platform](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop&q=80)

---

## 🌟 Key Features

- **🚀 High-Performance API Gateway & Ingress Proxy**: Low-latency reverse proxy with header rewriting, CORS preflights, and token validation.
- **⚡ Interactive API Console (Postman/Insomnia Equivalent)**: Live request builder with variable interpolation (`{{baseUrl}}`), query parameters, custom headers, bearer tokens, body formats, and instant cURL generation.
- **🔑 API Key & Scoped Token Management**: Provision scoped, rate-limited tokens (`sk_live_`, `sk_test_`, `pk_test_`) with granular RBAC permissions and one-time secret reveals.
- **📊 Real-Time Analytics & Traffic Monitoring**: Response-time percentiles (p50, p95, p99), error rates, throughput (RPS), and status code distributions (2xx, 4xx, 5xx) with visual charts.
- **🔍 Deep Ingress Audit Logs & Tracing**: Inspect raw incoming requests, HTTP headers, request/response bodies, client IP addresses, and latency metrics.
- **📚 Interactive OpenAPI 3.0 Documentation & SDK Code Generator**: Swagger 3.0 specification viewer with multi-language code snippets for cURL, JavaScript, Python, PHP, and Go.
- **🔔 Webhook Engine & Signature Verification**: Dispatch signed HMAC-SHA256 event payloads with delivery logs and retry capabilities.
- **🧪 Automated Contract Test Suites & SLA Monitoring**: Synthetic assertion runner evaluating HTTP status codes, latency thresholds, and JSON property matching.
- **🛡️ Edge Security & Rate Limiter**: Configurable Sliding Window Counter and Token Bucket algorithms, IP blocklist firewall, and HSTS/CORS header policies.
- **👥 Team Collaboration & RBAC**: Granular role-based access control (Owner, Admin, Developer, Viewer).
- **🌗 Developer-Focused UI**: Dark/Light mode support, responsive layout, keyboard-accessible controls.

---

## 🏗️ Architecture & Technology Stack

### Frontend
- **Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + Responsive Typography
- **Charts & Visualization**: Recharts (Area, Bar, Pie charts)
- **Icons**: Lucide React
- **Animations**: Motion (Layout transitions)

### Backend & API Gateway
- **Engine**: Node.js + Express + TypeScript (`tsx` execution)
- **Routing**: API Gateway (`/api/gateway/:apiKey/*`), Proxy Runner (`/api/proxy`), In-Memory / PostgreSQL-ready Store
- **Security**: HMAC-SHA256 signature generation, Token validation, Rate limiting

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- Node.js 20.x or higher
- npm 10.x or higher

### 2. Installation
```bash
git clone https://github.com/your-org/nexus-api-manager.git
cd nexus-api-manager
npm install
```

### 3. Environment Configuration
Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

Configuration parameters:
```env
PORT=3000
NODE_ENV=development
APP_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Running Development Server
```bash
npm run dev
```
The application will boot at `http://localhost:3000` with hot reload enabled.

### 5. Production Build
```bash
npm run build
npm start
```

---

## 📖 API Gateway Usage

### Gateway Invocation
Send requests through the unified gateway using your API Key:

```bash
curl -X GET "http://localhost:3000/api/gateway/sk_live_demo_99214/v1/customers" \
  -H "Accept: application/json"
```

### Gateway Response Headers
The gateway injects real-time rate limit and latency headers:
- `X-Gateway-Server`: `Nexus-API-Gateway/3.2.0`
- `X-RateLimit-Limit`: `600`
- `X-RateLimit-Remaining`: `598`
- `X-RateLimit-Reset`: `1740000000`
- `X-Response-Time`: `42ms`

---

## 🧪 Running Automated Tests

Run test suites directly in the browser UI or via backend endpoint:
```bash
curl -X POST "http://localhost:3000/api/test-runner/run-case" \
  -H "Content-Type: application/json" \
  -d '{
    "baseUrl": "http://localhost:3000",
    "testCase": {
      "id": "tc_1",
      "name": "Health Check",
      "method": "GET",
      "path": "/api/health",
      "assertions": [
        { "type": "status_code", "operator": "equals", "expectedValue": "200" }
      ]
    }
  }'
```

---

## 🔒 Security & RBAC Guidelines

| Role | Manage Gateways | Edit Endpoints | Create API Keys | Execute Tests | Edit Security | Manage Team |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Owner** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Admin** | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Developer** | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Viewer** | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |

---

## 📄 License
This project is licensed under the Apache-2.0 License.
