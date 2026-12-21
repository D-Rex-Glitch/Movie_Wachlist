# Movie Watchlist & Review Management

A full-stack personal movie collection and review management web application built with **React + Vite + Tailwind CSS**, **Node.js + Express**, and **atomic JSON file storage**.

## Features

- **Movie Management**: Create, view, edit, and delete movie records manually (no external API or database required).
- **Watchlist Workflow**: Track movies across `PLANNED`, `WATCHING`, and `WATCHED` statuses with automatic `watchedDate` tracking.
- **Ratings & Reviews**: Assign personal ratings (`1–10`) and write/edit personal reviews.
- **Favorites**: Mark and unmark favorite films with a dedicated Favorites view.
- **Search & Filters**: Search by title and filter by genre, release year, watch status, and minimum rating.
- **Dashboard & Statistics**: Summary metrics plus interactive Recharts visualizations for genre distribution, monthly viewing activity, rating distribution, and total watch time.
- **Persistent JSON Storage**: Serialized write queue and atomic temp-file replacement in `server/data/movies.json`.

## Project Structure

```text
├── client/          # React + Vite + Tailwind CSS + Recharts frontend
├── server/          # Express REST API, validation, statistics, JSON store & tests
├── package.json     # Root workspace scripts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js `v20+` (tested with `v22.18.0`)
- npm `v10+`

### Installation

```bash
npm run install:all
```

### Optional: Seed Sample Data

Populate `server/data/movies.json` with 6 sample movies:

```bash
npm run seed
```

### Run in Development

Start both the Express API (`http://localhost:5000`) and Vite React app (`http://localhost:5173`):

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:server
npm run dev:client
```

### Run Tests & Production Build

```bash
npm test      # Runs backend API, validation, statistics & persistence tests
npm run build # Builds the React frontend bundle into client/dist
```

## REST API Endpoints

| Method & Route | Description |
| :--- | :--- |
| `GET /api/movies` | List movies (supports `search`, `genre`, `year`, `status`, `rating`, `minRating`, `isFavorite`) |
| `GET /api/movies/:id` | Retrieve a single movie by ID |
| `POST /api/movies` | Create a new movie record |
| `PUT /api/movies/:id` | Update movie details, status, rating, review, or favorite status |
| `DELETE /api/movies/:id` | Remove a movie record |
| `GET /api/statistics` | Return collection summary, genre distribution, viewing activity, and rating stats |
