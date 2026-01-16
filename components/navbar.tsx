"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Search,
  Menu,
  X,
  Home,
  Film,
  Tv,
  Heart,
  Bookmark,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/lib/store";

export function Navbar() {
  const { searchOpen, setSearchOpen } = useUIStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">
                A
              </span>
            </div>
            <span className="text-xl font-bold">AniVerse</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
            >
              <Home className="w-4 h-4" />
              Home
            </Link>
            <Link
              href="/anime?type=movie"
              className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
            >
              <Film className="w-4 h-4" />
              Movies
            </Link>
            <Link
              href="/anime?type=tv"
              className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
            >
              <Tv className="w-4 h-4" />
              TV Series
            </Link>
            <Link
              href="/favorites"
              className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
            >
              <Heart className="w-4 h-4" />
              Favorites
            </Link>
            <Link
              href="/watchlist"
              className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors"
            >
              <Bookmark className="w-4 h-4" />
              Watchlist
            </Link>
          </div>

          {/* Search & Mobile Menu */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="pb-4">
            <Link href="/search">
              <Input
                type="search"
                placeholder="Search anime..."
                className="w-full"
                autoFocus
              />
            </Link>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              href="/"
              className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Home className="w-4 h-4" />
              Home
            </Link>
            <Link
              href="/anime?type=movie"
              className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Film className="w-4 h-4" />
              Movies
            </Link>
            <Link
              href="/anime?type=tv"
              className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Tv className="w-4 h-4" />
              TV Series
            </Link>
            <Link
              href="/favorites"
              className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Heart className="w-4 h-4" />
              Favorites
            </Link>
            <Link
              href="/watchlist"
              className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Bookmark className="w-4 h-4" />
              Watchlist
            </Link>
            <Link
              href="/history"
              className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-accent"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Clock className="w-4 h-4" />
              Watch History
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
