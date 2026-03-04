# WordGroup

Connections-style word game with a Spring Boot backend and React + TypeScript frontend.

## Features

- Multiple puzzle templates (16 words each, 4 groups of 4)
- NYT-style interaction model
- Max 4 mistakes
- Submit button validation
- One-away hint (3 out of 4 words from a real group)
- Hidden categories until a group is solved
- Difficulty labels revealed after solve (`Very Easy`, `Easy`, `Medium`, `Tricky`)

## Project Structure

- `backend/`: Java 17 + Spring Boot REST API
- `frontend/`: React + TypeScript (Vite)

## Run Backend

```bash
cd backend
mvn spring-boot:run
```

Backend endpoint:

- `GET http://localhost:8080/api/puzzles/next`

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

- `http://localhost:5173`

## Build

```bash
cd backend
mvn test

cd ../frontend
npm run build
```

Note: In this sandbox session, external dependency downloads were blocked, so package install/build was not executable here.
