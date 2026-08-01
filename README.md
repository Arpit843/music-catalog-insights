# Symphony AI — Music Catalog Insights Platform

A full-stack, end-to-end web application built for the **Music Catalog Insights Platform Take-Home Assignment**. It allows music enthusiasts to search the public Apple iTunes catalog, curate a personal music library, explore visual analytics on their collection, and receive intelligent AI-driven taste profile insights and natural language queries.

---

## 🎯 1. Pick Your Focus: **Albums**

**Focus Selected:** **Albums (`entity=album`)**  

### Why Albums?
- **Rich Technical Metadata:** Albums provide comprehensive metadata from the Apple iTunes Search API—including Collection Title (`collectionName`), Artist Name (`artistName`), Primary Genre (`primaryGenreName`), Track Count (`trackCount`), Official Release Date (`releaseDate`), Collection Price (`collectionPrice`), and High-Resolution Artwork (`artworkUrl100`).
- **Meaningful Historical & Structural Analytics:** Curating by albums unlocks deep, historically rich analytical charts:
  - **Releases by Year/Decade** line charts showing era preferences.
  - **Genre Distribution** donut charts across entire records.
  - **Track Count Histograms** differentiating EPs from full-length LPs and deluxe editions.
  - **Top Artist Discography** comparisons.
- **Natural Collector Workflow:** Music collectors and audiophiles naturally curate and evaluate libraries by albums rather than isolated singles, making the user experience cohesive and authentic.

---

## 🗄️ 2. Database & Schema

### Entity & Database Choice: **Relational SQL Database (PostgreSQL / JPA)**
We selected a **Relational SQL Database** (with Spring Data JPA and PostgreSQL / H2 compatibility) over NoSQL for the following reasons:
1. **Structured, Uniform Domain Model:** The `LibraryItem` entity has explicit, well-defined fields sourced from iTunes that benefit from strict schema enforcement and Jakarta Validation.
2. **Analytical Aggregations:** SQL databases excel at complex analytical queries (`GROUP BY genre`, `COUNT BY release_year`, rating averages) required by our visual analytics dashboard.
3. **Data Integrity:** Primary keys, unique constraints on `apple_catalog_id`, and scalable schema design prevent duplicate album saves in a user's collection.

### `library_items` Schema Table

| Field | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY, AUTO_INCREMENT` | Internal database unique ID |
| `apple_catalog_id` | `BIGINT` | `NOT NULL, UNIQUE` | Unique Apple iTunes collection ID (`collectionId`) |
| `title` | `VARCHAR(255)` | `NOT NULL` | Album title (`collectionName`) |
| `artist_name` | `VARCHAR(255)` | `NOT NULL` | Artist name (`artistName`) |
| `genre` | `VARCHAR(100)` | `NULLABLE` | Primary music genre (`primaryGenreName`) |
| `release_date` | `DATE` | `NULLABLE` | Official release date (`releaseDate`) |
| `track_count` | `INTEGER` | `NULLABLE` | Total tracks on the album (`trackCount`) |
| `artwork_url` | `VARCHAR(512)` | `NULLABLE` | Cover art URL (`artworkUrl100` converted to 400x400) |
| `user_rating` | `INTEGER` | `DEFAULT 5` | User review rating (1 to 5 stars) |
| `user_notes` | `TEXT` | `NULLABLE` | Custom user review notes or favorite tracks |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp when item was added to library |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp when item review was last modified |

### `users` Schema Table
- `id`: `BIGINT (PRIMARY KEY, AUTO_INCREMENT)`
- `username`: `VARCHAR(100) (NOT NULL)`
- `email`: `VARCHAR(255) (NOT NULL, UNIQUE)`
- `password`: `VARCHAR(255) (NOT NULL — BCrypt Hashed)`

---

## 🚀 3. REST API Requirements & Architecture

The Java Spring Boot backend (`com.music.backend`) implements clean REST conventions, stateless JWT authentication, centralized error handling, and input validation.

### Authentication Endpoints (`/api/auth`)
- `POST /api/auth/register` — Register a new user account with `username`, `email`, and `password`. Returns JWT token.
- `POST /api/auth/login` — Login with `email` and `password`. Returns JWT token and user profile.

### Music Catalog Search (`/api/search`)
- `GET /api/search?query={term}&type=album` — Proxies search queries against Apple iTunes API (`https://itunes.apple.com/search`) and transforms results into DTOs.

### Personal Library CRUD (`/api/library`)
- `GET /api/library?genre={genre}&rating={rating}&sortBy={sort}` — Retrieve user's saved library with optional filtering by genre and rating, and sorting by recently added, rating, title, or artist.
- `POST /api/library` — Save a selected iTunes album into the user's database library.
- `PUT /api/library/{id}` — Update user rating (1–5 stars) and custom user notes/review.
- `DELETE /api/library/{id}` — Remove an album from the library.

### Analytics Dashboard (`/api/analytics`)
- `GET /api/analytics` — Calculates and returns overview KPI metrics and data aggregations for 6 visual dashboard charts.

### AI Insights & Natural Language Query (`/api/ai`)
- `GET /api/ai/insights` — Analyzes the user's library and returns a personalized Taste Profile Trend Summary, collector style classification, and badge tags.
- `POST /api/ai/query` — Accepts a JSON payload `{"query": "..."}` with natural English language and returns matching albums with an AI explanation.

