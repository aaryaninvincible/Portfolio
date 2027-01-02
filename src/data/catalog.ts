import type { PortfolioProject } from '../types';
import { mainBigProjects } from './mainProjects';
import { githubPagesProjects } from './githubPagesProjects';
import repositories from './repositories.json';
import previews from './previews.json';

const extraProjects: PortfolioProject[] = [
  {
    id: 'ouranos-robotics',
    title: 'Ouranos Robotics storefront',
    description: 'Shopify storefront for agricultural equipment and smart irrigation products.',
    category: 'Web',
    technologies: ['Shopify', 'JavaScript', 'IoT'],
    demoUrl: 'https://shop.ouranosrobotics.com/',
  },
  {
    id: 'ambulance-booking',
    title: 'Ambulance Booking System',
    description: 'Emergency ambulance booking platform with booking workflow and admin-oriented management.',
    category: 'Web',
    technologies: ['PHP', 'SQL', 'JavaScript', 'SCSS'],
  },
  {
    id: 'smart-agriculture',
    title: 'Smart Agriculture Device',
    description: 'IoT agriculture monitoring system for real-time sensor data and automated control use cases.',
    category: 'IoT',
    technologies: ['IoT', 'Sensors', 'Dashboard'],
  },
];

const demos: Record<string, string> = {
  'aryan-island': 'https://aaryaninvincible.github.io/Aryan_Island/',
  'codesworld.exe': 'https://aaryaninvincible.github.io/codesworld.exe/',
  'dsa-python': '/python-dsa',
  projects: 'https://aaryaninvincible.github.io/Projects/',
  glassboard: 'https://glassboard-android.vercel.app',
  'sunflower-experience': 'https://sunflower-showcase.vercel.app',
  'anything-downloader': 'https://anything-downloader.vercel.app',
  'parsa-birthday': 'https://parsa-birthday.vercel.app',
};

const images = new Set<string>(previews);
const curated = new Map(mainBigProjects.map(project => [project.id, project]));
const snapshot = repositories.map(({ id, name, description, language, languages, createdAt, pushedAt, license, screenshots, highlights }): PortfolioProject => ({
  id,
  title: id === 'new-folder' ? 'Crafty Crow storefront' : name.replace(/[-_]/g, ' '),
  description: description || 'Browse the project files and documentation on GitHub.',
  technologies: languages.length ? languages : language ? [language] : [],
  createdAt, updatedAt: pushedAt, license, screenshots, highlights,
  category: language === 'Kotlin' ? 'Android' : language || 'Software',
  source: 'github',
  ...curated.get(id),
  repoUrl: 'https://github.com/aaryaninvincible/' + name,
}));

export function buildCatalog(admin: PortfolioProject[], github: PortfolioProject[]) {
  const projects = new Map<string, PortfolioProject>();
  const known = new Set(snapshot.map(project => project.repoUrl?.toLowerCase()));
  for (const project of github) {
    if (!known.has(project.repoUrl?.toLowerCase())) projects.set(project.id, project);
  }
  for (const project of [...snapshot, ...mainBigProjects, ...extraProjects, ...githubPagesProjects]) {
    if (!projects.has(project.id)) projects.set(project.id, project);
  }
  for (const project of admin) {
    projects.set(project.id, { ...projects.get(project.id), ...project });
  }
  // The site indexes its own GitHub account. Keep the host repo out of every view.
  return Array.from(projects.values()).filter(project =>
    project.id !== 'portfolio' &&
    project.repoUrl?.replace(/\/$/, '').toLowerCase() !== 'https://github.com/aaryaninvincible/portfolio' &&
    project.demoUrl?.replace(/\/$/, '') !== 'https://aaryaninvincible-portfolio.vercel.app'
  ).map(project => ({
    ...project,
    demoUrl: demos[project.id] || project.demoUrl,
    imageUrl: images.has(project.id) ? '/previews/' + project.id + '.webp' : project.imageUrl,
  }));
}
