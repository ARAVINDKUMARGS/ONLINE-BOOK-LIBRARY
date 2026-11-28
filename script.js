/* =========================================================
   LUMINARY — ONLINE BOOK LIBRARY
   Vanilla JS + LocalStorage State Management
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "luminary_online_library_v1";

  // -------------------------------------------------------
  // 1. Bespoke Editorial Book Cover Generator (SVG Data URI)
  // -------------------------------------------------------
  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function wrapLines(text, maxChars, maxLines) {
    const words = String(text || "").trim().split(/\s+/);
    const lines = [];
    let current = "";

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word.length > maxChars ? word.slice(0, maxChars - 1) + "…" : word;
        if (lines.length === maxLines) break;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    return lines.slice(0, maxLines);
  }

  function pickPaletteForGenre(genre) {
    const g = String(genre || "").toLowerCase();
    if (g.includes("science")) return ["#0c192c", "#1d3557", "#f59e0b"];
    if (g.includes("fantasy")) return ["#1b102f", "#3c1e5b", "#fbbf24"];
    if (g.includes("mystery") || g.includes("thriller")) return ["#18181b", "#3f1d28", "#fb7185"];
    if (g.includes("classic")) return ["#1d1812", "#433120", "#f59e0b"];
    if (g.includes("history")) return ["#1a1d24", "#2f3644", "#eab308"];
    if (g.includes("technology")) return ["#091a24", "#12384c", "#38bdf8"];
    if (g.includes("philosophy")) return ["#141b29", "#27344f", "#f59e0b"];
    if (g.includes("biography")) return ["#1b1c26", "#313347", "#fb923c"];
    return ["#0f172a", "#1e293b", "#f59e0b"];
  }

  function buildMotifSvg(motif, accent) {
    switch (motif) {
      case "orbital":
        return `
          <circle cx="150" cy="235" r="54" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>
          <ellipse cx="150" cy="235" rx="84" ry="28" transform="rotate(-22 150 235)" fill="none" stroke="${accent}" stroke-opacity="0.7" stroke-width="1.6"/>
          <circle cx="150" cy="235" r="18" fill="${accent}" fill-opacity="0.85"/>
          <circle cx="216" cy="206" r="5" fill="#f8fafc"/>`;
      case "compass":
        return `
          <circle cx="150" cy="236" r="56" fill="none" stroke="${accent}" stroke-opacity="0.4" stroke-width="1.5"/>
          <polygon points="150,172 162,236 150,298 138,236" fill="${accent}" fill-opacity="0.75"/>
          <polygon points="90,236 150,224 210,236 150,248" fill="#f8fafc" fill-opacity="0.5"/>`;
      case "mountain":
        return `
          <polygon points="56,290 124,184 188,290" fill="${accent}" fill-opacity="0.28"/>
          <polygon points="122,290 182,198 244,290" fill="${accent}" fill-opacity="0.55"/>
          <circle cx="204" cy="176" r="16" fill="${accent}" fill-opacity="0.85"/>`;
      case "waves":
        return `
          <path d="M40 220 Q95 190 150 220 T260 220" fill="none" stroke="${accent}" stroke-width="2.2" stroke-opacity="0.8"/>
          <path d="M40 245 Q95 215 150 245 T260 245" fill="none" stroke="${accent}" stroke-width="1.8" stroke-opacity="0.55"/>
          <path d="M40 270 Q95 240 150 270 T260 270" fill="none" stroke="#f8fafc" stroke-width="1.3" stroke-opacity="0.35"/>`;
      case "geometric":
        return `
          <rect x="106" y="192" width="88" height="88" transform="rotate(45 150 236)" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.75"/>
          <rect x="118" y="204" width="64" height="64" fill="none" stroke="#f8fafc" stroke-width="1.4" stroke-opacity="0.45"/>
          <circle cx="150" cy="236" r="10" fill="${accent}"/>`;
      case "crown":
        return `
          <path d="M88 264 L102 206 L132 234 L150 192 L168 234 L198 206 L212 264 Z" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="88" y1="276" x2="212" y2="276" stroke="${accent}" stroke-width="2" stroke-opacity="0.7"/>`;
      default:
        return `
          <circle cx="150" cy="236" r="48" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.8"/>
          <circle cx="150" cy="236" r="28" fill="${accent}" fill-opacity="0.2"/>
          <path d="M150 180 L150 292 M94 236 L206 236" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.2"/>`;
    }
  }

  function generateCoverDataUri({ title, author, genre, palette, motif }) {
    const [bg1, bg2, accent] = palette || pickPaletteForGenre(genre);
    const titleLines = wrapLines(title, 18, 3);
    const safeAuthor = escapeXml(author || "Unknown Author");
    const safeGenre = escapeXml((genre || "Collection").toUpperCase());

    const titleSvg = titleLines
      .map((line, i) => {
        const y = 74 + i * 28;
        return `<text x="154" y="${y}" text-anchor="middle" fill="#f8fafc" font-family="Georgia, serif" font-size="22" font-weight="700">${escapeXml(line)}</text>`;
      })
      .join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="440" viewBox="0 0 300 440">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="300" height="440" fill="url(#g)"/>
      <rect x="0" y="0" width="14" height="440" fill="#000000" fill-opacity="0.28"/>
      <line x1="15" y1="0" x2="15" y2="440" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
      <rect x="24" y="20" width="256" height="400" rx="4" fill="none" stroke="${accent}" stroke-opacity="0.38" stroke-width="1.4"/>
      <text x="154" y="44" text-anchor="middle" fill="${accent}" font-family="Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="2.2">${safeGenre}</text>
      ${titleSvg}
      ${buildMotifSvg(motif || "geometric", accent)}
      <line x1="76" y1="348" x2="232" y2="348" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.2"/>
      <text x="154" y="378" text-anchor="middle" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="13" font-weight="600">${safeAuthor}</text>
      <text x="154" y="402" text-anchor="middle" fill="${accent}" fill-opacity="0.75" font-family="Arial, sans-serif" font-size="9" letter-spacing="1.6">LUMINARY EDITION</text>
    </svg>`;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  // -------------------------------------------------------
  // 2. Sample Catalog Data (16 Curated Books)
  // -------------------------------------------------------
  const SAMPLE_BOOK_SPECS = [
    {
      id: "book-1",
      title: "Dune",
      author: "Frank Herbert",
      genre: "Science Fiction",
      year: 1965,
      rating: 4.9,
      featured: true,
      createdAt: 1700000010000,
      palette: ["#1e130c", "#522b12", "#f59e0b"],
      motif: "orbital",
      description:
        "Set on the desert planet Arrakis, Dune follows young Paul Atreides as noble houses battle for control of the universe's most valuable resource: the spice melange. A sweeping saga of ecology, politics, and destiny."
    },
    {
      id: "book-2",
      title: "Project Hail Mary",
      author: "Andy Weir",
      genre: "Science Fiction",
      year: 2021,
      rating: 4.9,
      featured: true,
      createdAt: 1700000020000,
      palette: ["#091526", "#16324f", "#38bdf8"],
      motif: "orbital",
      description:
        "Ryland Grace awakens aboard a solitary spacecraft light-years from Earth with no memory of his mission. Piecing together clues from the stars, he discovers an unlikely friendship that could save humanity."
    },
    {
      id: "book-3",
      title: "Atomic Habits",
      author: "James Clear",
      genre: "Self-Development",
      year: 2018,
      rating: 4.8,
      featured: true,
      createdAt: 1700000030000,
      palette: ["#111827", "#243047", "#fbbf24"],
      motif: "geometric",
      description:
        "An actionable blueprint showing how tiny daily improvements compound into remarkable long-term results. Explains cue, craving, response, and reward loops to build good habits and break bad ones."
    },
    {
      id: "book-4",
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      genre: "Fantasy",
      year: 1937,
      rating: 4.9,
      featured: true,
      createdAt: 1700000040000,
      palette: ["#0e2019", "#1e4231", "#fbbf24"],
      motif: "mountain",
      description:
        "Bilbo Baggins enjoys a quiet life in the Shire until the wizard Gandalf and a company of dwarves sweep him into an unforgettable quest to reclaim the Lonely Mountain from the dragon Smaug."
    },
    {
      id: "book-5",
      title: "1984",
      author: "George Orwell",
      genre: "Classic Literature",
      year: 1949,
      rating: 4.8,
      featured: false,
      createdAt: 1700000050000,
      palette: ["#18141c", "#3a1b24", "#f43f5e"],
      motif: "geometric",
      description:
        "In a bleak totalitarian future ruled by Big Brother, Winston Smith works at the Ministry of Truth rewriting history—until forbidden thoughts spark a dangerous rebellion of the mind."
    },
    {
      id: "book-6",
      title: "The Midnight Library",
      author: "Matt Haig",
      genre: "Fiction",
      year: 2020,
      rating: 4.4,
      featured: false,
      createdAt: 1700000060000,
      palette: ["#0d172a", "#1f3258", "#fbbf24"],
      motif: "compass",
      description:
        "Between life and death lies a library containing infinite books—each offering Nora Seed the chance to experience a different life she could have lived had she made different choices."
    },
    {
      id: "book-7",
      title: "Sapiens: A Brief History of Humankind",
      author: "Yuval Noah Harari",
      genre: "History",
      year: 2011,
      rating: 4.7,
      featured: false,
      createdAt: 1700000070000,
      palette: ["#1c1917", "#443427", "#f59e0b"],
      motif: "waves",
      description:
        "From foraging bands in East Africa to the Silicon Age, Harari traces how shared myths, agriculture, empires, and science transformed Homo sapiens into the dominant species on Earth."
    },
    {
      id: "book-8",
      title: "The Silent Patient",
      author: "Alex Michaelides",
      genre: "Mystery & Thriller",
      year: 2019,
      rating: 4.5,
      featured: false,
      createdAt: 1700000080000,
      palette: ["#16161e", "#352130", "#fb7185"],
      motif: "waves",
      description:
        "Famous painter Alicia Berenson hasn't spoken a single word since the night her husband was murdered. Criminal psychotherapist Theo Faber becomes obsessed with uncovering the truth behind her silence."
    },
    {
      id: "book-9",
      title: "Thinking, Fast and Slow",
      author: "Daniel Kahneman",
      genre: "Non-Fiction",
      year: 2011,
      rating: 4.6,
      featured: false,
      createdAt: 1700000090000,
      palette: ["#111c2d", "#1d3a5f", "#f59e0b"],
      motif: "compass",
      description:
        "Nobel laureate Daniel Kahneman unveils the two systems that drive how we think: fast, intuitive System 1 and slow, deliberate System 2—revealing the cognitive biases behind everyday choices."
    },
    {
      id: "book-10",
      title: "Meditations",
      author: "Marcus Aurelius",
      genre: "Philosophy",
      year: 180,
      rating: 4.7,
      featured: false,
      createdAt: 1700000100000,
      palette: ["#171b26", "#2c3448", "#eab308"],
      motif: "crown",
      description:
        "Private reflections written by Roman Emperor Marcus Aurelius on Stoic virtue, resilience, humility, and living in harmony with reason amid the pressures of leadership."
    },
    {
      id: "book-11",
      title: "Clean Code",
      author: "Robert C. Martin",
      genre: "Technology",
      year: 2008,
      rating: 4.7,
      featured: false,
      createdAt: 1700000110000,
      palette: ["#091a24", "#11394d", "#38bdf8"],
      motif: "geometric",
      description:
        "A practical handbook of agile software craftsmanship filled with principles, patterns, and case studies showing how to write readable, maintainable, and resilient code."
    },
    {
      id: "book-12",
      title: "Pride and Prejudice",
      author: "Jane Austen",
      genre: "Classic Literature",
      year: 1813,
      rating: 4.6,
      featured: false,
      createdAt: 1700000120000,
      palette: ["#201424", "#46264d", "#fbbf24"],
      motif: "crown",
      description:
        "With sparkling wit and sharp social observation, Elizabeth Bennet navigates family expectations, misunderstandings, and the proud Mr. Darcy in Regency-era England."
    },
    {
      id: "book-13",
      title: "Steve Jobs",
      author: "Walter Isaacson",
      genre: "Biography",
      year: 2011,
      rating: 4.6,
      featured: false,
      createdAt: 1700000130000,
      palette: ["#13161f", "#2b3040", "#fb923c"],
      motif: "geometric",
      description:
        "Based on more than forty interviews with Steve Jobs and over a hundred colleagues, Isaacson chronicles the intense creativity and perfectionism that revolutionized personal computing and mobile devices."
    },
    {
      id: "book-14",
      title: "The Name of the Wind",
      author: "Patrick Rothfuss",
      genre: "Fantasy",
      year: 2007,
      rating: 4.8,
      featured: false,
      createdAt: 1700000140000,
      palette: ["#151326", "#31244d", "#f59e0b"],
      motif: "waves",
      description:
        "Kvothe, a legendary arcanist and musician hiding as a humble innkeeper, recounts the true story of his turbulent youth, his days at the University, and his search for the mysterious Chandrian."
    },
    {
      id: "book-15",
      title: "Educated",
      author: "Tara Westover",
      genre: "Biography",
      year: 2018,
      rating: 4.7,
      featured: false,
      createdAt: 1700000150000,
      palette: ["#171e26", "#283f4d", "#fbbf24"],
      motif: "mountain",
      description:
        "Born to survivalists in the mountains of Idaho, Tara Westover never set foot in a classroom until age seventeen—yet her relentless pursuit of knowledge led her all the way to Cambridge University."
    },
    {
      id: "book-16",
      title: "The Pragmatic Programmer",
      author: "David Thomas & Andrew Hunt",
      genre: "Technology",
      year: 1999,
      rating: 4.8,
      featured: false,
      createdAt: 1700000160000,
      palette: ["#0b1a22", "#163c48", "#fbbf24"],
      motif: "compass",
      description:
        "Timeless lessons on software engineering craftsmanship—covering orthogonality, tracer bullets, automation, and continuous learning for developers at every stage of their career."
    }
  ];

  function createInitialState() {
    const books = SAMPLE_BOOK_SPECS.map((spec) => ({
      id: spec.id,
      title: spec.title,
      author: spec.author,
      genre: spec.genre,
      year: spec.year,
      rating: spec.rating,
      description: spec.description,
      coverUrl: generateCoverDataUri(spec),
      fallbackCover: generateCoverDataUri(spec),
      featured: spec.featured,
      isCustom: false,
      createdAt: spec.createdAt
    }));

    return {
      books,
      favorites: ["book-1", "book-2", "book-3", "book-4"],
      readingStatuses: {
        "book-5": "Completed",
        "book-3": "Completed",
        "book-2": "Currently Reading",
        "book-14": "Want to Read",
        "book-10": "Want to Read"
      }
    };
  }

  // -------------------------------------------------------
  // 3. Persistent State (LocalStorage)
  // -------------------------------------------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.books)) {
        const fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      return {
        books: parsed.books,
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        readingStatuses:
          parsed.readingStatuses && typeof parsed.readingStatuses === "object"
            ? parsed.readingStatuses
            : {}
      };
    } catch (err) {
      console.error("Failed to read state from LocalStorage:", err);
      return createInitialState();
    }
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      console.error("Failed to save state to LocalStorage:", err);
    }
  }

  let state = loadState();

  const ui = {
    currentView: "dashboard",
    searchQuery: "",
    selectedGenre: "all",
    sortBy: "recent-desc",
    libraryTab: "all",
    activeBookId: null
  };

  // -------------------------------------------------------
  // 4. DOM Elements
  // -------------------------------------------------------
  const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarOverlay: document.getElementById("sidebarOverlay"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    navItems: document.querySelectorAll(".nav-item[data-view]"),
    views: document.querySelectorAll(".view"),
    pageTitle: document.getElementById("pageTitle"),
    pageSubtitle: document.getElementById("pageSubtitle"),

    // Counts & stats
    navCatalogCount: document.getElementById("navCatalogCount"),
    navLibraryCount: document.getElementById("navLibraryCount"),
    navFavoritesCount: document.getElementById("navFavoritesCount"),
    sidebarGoalLabel: document.getElementById("sidebarGoalLabel"),
    sidebarProgressBar: document.getElementById("sidebarProgressBar"),
    sidebarProgressFill: document.getElementById("sidebarProgressFill"),

    statTotalBooks: document.getElementById("statTotalBooks"),
    statFavoriteBooks: document.getElementById("statFavoriteBooks"),
    statTotalGenres: document.getElementById("statTotalGenres"),
    statCompletedBooks: document.getElementById("statCompletedBooks"),

    // Dashboard sections
    heroSpotlight: document.getElementById("heroSpotlight"),
    featuredBooksGrid: document.getElementById("featuredBooksGrid"),
    recentlyAddedGrid: document.getElementById("recentlyAddedGrid"),
    popularBooksGrid: document.getElementById("popularBooksGrid"),
    viewRecentCatalogBtn: document.getElementById("viewRecentCatalogBtn"),
    viewPopularCatalogBtn: document.getElementById("viewPopularCatalogBtn"),

    // Search & Catalog controls
    globalSearchInput: document.getElementById("globalSearchInput"),
    clearGlobalSearch: document.getElementById("clearGlobalSearch"),
    catalogSearchInput: document.getElementById("catalogSearchInput"),
    clearCatalogSearch: document.getElementById("clearCatalogSearch"),
    genreFilter: document.getElementById("genreFilter"),
    sortSelect: document.getElementById("sortSelect"),
    genreChips: document.getElementById("genreChips"),
    catalogResultCount: document.getElementById("catalogResultCount"),
    catalogGrid: document.getElementById("catalogGrid"),
    catalogEmptyState: document.getElementById("catalogEmptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),

    // My Library
    statusTabs: document.querySelectorAll(".status-tab[data-status]"),
    tabCountAll: document.getElementById("tabCountAll"),
    tabCountWant: document.getElementById("tabCountWant"),
    tabCountReading: document.getElementById("tabCountReading"),
    tabCountCompleted: document.getElementById("tabCountCompleted"),
    libraryGrid: document.getElementById("libraryGrid"),
    libraryEmptyState: document.getElementById("libraryEmptyState"),
    libraryEmptyTitle: document.getElementById("libraryEmptyTitle"),
    libraryEmptyText: document.getElementById("libraryEmptyText"),

    // Favorites
    favoritesCountLabel: document.getElementById("favoritesCountLabel"),
    favoritesGrid: document.getElementById("favoritesGrid"),
    favoritesEmptyState: document.getElementById("favoritesEmptyState"),

    // Book Details Modal
    bookDetailsModal: document.getElementById("bookDetailsModal"),
    closeDetailsModal: document.getElementById("closeDetailsModal"),
    detailCover: document.getElementById("detailCover"),
    detailGenre: document.getElementById("detailGenre"),
    detailYear: document.getElementById("detailYear"),
    detailCustomBadge: document.getElementById("detailCustomBadge"),
    detailStars: document.getElementById("detailStars"),
    detailRating: document.getElementById("detailRating"),
    detailTitle: document.getElementById("detailTitle"),
    detailAuthor: document.getElementById("detailAuthor"),
    detailDescription: document.getElementById("detailDescription"),
    detailStatusSelect: document.getElementById("detailStatusSelect"),
    detailStatusPill: document.getElementById("detailStatusPill"),
    detailFavoriteBtn: document.getElementById("detailFavoriteBtn"),
    detailFavoriteLabel: document.getElementById("detailFavoriteLabel"),
    detailLibraryActionBtn: document.getElementById("detailLibraryActionBtn"),
    detailLibraryActionLabel: document.getElementById("detailLibraryActionLabel"),

    // Add Book Modal
    addBookModal: document.getElementById("addBookModal"),
    closeAddModal: document.getElementById("closeAddModal"),
    cancelAddBookBtn: document.getElementById("cancelAddBookBtn"),
    addBookForm: document.getElementById("addBookForm"),
    bookTitle: document.getElementById("bookTitle"),
    bookAuthor: document.getElementById("bookAuthor"),
    bookGenre: document.getElementById("bookGenre"),
    bookYear: document.getElementById("bookYear"),
    bookRating: document.getElementById("bookRating"),
    bookCoverUrl: document.getElementById("bookCoverUrl"),
    bookDescription: document.getElementById("bookDescription"),

    // Confirm Reset Modal
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    confirmModal: document.getElementById("confirmModal"),
    cancelConfirmBtn: document.getElementById("cancelConfirmBtn"),
    confirmResetBtn: document.getElementById("confirmResetBtn"),

    // Open Add Modal triggers
    topbarAddBookBtn: document.getElementById("topbarAddBookBtn"),
    sidebarAddBookBtn: document.getElementById("sidebarAddBookBtn"),
    mobileAddBookBtn: document.getElementById("mobileAddBookBtn"),

    toastContainer: document.getElementById("toastContainer")
  };

  // -------------------------------------------------------
  // 5. Helpers
  // -------------------------------------------------------
  function isFavorite(bookId) {
    return state.favorites.includes(bookId);
  }

  function getReadingStatus(bookId) {
    return state.readingStatuses[bookId] || "";
  }

  function getBookById(bookId) {
    return state.books.find((b) => b.id === bookId) || null;
  }

  function getUniqueGenres() {
    const set = new Set(state.books.map((b) => b.genre.trim()).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  function getStatusClass(status) {
    if (status === "Want to Read") return "status-want";
    if (status === "Currently Reading") return "status-reading";
    if (status === "Completed") return "status-completed";
    return "";
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function renderStarIcons(rating) {
    const full = Math.floor(rating);
    const hasHalf = rating - full >= 0.4;
    let html = "";
    for (let i = 1; i <= 5; i++) {
      if (i <= full) {
        html += `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      } else if (i === full + 1 && hasHalf) {
        html += `<svg viewBox="0 0 24 24" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      } else {
        html += `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      }
    }
    return html;
  }

  function getBookCoverSrc(book) {
    return book.coverUrl || book.fallbackCover || generateCoverDataUri(book);
  }

  function attachCoverFallbacks(container) {
    const images = container.querySelectorAll("img[data-fallback]");
    images.forEach((img) => {
      img.addEventListener("error", function onErr() {
        img.removeEventListener("error", onErr);
        const fallback = img.getAttribute("data-fallback");
        if (fallback && img.src !== fallback) {
          img.src = fallback;
        }
      });
    });
  }

  // -------------------------------------------------------
  // 6. Toast Notifications
  // -------------------------------------------------------
  function showToast(message, type = "info") {
    const iconSvg =
      type === "success"
        ? `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
        : type === "warning"
          ? `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
          : `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
    el.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-exit");
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  // -------------------------------------------------------
  // 7. State Mutations
  // -------------------------------------------------------
  function toggleFavorite(bookId) {
    const book = getBookById(bookId);
    if (!book) return;

    const index = state.favorites.indexOf(bookId);
    if (index === -1) {
      state.favorites.push(bookId);
      showToast(`Added "${book.title}" to Favorites`, "success");
    } else {
      state.favorites.splice(index, 1);
      showToast(`Removed "${book.title}" from Favorites`, "info");
    }

    saveState(state);
    renderAll();
    if (ui.activeBookId === bookId && !el.bookDetailsModal.hidden) {
      syncDetailsModal(bookId);
    }
  }

  function setReadingStatus(bookId, status) {
    const book = getBookById(bookId);
    if (!book) return;

    if (!status) {
      if (state.readingStatuses[bookId]) {
        delete state.readingStatuses[bookId];
        showToast(`Removed "${book.title}" from My Library`, "info");
      }
    } else {
      const existed = Boolean(state.readingStatuses[bookId]);
      state.readingStatuses[bookId] = status;
      showToast(
        existed
          ? `Updated "${book.title}" to ${status}`
          : `Saved "${book.title}" (${status}) to My Library`,
        "success"
      );
    }

    saveState(state);
    renderAll();
    if (ui.activeBookId === bookId && !el.bookDetailsModal.hidden) {
      syncDetailsModal(bookId);
    }
  }

  function addNewBook(bookInput) {
    const fallbackCover = generateCoverDataUri({
      title: bookInput.title,
      author: bookInput.author,
      genre: bookInput.genre,
      motif: "compass"
    });

    const newBook = {
      id: `book-custom-${Date.now()}`,
      title: bookInput.title,
      author: bookInput.author,
      genre: bookInput.genre,
      year: bookInput.year,
      rating: bookInput.rating,
      description: bookInput.description,
      coverUrl: bookInput.coverUrl || fallbackCover,
      fallbackCover,
      featured: false,
      isCustom: true,
      createdAt: Date.now()
    };

    state.books.unshift(newBook);
    saveState(state);
    renderAll();
    showToast(`"${newBook.title}" added to the library!`, "success");
  }

  function resetAllData() {
    state = createInitialState();
    saveState(state);
    ui.searchQuery = "";
    ui.selectedGenre = "all";
    ui.sortBy = "recent-desc";
    ui.libraryTab = "all";
    el.globalSearchInput.value = "";
    el.catalogSearchInput.value = "";
    toggleClearButtons();
    renderAll();
    showToast("Demo library data restored", "info");
  }

  // -------------------------------------------------------
  // 8. Card Builders
  // -------------------------------------------------------
  function createBookCardHtml(book) {
    const fav = isFavorite(book.id);
    const status = getReadingStatus(book.id);
    const statusClass = getStatusClass(status);
    const coverSrc = getBookCoverSrc(book);
    const fallback = book.fallbackCover || generateCoverDataUri(book);

    return `
      <article class="book-card" data-book-id="${escapeHtml(book.id)}">
        <div class="book-cover-wrap" data-action="open-details" data-id="${escapeHtml(book.id)}">
          <img src="${escapeHtml(coverSrc)}" data-fallback="${escapeHtml(fallback)}" alt="Cover of ${escapeHtml(book.title)}" loading="lazy" />
          <div class="book-cover-overlay"></div>
          <button
            type="button"
            class="card-fav-btn ${fav ? "is-favorite" : ""}"
            data-action="toggle-favorite"
            data-id="${escapeHtml(book.id)}"
            aria-label="${fav ? "Remove from favorites" : "Add to favorites"}"
            aria-pressed="${fav}"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          ${status ? `<span class="card-status-chip ${statusClass}">${escapeHtml(status)}</span>` : ""}
        </div>

        <div class="book-card-body">
          <div class="book-meta-top">
            <span class="genre-pill" title="${escapeHtml(book.genre)}">${escapeHtml(book.genre)}</span>
            <span class="rating-pill" title="Rating: ${book.rating} out of 5">
              <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              ${Number(book.rating).toFixed(1)}
            </span>
          </div>

          <h3 class="book-title" data-action="open-details" data-id="${escapeHtml(book.id)}">${escapeHtml(book.title)}</h3>
          <p class="book-author">${escapeHtml(book.author)} • ${escapeHtml(book.year)}</p>

          <div class="book-card-actions">
            <button type="button" class="btn btn-secondary btn-details" data-action="open-details" data-id="${escapeHtml(book.id)}">
              Book Details
            </button>
            <button
              type="button"
              class="btn-quick-save ${status ? "in-library" : ""}"
              data-action="quick-library"
              data-id="${escapeHtml(book.id)}"
              title="${status ? `In My Library (${status})` : "Add to My Library"}"
              aria-label="${status ? `In My Library (${status})` : "Add to My Library"}"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function createLibraryCardHtml(book, currentStatus) {
    const fav = isFavorite(book.id);
    const coverSrc = getBookCoverSrc(book);
    const fallback = book.fallbackCover || generateCoverDataUri(book);

    return `
      <article class="library-card" data-book-id="${escapeHtml(book.id)}">
        <div class="library-card-cover" data-action="open-details" data-id="${escapeHtml(book.id)}">
          <img src="${escapeHtml(coverSrc)}" data-fallback="${escapeHtml(fallback)}" alt="Cover of ${escapeHtml(book.title)}" loading="lazy" />
        </div>

        <div class="library-card-body">
          <div class="library-card-top">
            <span class="genre-pill">${escapeHtml(book.genre)}</span>
            <button
              type="button"
              class="icon-btn ${fav ? "is-favorite" : ""}"
              style="width:32px;height:32px;${fav ? "color:#fb7185;border-color:rgba(244,63,94,0.45);background:rgba(244,63,94,0.12);" : ""}"
              data-action="toggle-favorite"
              data-id="${escapeHtml(book.id)}"
              aria-label="${fav ? "Remove from favorites" : "Add to favorites"}"
            >
              <svg viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
          </div>

          <h3 class="library-card-title" data-action="open-details" data-id="${escapeHtml(book.id)}">${escapeHtml(book.title)}</h3>
          <p class="library-card-author">${escapeHtml(book.author)} • ★ ${Number(book.rating).toFixed(1)}</p>

          <div class="library-status-row">
            <label class="sr-only" for="lib-status-${escapeHtml(book.id)}">Reading status for ${escapeHtml(book.title)}</label>
            <select
              id="lib-status-${escapeHtml(book.id)}"
              class="status-select"
              data-action="change-status"
              data-id="${escapeHtml(book.id)}"
            >
              <option value="Want to Read" ${currentStatus === "Want to Read" ? "selected" : ""}>Want to Read</option>
              <option value="Currently Reading" ${currentStatus === "Currently Reading" ? "selected" : ""}>Currently Reading</option>
              <option value="Completed" ${currentStatus === "Completed" ? "selected" : ""}>Completed</option>
            </select>

            <div class="library-card-actions">
              <button type="button" class="btn btn-secondary" data-action="open-details" data-id="${escapeHtml(book.id)}">Details</button>
              <button type="button" class="btn btn-remove-lib" data-action="remove-library" data-id="${escapeHtml(book.id)}">Remove</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  // -------------------------------------------------------
  // 9. View Renderers
  // -------------------------------------------------------
  function renderStatsAndSidebar() {
    const totalBooks = state.books.length;
    const favoriteCount = state.favorites.filter((id) => Boolean(getBookById(id))).length;
    const genreCount = getUniqueGenres().length;
    const savedIds = Object.keys(state.readingStatuses).filter((id) => Boolean(getBookById(id)));
    const completedCount = savedIds.filter((id) => state.readingStatuses[id] === "Completed").length;

    el.statTotalBooks.textContent = String(totalBooks);
    el.statFavoriteBooks.textContent = String(favoriteCount);
    el.statTotalGenres.textContent = String(genreCount);
    el.statCompletedBooks.textContent = String(completedCount);

    el.navCatalogCount.textContent = String(totalBooks);
    el.navLibraryCount.textContent = String(savedIds.length);
    el.navFavoritesCount.textContent = String(favoriteCount);

    const goalTarget = Math.max(savedIds.length, 5);
    const pct = Math.min(100, Math.round((completedCount / goalTarget) * 100));
    el.sidebarGoalLabel.textContent = `${completedCount} / ${goalTarget}`;
    el.sidebarProgressBar.setAttribute("aria-valuenow", String(pct));
    el.sidebarProgressFill.style.width = `${pct}%`;
  }

  function renderDashboard() {
    // Spotlight: currently reading book, or top featured book
    const readingId = Object.keys(state.readingStatuses).find(
      (id) => state.readingStatuses[id] === "Currently Reading" && getBookById(id)
    );
    const spotlightBook = (readingId && getBookById(readingId)) || state.books[0];

    if (spotlightBook) {
      const coverSrc = getBookCoverSrc(spotlightBook);
      const fallback = spotlightBook.fallbackCover || generateCoverDataUri(spotlightBook);
      const tag = readingId ? "Currently Reading" : "Editor's Pick";
      el.heroSpotlight.innerHTML = `
        <div class="spotlight-cover">
          <img src="${escapeHtml(coverSrc)}" data-fallback="${escapeHtml(fallback)}" alt="Cover of ${escapeHtml(spotlightBook.title)}" />
        </div>
        <div class="spotlight-info">
          <span class="spotlight-tag">${tag}</span>
          <h3 class="spotlight-title">${escapeHtml(spotlightBook.title)}</h3>
          <p class="spotlight-author">${escapeHtml(spotlightBook.author)} • ${escapeHtml(spotlightBook.genre)}</p>
          <div class="spotlight-meta">
            <span class="rating-pill">
              <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              ${Number(spotlightBook.rating).toFixed(1)}
            </span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="open-details" data-id="${escapeHtml(spotlightBook.id)}">
              View Book
            </button>
          </div>
        </div>
      `;
      attachCoverFallbacks(el.heroSpotlight);
    }

    // Featured Books (up to 4)
    const featured = state.books.filter((b) => b.featured).slice(0, 4);
    const featuredList = featured.length ? featured : state.books.slice(0, 4);
    el.featuredBooksGrid.innerHTML = featuredList.map(createBookCardHtml).join("");
    attachCoverFallbacks(el.featuredBooksGrid);

    // Recently Added (latest 4 by createdAt)
    const recent = [...state.books].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
    el.recentlyAddedGrid.innerHTML = recent.map(createBookCardHtml).join("");
    attachCoverFallbacks(el.recentlyAddedGrid);

    // Popular Books (top 4 by rating)
    const popular = [...state.books].sort((a, b) => b.rating - a.rating).slice(0, 4);
    el.popularBooksGrid.innerHTML = popular.map(createBookCardHtml).join("");
    attachCoverFallbacks(el.popularBooksGrid);
  }

  function renderGenreControls() {
    const genres = getUniqueGenres();

    if (ui.selectedGenre !== "all" && !genres.includes(ui.selectedGenre)) {
      ui.selectedGenre = "all";
    }

    el.genreFilter.innerHTML =
      `<option value="all">All Genres (${state.books.length})</option>` +
      genres
        .map((genre) => {
          const count = state.books.filter((b) => b.genre === genre).length;
          return `<option value="${escapeHtml(genre)}">${escapeHtml(genre)} (${count})</option>`;
        })
        .join("");

    el.genreFilter.value = ui.selectedGenre;

    const chips = [
      `<button type="button" class="genre-chip ${ui.selectedGenre === "all" ? "active" : ""}" data-genre="all">All</button>`,
      ...genres.map(
        (genre) =>
          `<button type="button" class="genre-chip ${ui.selectedGenre === genre ? "active" : ""}" data-genre="${escapeHtml(genre)}">${escapeHtml(genre)}</button>`
      )
    ];
    el.genreChips.innerHTML = chips.join("");
  }

  function getFilteredCatalogBooks() {
    const q = ui.searchQuery.trim().toLowerCase();

    const filtered = state.books.filter((book) => {
      const matchesGenre = ui.selectedGenre === "all" || book.genre === ui.selectedGenre;
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q)
      );
    });

    filtered.sort((a, b) => {
      if (ui.sortBy === "title-asc") return a.title.localeCompare(b.title);
      if (ui.sortBy === "rating-desc") return b.rating - a.rating || a.title.localeCompare(b.title);
      return b.createdAt - a.createdAt;
    });

    return filtered;
  }

  function renderCatalog() {
    renderGenreControls();
    el.sortSelect.value = ui.sortBy;

    const books = getFilteredCatalogBooks();
    el.catalogResultCount.textContent = `${books.length} ${books.length === 1 ? "book" : "books"}`;

    if (books.length === 0) {
      el.catalogGrid.innerHTML = "";
      el.catalogGrid.classList.add("hidden");
      el.catalogEmptyState.classList.remove("hidden");
      return;
    }

    el.catalogEmptyState.classList.add("hidden");
    el.catalogGrid.classList.remove("hidden");
    el.catalogGrid.innerHTML = books.map(createBookCardHtml).join("");
    attachCoverFallbacks(el.catalogGrid);
  }

  function renderMyLibrary() {
    const savedEntries = Object.entries(state.readingStatuses)
      .map(([id, status]) => ({ book: getBookById(id), status }))
      .filter((entry) => Boolean(entry.book));

    const wantCount = savedEntries.filter((e) => e.status === "Want to Read").length;
    const readingCount = savedEntries.filter((e) => e.status === "Currently Reading").length;
    const completedCount = savedEntries.filter((e) => e.status === "Completed").length;

    el.tabCountAll.textContent = String(savedEntries.length);
    el.tabCountWant.textContent = String(wantCount);
    el.tabCountReading.textContent = String(readingCount);
    el.tabCountCompleted.textContent = String(completedCount);

    el.statusTabs.forEach((tab) => {
      const isActive = tab.dataset.status === ui.libraryTab;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    const filtered =
      ui.libraryTab === "all"
        ? savedEntries
        : savedEntries.filter((e) => e.status === ui.libraryTab);

    if (filtered.length === 0) {
      el.libraryGrid.innerHTML = "";
      el.libraryGrid.classList.add("hidden");
      el.libraryEmptyState.classList.remove("hidden");
      if (ui.libraryTab === "all") {
        el.libraryEmptyTitle.textContent = "Your personal library is empty";
        el.libraryEmptyText.textContent =
          "Save books from the catalog to track what you want to read, are currently reading, or have completed.";
      } else {
        el.libraryEmptyTitle.textContent = `No "${ui.libraryTab}" books yet`;
        el.libraryEmptyText.textContent =
          "Update a book's reading status from the catalog or details modal to organize it under this tab.";
      }
      return;
    }

    el.libraryEmptyState.classList.add("hidden");
    el.libraryGrid.classList.remove("hidden");
    el.libraryGrid.innerHTML = filtered
      .map(({ book, status }) => createLibraryCardHtml(book, status))
      .join("");
    attachCoverFallbacks(el.libraryGrid);
  }

  function renderFavorites() {
    const favBooks = state.favorites.map(getBookById).filter(Boolean);
    el.favoritesCountLabel.textContent = `${favBooks.length} ${favBooks.length === 1 ? "favorite" : "favorites"}`;

    if (favBooks.length === 0) {
      el.favoritesGrid.innerHTML = "";
      el.favoritesGrid.classList.add("hidden");
      el.favoritesEmptyState.classList.remove("hidden");
      return;
    }

    el.favoritesEmptyState.classList.add("hidden");
    el.favoritesGrid.classList.remove("hidden");
    el.favoritesGrid.innerHTML = favBooks.map(createBookCardHtml).join("");
    attachCoverFallbacks(el.favoritesGrid);
  }

  function renderAll() {
    renderStatsAndSidebar();
    renderDashboard();
    renderCatalog();
    renderMyLibrary();
    renderFavorites();
  }

  // -------------------------------------------------------
  // 10. Navigation & Responsive Sidebar
  // -------------------------------------------------------
  const VIEW_META = {
    dashboard: {
      title: "Dashboard",
      subtitle: "Overview of your digital collection & reading progress"
    },
    catalog: {
      title: "Book Catalog",
      subtitle: "Search, filter by genre, and discover books to read next"
    },
    library: {
      title: "My Library",
      subtitle: "Organize books across Want to Read, Currently Reading, and Completed"
    },
    favorites: {
      title: "Favorites",
      subtitle: "Your personal shortlist of beloved books"
    }
  };

  function navigateTo(viewName) {
    if (!VIEW_META[viewName]) return;
    ui.currentView = viewName;

    el.views.forEach((section) => {
      section.classList.toggle("active", section.id === `view-${viewName}`);
    });

    el.navItems.forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle("active", active);
      if (active) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    el.pageTitle.textContent = VIEW_META[viewName].title;
    el.pageSubtitle.textContent = VIEW_META[viewName].subtitle;

    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openMobileSidebar() {
    el.sidebar.classList.add("open");
    el.sidebarOverlay.classList.add("visible");
    el.mobileMenuBtn.setAttribute("aria-expanded", "true");
  }

  function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarOverlay.classList.remove("visible");
    el.mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  // -------------------------------------------------------
  // 11. Modals (Details, Add Book, Confirm Reset)
  // -------------------------------------------------------
  function syncDetailsModal(bookId) {
    const book = getBookById(bookId);
    if (!book) return;

    const coverSrc = getBookCoverSrc(book);
    const fallback = book.fallbackCover || generateCoverDataUri(book);
    el.detailCover.src = coverSrc;
    el.detailCover.alt = `Cover of ${book.title}`;
    el.detailCover.onerror = function () {
      el.detailCover.onerror = null;
      el.detailCover.src = fallback;
    };

    el.detailGenre.textContent = book.genre;
    el.detailYear.textContent = String(book.year);
    el.detailCustomBadge.classList.toggle("hidden", !book.isCustom);

    el.detailStars.innerHTML = renderStarIcons(book.rating);
    el.detailRating.textContent = `${Number(book.rating).toFixed(1)} / 5.0`;
    el.detailTitle.textContent = book.title;
    el.detailAuthor.textContent = `by ${book.author}`;
    el.detailDescription.textContent = book.description;

    const status = getReadingStatus(bookId);
    el.detailStatusSelect.value = status;
    el.detailStatusPill.textContent = status || "Not Saved";
    el.detailStatusPill.className = `status-pill ${getStatusClass(status)}`;

    const fav = isFavorite(bookId);
    el.detailFavoriteBtn.classList.toggle("is-favorite", fav);
    el.detailFavoriteBtn.setAttribute("aria-pressed", String(fav));
    el.detailFavoriteLabel.textContent = fav ? "Favorited" : "Add to Favorites";

    el.detailLibraryActionLabel.textContent = status ? "Remove from Library" : "Add to My Library";
  }

  function openBookDetailsModal(bookId) {
    const book = getBookById(bookId);
    if (!book) return;
    ui.activeBookId = bookId;
    syncDetailsModal(bookId);
    el.bookDetailsModal.hidden = false;
    document.body.style.overflow = "hidden";
    el.closeDetailsModal.focus();
  }

  function closeBookDetailsModal() {
    el.bookDetailsModal.hidden = true;
    ui.activeBookId = null;
    restoreBodyScrollIfNoModals();
  }

  function clearFormErrors() {
    const fields = [
      ["bookTitle", "errorTitle"],
      ["bookAuthor", "errorAuthor"],
      ["bookGenre", "errorGenre"],
      ["bookYear", "errorYear"],
      ["bookRating", "errorRating"],
      ["bookCoverUrl", "errorCoverUrl"],
      ["bookDescription", "errorDescription"]
    ];
    fields.forEach(([inputId, errorId]) => {
      const inputEl = document.getElementById(inputId);
      const errorEl = document.getElementById(errorId);
      if (inputEl && inputEl.closest(".form-group")) {
        inputEl.closest(".form-group").classList.remove("has-error");
      }
      if (errorEl) errorEl.textContent = "";
    });
  }

  function setFieldError(inputEl, errorId, message) {
    const group = inputEl.closest(".form-group");
    if (group) group.classList.add("has-error");
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message;
  }

  function openAddBookModal() {
    closeMobileSidebar();
    el.addBookForm.reset();
    clearFormErrors();
    el.addBookModal.hidden = false;
    document.body.style.overflow = "hidden";
    el.bookTitle.focus();
  }

  function closeAddBookModal() {
    el.addBookModal.hidden = true;
    restoreBodyScrollIfNoModals();
  }

  function openConfirmModal() {
    closeMobileSidebar();
    el.confirmModal.hidden = false;
    document.body.style.overflow = "hidden";
    el.cancelConfirmBtn.focus();
  }

  function closeConfirmModal() {
    el.confirmModal.hidden = true;
    restoreBodyScrollIfNoModals();
  }

  function restoreBodyScrollIfNoModals() {
    if (el.bookDetailsModal.hidden && el.addBookModal.hidden && el.confirmModal.hidden) {
      document.body.style.overflow = "";
    }
  }

  function validateAndSubmitBookForm(event) {
    event.preventDefault();
    clearFormErrors();

    const title = el.bookTitle.value.trim();
    const author = el.bookAuthor.value.trim();
    const genre = el.bookGenre.value.trim();
    const yearRaw = el.bookYear.value.trim();
    const ratingRaw = el.bookRating.value.trim();
    const coverUrl = el.bookCoverUrl.value.trim();
    const description = el.bookDescription.value.trim();

    let isValid = true;
    let firstInvalid = null;

    if (!title) {
      setFieldError(el.bookTitle, "errorTitle", "Book title is required.");
      firstInvalid = firstInvalid || el.bookTitle;
      isValid = false;
    }

    if (!author) {
      setFieldError(el.bookAuthor, "errorAuthor", "Author name is required.");
      firstInvalid = firstInvalid || el.bookAuthor;
      isValid = false;
    }

    if (!genre) {
      setFieldError(el.bookGenre, "errorGenre", "Please select or enter a genre.");
      firstInvalid = firstInvalid || el.bookGenre;
      isValid = false;
    }

    const year = Number(yearRaw);
    const maxYear = new Date().getFullYear() + 1;
    if (!yearRaw) {
      setFieldError(el.bookYear, "errorYear", "Publication year is required.");
      firstInvalid = firstInvalid || el.bookYear;
      isValid = false;
    } else if (!Number.isInteger(year) || year < 1 || year > maxYear) {
      setFieldError(el.bookYear, "errorYear", `Enter a valid year between 1 and ${maxYear}.`);
      firstInvalid = firstInvalid || el.bookYear;
      isValid = false;
    }

    const rating = Number(ratingRaw);
    if (!ratingRaw) {
      setFieldError(el.bookRating, "errorRating", "Rating is required.");
      firstInvalid = firstInvalid || el.bookRating;
      isValid = false;
    } else if (Number.isNaN(rating) || rating < 1 || rating > 5) {
      setFieldError(el.bookRating, "errorRating", "Rating must be between 1.0 and 5.0.");
      firstInvalid = firstInvalid || el.bookRating;
      isValid = false;
    }

    if (coverUrl) {
      try {
        const parsedUrl = new URL(coverUrl);
        if (!["http:", "https:", "data:"].includes(parsedUrl.protocol)) {
          throw new Error("Unsupported protocol");
        }
      } catch {
        setFieldError(
          el.bookCoverUrl,
          "errorCoverUrl",
          "Enter a valid http(s) image URL, or leave blank for an auto-generated cover."
        );
        firstInvalid = firstInvalid || el.bookCoverUrl;
        isValid = false;
      }
    }

    if (!description) {
      setFieldError(el.bookDescription, "errorDescription", "Description is required.");
      firstInvalid = firstInvalid || el.bookDescription;
      isValid = false;
    } else if (description.length < 10) {
      setFieldError(el.bookDescription, "errorDescription", "Description must be at least 10 characters.");
      firstInvalid = firstInvalid || el.bookDescription;
      isValid = false;
    }

    if (!isValid) {
      if (firstInvalid) firstInvalid.focus();
      showToast("Please fix the highlighted form fields", "warning");
      return;
    }

    addNewBook({
      title,
      author,
      genre,
      year,
      rating: Math.round(rating * 10) / 10,
      coverUrl,
      description
    });

    closeAddBookModal();
  }

  // -------------------------------------------------------
  // 12. Search & Filter Sync
  // -------------------------------------------------------
  function toggleClearButtons() {
    const hasQuery = ui.searchQuery.trim().length > 0;
    el.clearGlobalSearch.classList.toggle("hidden", !hasQuery);
    el.clearCatalogSearch.classList.toggle("hidden", !hasQuery);
  }

  function updateSearchQuery(value, switchToCatalog = false) {
    ui.searchQuery = value;
    if (el.globalSearchInput.value !== value) el.globalSearchInput.value = value;
    if (el.catalogSearchInput.value !== value) el.catalogSearchInput.value = value;
    toggleClearButtons();
    renderCatalog();

    if (switchToCatalog && ui.currentView !== "catalog" && value.trim().length > 0) {
      navigateTo("catalog");
    }
  }

  // -------------------------------------------------------
  // 13. Event Listeners
  // -------------------------------------------------------
  function bindEvents() {
    // Sidebar navigation
    el.navItems.forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.view));
    });

    // Mobile drawer
    el.mobileMenuBtn.addEventListener("click", openMobileSidebar);
    el.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
    el.sidebarOverlay.addEventListener("click", closeMobileSidebar);

    // Quick navigation buttons & stat cards
    document.addEventListener("click", (event) => {
      const navTarget = event.target.closest("[data-navigate]");
      if (navTarget) {
        navigateTo(navTarget.dataset.navigate);
        return;
      }

      const actionEl = event.target.closest("[data-action]");
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      const id = actionEl.dataset.id;

      if (action === "open-details") {
        openBookDetailsModal(id);
      } else if (action === "toggle-favorite") {
        event.stopPropagation();
        toggleFavorite(id);
      } else if (action === "quick-library") {
        event.stopPropagation();
        const current = getReadingStatus(id);
        if (current) {
          setReadingStatus(id, "");
        } else {
          setReadingStatus(id, "Want to Read");
        }
      } else if (action === "remove-library") {
        setReadingStatus(id, "");
      }
    });

    // Keyboard activation for stat cards
    document.querySelectorAll(".stat-card[data-navigate]").forEach((card) => {
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateTo(card.dataset.navigate);
        }
      });
    });

    // Delegated change for library status selects
    el.libraryGrid.addEventListener("change", (event) => {
      const select = event.target.closest('select[data-action="change-status"]');
      if (select) {
        setReadingStatus(select.dataset.id, select.value);
      }
    });

    // Dashboard shortcut links
    el.viewRecentCatalogBtn.addEventListener("click", () => {
      ui.sortBy = "recent-desc";
      renderCatalog();
      navigateTo("catalog");
    });

    el.viewPopularCatalogBtn.addEventListener("click", () => {
      ui.sortBy = "rating-desc";
      renderCatalog();
      navigateTo("catalog");
    });

    // Search inputs
    el.globalSearchInput.addEventListener("input", (e) => {
      updateSearchQuery(e.target.value, true);
    });

    el.catalogSearchInput.addEventListener("input", (e) => {
      updateSearchQuery(e.target.value, false);
    });

    el.clearGlobalSearch.addEventListener("click", () => {
      updateSearchQuery("", false);
      el.globalSearchInput.focus();
    });

    el.clearCatalogSearch.addEventListener("click", () => {
      updateSearchQuery("", false);
      el.catalogSearchInput.focus();
    });

    // Genre filter & chips & sort
    el.genreFilter.addEventListener("change", (e) => {
      ui.selectedGenre = e.target.value;
      renderCatalog();
    });

    el.genreChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".genre-chip[data-genre]");
      if (!chip) return;
      ui.selectedGenre = chip.dataset.genre;
      renderCatalog();
    });

    el.sortSelect.addEventListener("change", (e) => {
      ui.sortBy = e.target.value;
      renderCatalog();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      ui.selectedGenre = "all";
      updateSearchQuery("", false);
    });

    // My Library status tabs
    el.statusTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        ui.libraryTab = tab.dataset.status;
        renderMyLibrary();
      });
    });

    // Book Details Modal events
    el.closeDetailsModal.addEventListener("click", closeBookDetailsModal);
    el.bookDetailsModal.addEventListener("click", (e) => {
      if (e.target === el.bookDetailsModal) closeBookDetailsModal();
    });

    el.detailFavoriteBtn.addEventListener("click", () => {
      if (ui.activeBookId) toggleFavorite(ui.activeBookId);
    });

    el.detailStatusSelect.addEventListener("change", (e) => {
      if (ui.activeBookId) setReadingStatus(ui.activeBookId, e.target.value);
    });

    el.detailLibraryActionBtn.addEventListener("click", () => {
      if (!ui.activeBookId) return;
      const current = getReadingStatus(ui.activeBookId);
      setReadingStatus(ui.activeBookId, current ? "" : "Want to Read");
    });

    // Add Book Modal triggers & form
    [el.topbarAddBookBtn, el.sidebarAddBookBtn, el.mobileAddBookBtn].forEach((btn) => {
      btn.addEventListener("click", openAddBookModal);
    });

    el.closeAddModal.addEventListener("click", closeAddBookModal);
    el.cancelAddBookBtn.addEventListener("click", closeAddBookModal);
    el.addBookModal.addEventListener("click", (e) => {
      if (e.target === el.addBookModal) closeAddBookModal();
    });
    el.addBookForm.addEventListener("submit", validateAndSubmitBookForm);

    // Confirm Reset Modal
    el.resetDemoBtn.addEventListener("click", openConfirmModal);
    el.cancelConfirmBtn.addEventListener("click", closeConfirmModal);
    el.confirmModal.addEventListener("click", (e) => {
      if (e.target === el.confirmModal) closeConfirmModal();
    });
    el.confirmResetBtn.addEventListener("click", () => {
      resetAllData();
      closeConfirmModal();
    });

    // Escape key closes active modal or mobile drawer
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!el.bookDetailsModal.hidden) closeBookDetailsModal();
      else if (!el.addBookModal.hidden) closeAddBookModal();
      else if (!el.confirmModal.hidden) closeConfirmModal();
      else if (el.sidebar.classList.contains("open")) closeMobileSidebar();
    });
  }

  // -------------------------------------------------------
  // 14. Initialize App
  // -------------------------------------------------------
  bindEvents();
  renderAll();
})();