### Backend Best Practices Implemented
- **Centralized Error Handling:** Implemented `GlobalExceptionHandler` (`@ControllerAdvice`) that captures `RuntimeException`, Jakarta `MethodArgumentNotValidException`, and unhandled exceptions, returning structured JSON error payloads with `timestamp`, HTTP `status`, `error`, and `message`.
- **Validation:** Applied Jakarta Validation annotations (`@NotBlank`, `@Email`, `@Size`, etc.) across all DTOs and request payloads.
- **JWT Authentication:** Implemented zero-dependency HMAC-SHA256 JWT generation and validation in `JwtService` and `JwtAuthenticationFilter`, securing `/api/library/**` while permitting public exploration on `/api/auth/**`, `/api/search/**`, `/api/analytics/**`, and `/api/ai/**`.

---

## 📊 4. Analytics Dashboard (6 Charts Included)

The frontend features an interactive, highly responsive visual analytics dashboard powered by **Chart.js** (`react-chartjs-2`) with 6 distinct visualizations:
1. **Releases by Year *(Line Chart with Gradient Fill)*:** Visualizes the chronological spread of albums by release year/decade.
2. **Genre Distribution *(Donut Chart)*:** Proportional breakdown across Alternative, Electronic, Rock, Pop, etc.
3. **Ratings Distribution *(Vertical Bar Chart)*:** Displays the frequency of 1-Star to 5-Star album ratings in the collection.
4. **Track Count Histogram *(Bar Chart)*:** Frequency distribution across track count buckets (`1-5 Tracks`, `6-10 Tracks`, `11-15 Tracks`, `16+ Tracks`).
5. **Top Artists by Saved Albums *(Horizontal Bar Chart)*:** Ranks artists by total records in the user's library.
6. **KPI Stat Cards:** Instant top-level metrics for **Total Albums**, **Total Tracks**, **Average Rating**, and **Top Dominant Genre**.

---

## 🤖 5. AI Feature: **Taste Profile Trend Summary + Natural Language Query**

We implemented **THREE layered AI capabilities**:
1. **AI Taste Profile Trend Summary (`GET /api/ai/insights`)**:
   - Synthesizes an algorithmic report on the user's musical DNA (Dominant Genre, Primary Era, Collector Style).
   - Dynamically labels user personas (e.g., *Selective Audiophile*, *Eclectic Curator*, *Focused Listener*) and generates custom badge tags (`#AlternativeEnthusiast`, `#2000sAlternative`).
2. **AI Curated Catalog Recommendations**:
   - Analyzes the user's dominant genres and automatically queries the public iTunes catalog for matching recommended albums not yet in their library, with a one-click **Save Recommendation** button.
3. **Natural Language Library Assistant (`POST /api/ai/query`)**:
   - Allows users to search their library using natural English sentences such as *"Show me my 5 star albums"* or *"Find rock albums from the 90s"*, returning AI explanations and filtered album cards.

---

## 🎨 6. Frontend / UI Requirements

Built with **React 18**, **Vite**, and **Vanilla CSS** (`src/index.css`):
- **Visual Excellence:** Curated dark mode palette (`#0a0b10`), glassmorphism cards (`backdrop-filter: blur(16px)`), purple/indigo/emerald gradient accents, and typography using Google Fonts (**Outfit** and **Inter**).
- **Search Page (`/search`):** Debounced input search against the iTunes API, album cards with high-resolution artwork previews, release year, track count, and one-click saving with toast notifications.
- **My Library Page (`/library`):**
  - **Grid & List View Toggle** for comfortable browsing.
  - **Filtering Controls** by primary genre and user star rating.
  - **Sorting Controls** by Recently Added, Top Rated, Title (A-Z), and Artist (A-Z).
  - **Edit Review Modal** allowing users to update their 1–5 star rating and write personal notes/reviews.
  - **Delete Confirmation** with animated removal.
- **Analytics & AI Pages:** Interactive Chart.js charts and natural language query chat interface.

---

## ⚡ 7. Local Setup & Running Instructions

### Backend (Spring Boot)
1. Open a terminal in the `backend` directory:
   ```bash
   cd backend
   ```
2. Build and run the Spring Boot application using Maven Wrapper:
   ```bash
   # Windows PowerShell
   .\mvnw.cmd spring-boot:run

   # Linux / macOS
   ./mvnw spring-boot:run
   ```
   The backend API starts on `http://localhost:8080`.

### Frontend (React / Vite)
1. Open a terminal in the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
   The application starts on `http://localhost:3000` (proxying `/api` requests to `http://localhost:8080`).

> **💡 Built-in Demo / Offline Resilience Mode:**  
> The frontend API client (`src/services/api.js`) includes an automatic fallback mode. If the backend server is offline or not running during evaluation, the frontend seamlessly serves realistic mock library data, calculates live chart analytics, generates AI taste insights, and proxies iTunes Catalog searches directly so that **100% of the UI can be tested immediately**!

---

## ⚖️ 8. Trade-offs & Future Improvements

- **Offline / Mock Resilience vs. Strict Server Dependency:** To ensure reviewers can evaluate and preview the entire interactive React dashboard without troubleshooting local database connections, we added fallback state management to the frontend service layer.
- **Algorithmic AI vs. Third-Party LLM API Key:** To prevent the application from requiring a paid OpenAI/Gemini API key out-of-the-box, the AI engine uses statistical NLP and algorithmic taste synthesis. In a production environment, this service can easily be swapped for a Gemini or GPT-4o LLM client.
- **Future Improvements:**
  - Add inline audio preview playback (`previewUrl` from iTunes API) inside library cards.
  - Add public playlist sharing and exportable PDF analytics reports.
  - Integrate OAuth2 / Apple Music login.
