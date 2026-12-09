# Interview Helper

Interview Helper is an MIT-licensed, self-hosted workspace for building résumés and cover letters, tracking applications, and preparing for interviews. It includes a web app, an Expo mobile client, and a remote MCP server.

## Run from source with Docker

```sh
git clone https://github.com/archivv-nptel/interview-helper.git
cd interview-helper
(
  set -euC
  umask 077
  auth_secret=$(openssl rand -hex 32)
  encryption_secret=$(openssl rand -hex 32)
  printf 'AUTH_SECRET=%s\nENCRYPTION_SECRET=%s\n' "$auth_secret" "$encryption_secret" > .env
)
docker compose up -d --build
```

Open **http://localhost:8080**. Compose builds `interview-helper:local` from this checkout and starts PostgreSQL 18.1, Redis 8.4.0, and SeaweedFS. The web port binds to loopback. Compose reads defaults from `.env.example` and overrides from your local `.env`. If you set `APP_URL` explicitly, update it whenever you change `APP_PORT`. To use filesystem storage, set `STORAGE_BACKEND=local` and `LOCAL_STORAGE_PATH=/app/data`. Compose mounts a named volume at that path. See the [Docker guide](docs/self-hosting/docker.mdx) for deployment details.

The setup command creates separate, persistent local secrets. For an existing `.env`, keep its settings and fill in `AUTH_SECRET` and `ENCRYPTION_SECRET` before the first start. Better Auth supports guest and email/password sign-in with the example configuration. OAuth and SMTP are optional. Set `SMTP_FROM` to a verified sender when configuring mail.

Core features run without AI credentials. Users can bring their own API key through Settings, or an administrator can set `AI_PROVIDER`, `AI_MODEL`, and any required credentials for a shared provider. For Ollama or another compatible service, use `AI_PROVIDER=openai-compatible` and an `AI_BASE_URL` reachable by the server (typically ending in `/v1`). Access to private endpoints requires `FLAG_ALLOW_UNSAFE_AI_BASE_URL=true` on a trusted instance.

SearXNG, Tavily, Firecrawl, and OlaCV are optional. See [.env.example](.env.example) for their settings. Offline installs can run `pnpm fonts:mirror --all --out fonts-mirror` while connected, then serve the output and set `FONT_MIRROR_URL`. Use `WEB_FONT_BASE_URL` for a Computer Modern-only mirror. See the [font guide](docs/self-hosting/fonts.mdx).

## Develop and test

Use Node.js 26.15.0 and pnpm 12.23.0.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm exec vp run --filter web --filter server bundle
```

For live source development, see the [development guide](docs/contributing/development.mdx). For mobile builds, set `EXPO_PUBLIC_APP_URL` to the HTTPS Interview Helper deployment and configure the matching association identifiers and signing credentials. Simulator builds with a local HTTP server use the development callback. For that isolated server, set `FLAG_ALLOW_UNSAFE_OAUTH_REDIRECT_URI=true` to allow the development callback. See [mobile development](apps/mobile/AGENTS.md) and the [MCP guide](docs/guides/using-the-mcp-server.mdx).

## License and credits

The original work was created by Amruth Pillai and contributors. Interview Helper retains the original [MIT license and copyright](LICENSE). The source uses the original internal `@reactive-resume/*` workspace names for compatibility.
