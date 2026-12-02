# Phase 7: Production Deployment & Infrastructure Setup
> **Status:** 🟡 **CONFIGURED IN REPO (Pending EC2 Origin Bring-Up)** · Ponytail Strict: Single EC2 instance running Next.js + Nginx + PM2  
> **Target:** AWS EC2 `c7i-flex.large` (`52.62.130.217` / Elastic IP), Nginx reverse proxy, PM2 cluster, and Cloudflare DNS/SSL.

---

## 1. Committed Infrastructure Artifacts
- **Nginx Config:** [`nginx/innovators.conf`](../../nginx/innovators.conf) (also mirrored in `scripts/nginx-innovators.conf`)
- **PM2 Ecosystem:** [`ecosystem.config.cjs`](../../ecosystem.config.cjs) (`innovators-app`, `instances: "max"`, `exec_mode: "cluster"`, `PORT: 3000`)
- **Deploy Script:** [`scripts/deploy-ec2.sh`](../../scripts/deploy-ec2.sh) (installs Nginx, Node.js 22 LTS, PM2; builds app; configures UFW; reloads PM2 & Nginx; verifies `:3000`, `:80`, and `/api/health`)

---

## 2. Instance Provisioning & Base Packages (Ubuntu 24.04 LTS)

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx git ufw redis-server
sudo npm install -g pm2
```

---

## 3. Nginx Reverse Proxy Configuration (`/etc/nginx/sites-available/innovators`)

Key settings from [`nginx/innovators.conf`](../../nginx/innovators.conf):
- `server_name innovators-global.com www.innovators-global.com app.innovators-global.com;`
- `large_client_header_buffers 4 64k;` + `proxy_buffer_size 128k;` / `proxy_buffers 4 256k;` (prevents `502 Bad Gateway` on Supabase auth cookies)
- `/_next/static/` proxied directly to `http://nextjs_cluster` with immutable 365-day cache headers
- `X-Forwarded-Proto` preserved from `$http_x_forwarded_proto` (fallback `$scheme`)
- WebSocket headers (`Upgrade`, `Connection 'upgrade'`, `proxy_buffering off`) for Supabase Realtime

> **SSL Alignment Note:** `nginx/innovators.conf` listens on port `80` (compatible with Cloudflare **Flexible** SSL). For Cloudflare **Full (Strict)**, add a `listen 443 ssl http2;` server block with a Cloudflare Origin Certificate per [`docs/VERCEL_TO_AWS_CLOUDFLARE_MIGRATION.md`](../VERCEL_TO_AWS_CLOUDFLARE_MIGRATION.md).

---

## 4. PM2 Cluster Deployment (`ecosystem.config.cjs`)

```javascript
module.exports = {
  apps: [
    {
      name: "innovators-app",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      instances: "max",
      exec_mode: "cluster",
      watch: false,
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
```

---

## 5. Deployment Verification Gates
1. `npm run db:check && npm run typecheck && npm run build`
2. On EC2: `bash scripts/deploy-ec2.sh`
3. Verify externally:
   - `curl -I https://innovators-global.com/api/health` -> `200`
   - `curl -I https://innovators-global.com/projects` -> `200`
   - `curl -I https://app.innovators-global.com/dashboard` -> `307` redirect to `https://innovators-global.com/auth/signin?next=...`
