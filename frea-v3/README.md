# frea api

nest + prisma + postgres. port 3000.

```
npm install
npm run prisma:generate
npm run migration:dev
npm run start:dev
```

`npm test`, `npm run test:e2e`, `npm run test:cov`.

swagger is at `/api/docs`.

env is `.env`. see `.env.example` for the db url, google maps, tfl, claude.
