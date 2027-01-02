import { useEffect, useMemo, useState } from 'react';
import { subscribeToStoreProducts } from '../lib/realtime';
import type { StoreProject } from '../types';

const fallbackStoreProjects: StoreProject[] = [
  {
    id: 'store-scada-digital-twin',
    projectId: 'scada-digital-twin',
    title: 'Physics-Aware Digital Twin for SCADA Anomaly & Attack Detection',
    description: 'Production-ready Cyber-Physical Digital Twin system integrating real-time SCADA telemetry simulation (IEC 60870-5-104), physics-informed conservation equations, and deep sequence ML models (PyTorch LSTM + Random Forest) with IEEE paper.',
    price: 999,
    imageUrl: '/thumbnails/scada_digital_twin.png',
    category: 'Cyber-Physical & AI',
  },
  {
    id: 'store-better-prompt',
    projectId: 'better-prompt',
    title: 'Better Prompt — Multi-Language Prompt Engineering Suite',
    description: 'Production-grade cognitive prompt engineering engine with 4 frameworks (Structured, CO-STAR, CRISPE, XML), zero cloud token overhead, and offline Ollama refinement.',
    price: 699,
    imageUrl: '/thumbnails/better_prompt.png',
    category: 'AI & Tools',
  },
  {
    id: 'store-prepforge',
    projectId: 'prepforge-platform',
    title: 'PrepForge — Technical Placement & Code Practice SaaS Platform',
    description: 'Complete placement prep SaaS with isolated Web Worker Python code runner sandbox, 8-step Excel roadmap integration, and timed exam grading.',
    price: 799,
    imageUrl: '/previews/prepforge-platform.webp',
    category: 'Full Stack',
  },
  {
    id: 'store-nothing-dialer',
    projectId: 'nothing-dialer',
    title: 'Nothing Dialer — Minimalist AMOLED Android Dialer & Telecom Suite',
    description: 'Production-oriented custom Android phone dialer combining the minimalist dot-matrix aesthetic of Nothing OS with native Android InCallService telecom APIs.',
    price: 649,
    imageUrl: '/previews/nothing-dialer.webp',
    category: 'Mobile & Android',
  },
  {
    id: 'store-liquid-glass-ui',
    projectId: 'liquid-glass-ui',
    title: 'Liquid Glass UI — Physical Jetpack Compose & AGSL Optical Engine',
    description: 'Physical liquid glass UI engine with real-time ray refraction, 7-band spectral dispersion, and live optical studio.',
    price: 599,
    imageUrl: '/previews/liquid-glass-ui.webp',
    category: 'Mobile & Android',
  },
  {
    id: 'store-beatwave',
    projectId: 'beatwave-music',
    title: 'BeatWave — Next-Gen Android Streaming & Music Player',
    description: 'Flagship Android music player showcasing physical liquid glass design, dynamic visualizers, and offline/streaming playback.',
    price: 699,
    imageUrl: '/previews/beatwave-music.webp',
    category: 'Mobile & Android',
  },
  {
    id: 'store-retromusic',
    projectId: 'retromusic-player',
    title: 'RetroMusic — Vinyl Turntable & Glassmorphic Android Player',
    description: 'Luxury retro Android music player with spinning vinyl turntable physics, floating particles, and 5-band studio equalizer.',
    price: 549,
    imageUrl: '/thumbnails/retromusic_app.png',
    category: 'Mobile & Android',
  },
  {
    id: 'store-course-completion',
    projectId: 'chrome-coursera-assistant',
    title: 'Course Completion Assistant (Manifest V3 Extension)',
    description: 'Enterprise-grade Chrome Extension for online learners with Always-Active persistence, universal media acceleration, and telemetry dashboard.',
    price: 499,
    imageUrl: '/thumbnails/course_completion_assistant.png',
    category: 'Utilities',
  },
  {
    id: 'store-utsav-ai',
    projectId: 'eventara-utsav-ai',
    title: 'Eventara (Utsav AI) — Editorial Celebration & Event Planner',
    description: 'Full-stack cultural event planning platform with deterministic INR budget allocator, 3D WebGL stage visualizer, and vendor milestones.',
    price: 799,
    imageUrl: '/previews/eventara-utsav-ai.webp',
    demoUrl: 'https://eventara-planner.vercel.app',
    category: 'Full Stack',
  },
  {
    id: 'store-faminas-restaurant',
    projectId: 'faminas-african-american-restaurant',
    title: "Famina's Kitchen & Lounge — Restaurant & Ordering Platform",
    description: 'Full-stack African & American culinary ordering platform with real-time cart, table reservations, catering wizard, and Firebase backend.',
    price: 749,
    imageUrl: '/thumbnails/faminas_restaurant.png',
    category: 'Full Stack',
  },
  {
    id: 'store-alfaz-lyrics',
    projectId: 'alfaz-lyrics',
    title: 'Alfaaz — Yeh Jawaani Hai Deewani Kinetic Typography',
    description: 'Cinematic typographic lyric experience with Apple Music fluid mesh background, 100% YouTube audio sync, and Polaroid memories.',
    price: 499,
    imageUrl: '/thumbnails/alfaz_lyrics.png',
    category: 'Web & Animation',
  },
  {
    id: 'store-romantic-birthday',
    projectId: 'romantic-birthday-wish',
    title: 'Romantic Birthday Wish & Love Journey Web Experience',
    description: 'Glassmorphism-powered interactive romantic journey with ambient piano Web Audio, 3D wax seal love letter, and interactive cake.',
    price: 449,
    imageUrl: '/thumbnails/romantic_birthday_wish.png',
    category: 'Web & Animation',
  },
  {
    id: 'store-sunflower-love-letter',
    projectId: 'sunflower-love-letter',
    title: 'Solstice & You — 3D Procedural Sunflower & Love Letter',
    description: 'Procedural 3D Fibonacci sunflower in Blender (bpy) paired with an interactive Three.js heliotropic love letter web experience.',
    price: 499,
    imageUrl: '/thumbnails/sunflower_love_letter.png',
    category: '3D & Creative Tech',
  },
  {
    id: 'store-synapse-ai',
    projectId: 'synapse-ai',
    title: 'Synapse AI - Multimodal Screen & Real-Time Voice Agent',
    description: 'Next-generation AI voice and vision copilot designed for low-latency live dialogue, active desktop screen-share analysis, interactive visual troubleshooting, and intelligent code inspection.',
    price: 649,
    demoUrl: 'https://aaryan-synapse-ai.vercel.app/',
    imageUrl: '/previews/synapse-ai.webp',
    category: 'AI / ML',
  },
  {
    id: 'store-paste2plan',
    projectId: 'paste2plan',
    title: 'Paste2Plan - Voice & Text AI Agile Project Planning Engine',
    description: 'Intelligent Flutter mobile app that converts unstructured voice notes, meeting transcripts, or specifications into structured agile sprints, task backlogs, and notifications.',
    price: 599,
    imageUrl: '/thumbnails/paste2plan.png',
    category: 'Mobile & AI',
  },
  {
    id: 'store-anything-downloader',
    projectId: 'anything-downloader',
    title: 'Anything-Downloader - Universal Media Processing Suite',
    description: 'Universal multi-platform media downloader (YouTube, Instagram, TikTok, X, Facebook) with adaptive stream muxing, audio extraction, and Docker deployment.',
    price: 499,
    imageUrl: '/previews/anything-downloader.webp',
    category: 'Full Stack',
  },
  {
    id: 'store-ai-based-cc',
    projectId: 'ai-based-cc',
    title: 'AI Based Career Counseling (AI-Based-C-C)',
    description: 'AI-driven student guidance and career roadmap platform featuring interactive aptitude tests, domain pathways, and institute dashboards.',
    price: 499,
    demoUrl: 'https://aaryaninvincible.github.io/AI-Based-C-C/',
    imageUrl: '/previews/ai-based-cc.webp',
    category: 'AI / ML',
  },
  {
    id: 'store-gesture-x',
    projectId: 'gesture-x',
    title: 'GestureX — Real-Time Computer Vision & Meta SAM Suite',
    description: 'Flagship spatial AI platform integrating 21-joint MediaPipe hand landmark tracking, zero-shot Meta SAM object segmentation, touchless air-mouse, and real-time inpainting canvas.',
    price: 599,
    demoUrl: '/demos/GestureX/index.html',
    imageUrl: '/previews/gesture-x.webp',
    category: 'AI / ML',
  },
  {
    id: 'store-research-paper-platform',
    projectId: 'research-paper-management-platform',
    title: 'Research Paper Management Platform',
    description: 'End-to-end intelligent research paper platform featuring PDF metadata extraction, semantic vector search, AI summarization, and peer review workflows.',
    price: 699,
    demoUrl: '/demos/research-paper-management-platform/index.html',
    imageUrl: '/previews/research-paper-management-platform.webp',
    category: 'Full Stack',
  },
  {
    id: 'store-windows11-clone',
    projectId: 'ghp-149-windows11-clone',
    title: 'Windows 11 Clone',
    description: 'A premium CSS & React reproduction of the Windows 11 desktop experience, complete with an interactive Start Menu, taskbar, widgets, and draggable windows.',
    price: 399,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Windows11%20Clone/',
    imageUrl: '/previews/ghp-149-windows11-clone.webp',
  },
  {
    id: 'store-excel-ai',
    projectId: 'ghp-42-excelai-editor',
    title: 'Excel AI Editor',
    description: 'AI-powered spreadsheet editor featuring inline formulas, batch text cleaning, data formatting, and smart sheet operations.',
    price: 349,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/ExcelAI%20Editor/',
    imageUrl: '/previews/ghp-42-excelai-editor.webp',
  },
  {
    id: 'store-spotify-clone',
    projectId: 'ghp-125-spotify',
    title: 'Spotify Web Player',
    description: 'Fully responsive HTML/CSS/JS clone of the Spotify web player UI with custom playlists, animated music player bars, and hover utilities.',
    price: 299,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Spotify/',
    imageUrl: '/previews/ghp-125-spotify.webp',
  },
  {
    id: 'store-youtube-clone',
    projectId: 'ghp-146-youtube-clone',
    title: 'YouTube Portal Clone',
    description: 'Sleek frontend dashboard clone of YouTube\'s video portal, complete with collapsible sidebars, video player grids, and category filter bars.',
    price: 299,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Youtube-Clone/',
    imageUrl: '/previews/ghp-146-youtube-clone.webp',
  },
  {
    id: 'store-myntra-clone',
    projectId: 'ghp-81-myntra-clone-main',
    title: 'Myntra Design Clone',
    description: 'E-commerce store clone mimicking the Myntra design, featuring responsive shopping categories, wishlist, and sliding banners.',
    price: 249,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Myntra-Clone-main/',
    imageUrl: '/previews/ghp-81-myntra-clone-main.webp',
  },
  {
    id: 'store-billing-software',
    projectId: 'ghp-151-biling-software',
    title: 'Billing & Invoice System',
    description: 'Standalone system equipped to catalog sales, calculate GST/VAT, generate invoices, and print receipt summaries in one-click.',
    price: 349,
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=60',
  },
  {
    id: 'store-socketio-chat',
    projectId: 'ghp-167-socket-io-chat-app',
    title: 'Socket.IO Chat App',
    description: 'Real-time communication app built with Node.js and Socket.io, featuring multiple rooms, message timestamps, and active user list.',
    price: 199,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Socket%20IO%20Chat%20App/public/index.html',
    imageUrl: '/previews/ghp-167-socket-io-chat-app.webp',
  },
  {
    id: 'store-drawing-pad',
    projectId: 'ghp-45-drawing-pad',
    title: 'HTML5 Drawing Pad',
    description: 'HTML5 canvas drawing board with custom brushes, color palettes, size controls, eraser tool, and export-to-image option.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Drawing%20pad/draw.html',
    imageUrl: '/previews/ghp-45-drawing-pad.webp',
  },
  {
    id: 'store-sorting-visualizer',
    projectId: 'ghp-128-sorting-visualizer',
    title: 'Sorting Visualizer',
    description: 'Interactive algorithm visualizer showing Bubble Sort, Merge Sort, and Quick Sort operations with adjustable execution speeds.',
    price: 199,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Sorting_Visualizer/bubblesort.html',
    imageUrl: '/previews/ghp-128-sorting-visualizer.webp',
  },
  {
    id: 'store-mindstate-analyzer',
    projectId: 'ghp-68-mindstate-analyzer',
    title: 'MindState Analyzer',
    description: 'AI health application designed to analyze journal logs and evaluate stress and focus metrics with visual charting.',
    price: 249,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/MindState_Analyzer/',
    imageUrl: '/previews/ghp-68-mindstate-analyzer.webp',
  },
  {
    id: 'store-2048-game',
    projectId: 'ghp-3-2048-game',
    title: '2048 Game Classic',
    description: 'Responsive slider puzzle game built in Vanilla Javascript with smooth sliding cell animations and local high score tracking.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/2048%20Game/',
    imageUrl: '/previews/ghp-3-2048-game.webp',
  },
  {
    id: 'store-bawarchi2',
    projectId: 'ghp-9-bawarchi-2-0',
    title: 'Bawarchi 2.0 Website',
    description: 'Premium restaurant ordering landing page featuring interactive menus, shopping drawers, and polished responsive sections.',
    price: 299,
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=60',
  },
  {
    id: 'store-pdf-opener',
    projectId: 'ghp-164-pdf-password-opener',
    title: 'PDF Password Opener',
    description: 'A utility program that uses key processing algorithms to safely unlock and decrypt password-protected PDF files.',
    price: 149,
    imageUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&auto=format&fit=crop&q=60',
  },
  {
    id: 'store-pdf-editor',
    projectId: 'ghp-80-pdf-editor',
    title: 'PDF Editor WebApp',
    description: 'A browser-based editor built to split, merge, rotate, annotate, and manage PDF documents with instant exports.',
    price: 199,
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60',
  },
  {
    id: 'store-notepad',
    projectId: 'ghp-90-note-pad',
    title: 'Rich Note Pad',
    description: 'Clean text writing application featuring rich formatting tools, category tagging, search filters, and automatic local storage.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Note_Pad/',
    imageUrl: '/previews/ghp-90-note-pad.webp',
  },
  {
    id: 'store-attendance-tracker',
    projectId: 'ghp-12-attendancesystem',
    title: 'Attendance Tracker System',
    description: 'Responsive database logger built to track student/employee logs, check-in timestamps, and generate monthly reports.',
    price: 199,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/AttendanceSystem/test.html',
    imageUrl: '/previews/ghp-12-attendancesystem.webp',
  },
  {
    id: 'store-qr-scanner',
    projectId: 'ghp-101-qr-code-scanner',
    title: 'QR Code Camera Scanner',
    description: 'Utility app utilizing browser media devices to scan, decode, and open links embedded within QR codes instantly.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/QR%20Code%20Scanner/',
    imageUrl: '/previews/ghp-101-qr-code-scanner.webp',
  },
  {
    id: 'store-mock-test',
    projectId: 'ghp-88-onlinemocktestsystem',
    title: 'Online Mock Test System',
    description: 'Responsive educational portal featuring multiple-choice questions, automated timer thresholds, and grading summaries.',
    price: 249,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/OnlineMockTestSystem/',
    imageUrl: '/previews/ghp-88-onlinemocktestsystem.webp',
  },
  {
    id: 'store-screen-recorder',
    projectId: 'ghp-166-screen-recorder',
    title: 'Web Screen Recorder',
    description: 'Browser capturing utility that records active window, tab, or full screen video and audio, exporting ready-to-use webm clips.',
    price: 149,
    imageUrl: 'https://images.unsplash.com/photo-1461151304267-38cd8907a900?w=600&auto=format&fit=crop&q=60',
  },
  {
    id: 'store-wordle-clone',
    projectId: 'ghp-147-wordle-clone',
    title: 'Wordle Guessing Game',
    description: 'Interactive clone of the viral word game Wordle, featuring key styling animations, stat analytics, and win streak counters.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Wordle_Clone/',
    imageUrl: '/previews/ghp-147-wordle-clone.webp',
  },
  {
    id: 'store-typing-game',
    projectId: 'ghp-129-speed-typing-game',
    title: 'Typing Speed Assessor',
    description: 'Game UI measuring keystroke accuracy, word counts, and WPM speeds over customizable training periods.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Speed%20Typing%20Game/',
    imageUrl: '/previews/ghp-129-speed-typing-game.webp',
  },
  {
    id: 'store-watch-store',
    projectId: 'ghp-169-watch-store',
    title: 'Luxury Watch Store Portal',
    description: 'Minimalist product showroom for luxury timepieces with dynamic sliding banners and custom cart integrations.',
    price: 249,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/watch-store/assets/index.html',
    imageUrl: '/previews/ghp-169-watch-store.webp',
  },
  {
    id: 'store-nebula-chat',
    projectId: 'ghp-163-nebulachat',
    title: 'Nebula Chat Interface',
    description: 'Responsive chat environment utilizing Firebase Realtime Database for persistent global and channel text messaging.',
    price: 199,
    imageUrl: 'https://images.unsplash.com/photo-1577563906417-a0a84594612d?w=600&auto=format&fit=crop&q=60',
  },
  {
    id: 'store-disk-scheduling',
    projectId: 'ghp-30-diskschedulingalgorithms',
    title: 'Disk Scheduling Simulator',
    description: 'Academic visualizer charting operating system disk arm movements (FCFS, SCAN, SSTF) with responsive data grids.',
    price: 149,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/DiskSchedulingAlgorithms/cscan1.html',
    imageUrl: '/previews/ghp-30-diskschedulingalgorithms.webp',
  },
  {
    id: 'store-linguistic',
    projectId: 'ghp-63-linguistic-academy',
    title: 'Linguistic Academy Portal',
    description: 'Educational website offering interactive foreign language courses, clean student navigation, and signup forms.',
    price: 299,
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Linguistic%20Academy/',
    imageUrl: '/previews/ghp-63-linguistic-academy.webp',
  },
  {
    id: 'store-weather-app',
    projectId: 'ghp-142-weather-app',
    title: 'Forecast Weather App',
    description: 'Real-time forecasting tool requesting open weather API statistics to display humidity, wind speeds, and temperature overlays.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Weather%20App/',
    imageUrl: '/previews/ghp-142-weather-app.webp',
  },
  {
    id: 'store-todo-list',
    projectId: 'ghp-136-to-do-list',
    title: 'Responsive To-Do List',
    description: 'Modern task organizer featuring category grouping, completion tracking, list sorting, and state memory.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/to-do-list/',
    imageUrl: '/previews/ghp-136-to-do-list.webp',
  },
  {
    id: 'store-password-gen',
    projectId: 'ghp-84-password-generator',
    title: 'Secure Password Generator',
    description: 'Developer utility configuring cryptographic character sets to generate custom, crack-resistant keys.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Password%20Generator/pass.html',
    imageUrl: '/previews/ghp-84-password-generator.webp',
  },
  {
    id: 'store-analog-watch',
    projectId: 'ghp-2-analog-watch',
    title: 'Analog Clock ticking UI',
    description: 'Elegant CSS grid stopwatch and analog clock widget matching precise system time events.',
    price: 0, // FREE mini project
    demoUrl: 'https://aaryaninvincible.github.io/Projects/Analog%20Watch/hp11.html',
    imageUrl: '/previews/ghp-2-analog-watch.webp',
  }
];

