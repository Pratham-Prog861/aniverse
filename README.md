# AniVerse 🌌

AniVerse is a premium, high-performance anime streaming discovery platform built with **Next.js 15**, **Tailwind CSS 4**, and **TMDB API**. It features a sleek, modern UI inspired by top-tier streaming services like Netflix and Crunchyroll, with buttery-smooth animations and a focus on user experience.

![AniVerse Preview](https://via.placeholder.com/1200x600?text=AniVerse+Premium+Anime+Experience)

## ✨ Key Features

- **🎬 Dynamic Hero Section**: A cinematic carousel featuring curated anime with smooth cross-fade and scale transitions powered by Framer Motion.
- **🕒 Continue Watching**: Persistent watch history that tracks your progress across episodes and movies using local storage.
- **🔥 Trending & Top Rated**: Real-time data fetching for Trending, Recent Episodes, Top Airing TV Shows, and Top Rated Movies.
- **📱 Professional Grid Layout**: A responsive 2x6 grid system (on desktop) that optimizes content density while maintaining a clean aesthetic.
- **🔍 Smart Search**: Instant search functionality with intelligent suggestions and anime-specific filtering.
- **⚡ Performance Optimized**: GPU-accelerated animations and optimized image loading for a 60fps experience.
- **🛠️ Detailed Anime Pages**: Comprehensive information including overviews, ratings, seasons, and episode lists.

## 🚀 Tech Stack

- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) (with Persistence)
- **Data Fetching**: [SWR](https://swr.vercel.app/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **API**: [TMDB API](https://www.themoviedb.org/documentation/api)

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- pnpm / npm / yarn
- A TMDB API Key

### Installation

1. **Clone the repository**:

   ```bash
   git clone https://github.com/your-username/aniverse.git
   cd aniverse
   ```

2. **Install dependencies**:

   ```bash
   pnpm install
   ```

3. **Set up environment variables**:
   Create a `.env.local` file in the root directory and add your TMDB credentials:

   ```env
   NEXT_PUBLIC_TMDB_API_KEY=your_api_key_here
   NEXT_PUBLIC_TMDB_BASE_URL=https://api.themoviedb.org/3
   ```

4. **Run the development server**:

   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000) to see the app in action.

## 📁 Project Structure

- `app/`: Next.js App Router pages and layouts.
- `components/`: Reusable UI components (Hero, Carousel, AnimeCard, etc.).
- `lib/`: Utility functions, API clients, and state stores.
- `public/`: Static assets and images.

## 🎨 UI/UX Highlights

- **Glassmorphism**: Subtle backdrop blurs and semi-transparent elements for a modern feel.
- **Micro-interactions**: Hover effects on cards with image zooming and scale-up transitions.
- **Dynamic Grids**: Smart layout that adjusts rows based on content availability to eliminate empty spaces.
- **Dark Mode First**: A curated dark theme designed for comfortable long-term viewing.

---

Built with ❤️ by the AniVerse Team.
