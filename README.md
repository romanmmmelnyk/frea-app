# FREA

Property lookup for the uk. next on the front, nest on the api, postgres under that.

## Run

Copy `env.example` to `.env` and fill the keys. db, jwt, google oauth, anthropic.

docker:

```
./docker-dev.sh start
```

- front: http://localhost:3004
- api: http://localhost:3000
- postgres: localhost:5432

same script takes `stop`, `restart`, `logs`, `clean`, `build`. or `docker compose up -d`.

without docker, two terminals. node 20.

```
cd frea-v3
npm install
npm run prisma:generate
npm run migration:dev
npm run start:dev
```

```
cd frea-client
npm install
npm run dev
```

client talks to `NEXT_PUBLIC_API_URL`, default `http://localhost:3000`.

private repo.