export function useStoreProducts() {
  const [dbProducts, setDbProducts] = useState<StoreProject[]>([]);
  useEffect(() => {
    return subscribeToStoreProducts(setDbProducts);
  }, []);

  return useMemo(() => {
    const merged: StoreProject[] = dbProducts.map(product => {
      const fallback = fallbackStoreProjects.find(item =>
        item.id === product.id || item.title.toLowerCase() === product.title.toLowerCase());
      return { ...product, projectId: product.projectId || fallback?.projectId };
    });
    const dbTitles = new Set(dbProducts.map(p => p.title.toLowerCase()));

    fallbackStoreProjects.forEach(fp => {
      if (!dbTitles.has(fp.title.toLowerCase()) && !dbProducts.some(item => item.id === fp.id)) {
        let category = 'Utilities';
        const id = fp.id.toLowerCase();

        if (id.includes('clone') || id.includes('spotify') || id.includes('youtube') || id.includes('myntra') || id.includes('chat') || id.includes('watch-store') || id.includes('portal')) {
          category = 'Full Stack';
        } else if (id.includes('ai') || id.includes('analyzer') || id.includes('synapse')) {
          category = 'AI / ML';
        } else if (id.includes('game') || id.includes('wordle') || id.includes('dino') || id.includes('dodge') || id.includes('snake') || id.includes('2048')) {
          category = 'Games';
        } else if (id.includes('system') || id.includes('tracker') || id.includes('database') || id.includes('billing')) {
          category = 'Systems';
        }

        merged.push({ ...fp, category: fp.category || category });
      }
    });

    return merged.map(p => ({
      ...p,
      category: p.category || 'Utilities'
    }));
  }, [dbProducts]);
}
