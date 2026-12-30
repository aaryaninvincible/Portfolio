# Aryan Raikwar · Engineering portfolio

[Explore the portfolio](https://aaryaninvincible-portfolio.vercel.app/) · [Source](src/) · [Firebase database rules](database.rules.json)

A React and TypeScript site for exploring my AI/ML research, computer vision demos and software projects. Start with GestureX for a computer vision example or Optical Fibre Daylighting for a simulation.

Vite builds the frontend. Firebase supports contact submissions and admin workflows.

## Features

- Project catalog with AI/ML, computer vision, cybersecurity, web, and mobile projects.
- Dedicated pages for resume, certifications, updates, contact, and all work.
- Firebase-backed contact/admin data paths.
- Responsive UI built with Tailwind CSS, React Router, Framer Motion, and Lucide icons.
- Static demos for projects such as GestureX, Optical Fibre Daylighting, and Research Paper Management.
- Vercel-ready production build.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router
- **Styling:** Tailwind CSS, Framer Motion
- **Backend services:** Firebase
- **Tooling:** ESLint, PostCSS, Vercel, Firebase Hosting config

## Project Structure

```text
Portfolio/
├── public/                 # Images, certificates, PDFs, demos, thumbnails
├── src/
│   ├── components/         # Shared UI components
│   ├── data/               # Portfolio project and certificate data
│   ├── lib/                # Firebase, GitHub, audio, realtime helpers
│   ├── pages/              # Route-level pages
│   ├── App.tsx             # App shell and routing
│   └── main.tsx            # React entry point
├── firebase.json           # Firebase hosting config
├── vercel.json             # Vercel routing config
└── package.json
```

## Installation

```bash
npm install
```

## Usage

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Notes

- Firebase rules are included in `database.rules.json` and `storage.rules`.
- Large visual assets and certificates live under `public/`.
- Project metadata is maintained in `src/data/mainProjects.ts` and `src/data/githubPagesProjects.ts`.

## Author

Aryan Raikwar  
GitHub: [aaryaninvincible](https://github.com/aaryaninvincible)
