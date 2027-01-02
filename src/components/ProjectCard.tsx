import { Link, useLocation } from 'react-router-dom';
import { Bookmark, ExternalLink, Github, Layers, ArrowUpRight } from 'lucide-react';
import type { PortfolioProject } from '../types';
import { GlassCard } from './GlassCard';

type ProjectCardProps = {
  project: PortfolioProject;
  saved?: boolean;
  onSave?: () => void;
  onDetails?: (project: PortfolioProject) => void;
};

const summaries: Record<string, [string, string]> = {
  'scada-digital-twin': ['SCADA Digital Twin', 'Detects anomalies in industrial networks using live telemetry and physical models.'],
  'eventara-utsav-ai': ['Eventara · Utsav AI', 'Plan celebrations with shared budgets, milestones and date-based checklists.'],
  'dsa-python': ['Python & DSA', 'Explore data structures and algorithms with Python examples and complexity notes.'],
  'solarfiber-ai': ['SolarFiber AI', 'Models how optical fibres deliver daylight inside buildings and adapts lighting to demand.'],
};

export function ProjectCard({ project, onDetails, saved, onSave }: ProjectCardProps) {
  const location = useLocation();
  const state = location.pathname === '/all-work' ? { gallery: location.search } : undefined;
  const path = '/projects/' + encodeURIComponent(project.id);
  const Heading = onDetails ? 'h3' : 'h2';
  const [title, description] = summaries[project.id] ?? [
    project.title.split(/ [—–-] /)[0],
    project.description,
  ];
  const technologies = [...new Set(project.technologies)];
  const shortTags = technologies.filter(tag => tag.length <= 12);
  const tags = (shortTags.length ? shortTags : technologies).slice(0, 3);
  const demo = project.demoUrl && !project.demoUrl.startsWith('https://github.com/');
  return (
    <GlassCard disableTilt className="group min-w-0 flex flex-col hover:border-primary/50">
      <Link to={path} state={state} aria-label={`View ${title}`} className="absolute inset-0 z-10 rounded-2xl focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary" />
      <div className="relative aspect-[8/5] shrink-0 overflow-hidden border-b border-white/10 bg-gradient-to-br from-primary/10 via-dark to-secondary/10">
        {project.videoUrl ? (
          <video src={project.videoUrl} controls playsInline preload="none" className="absolute inset-0 z-20 w-full h-full object-contain" />
        ) : project.imageUrl ? (
          <img src={project.imageUrl} alt={title} width={960} height={600} loading="lazy" decoding="async"
            className="absolute inset-0 w-full h-full object-contain motion-safe:group-hover:scale-[1.025] transition-transform duration-300" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-center font-orbitron text-xl font-bold text-gradient">{tags[0] || project.category}</span>
        )}
      </div>
      <div className="min-w-0 p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 h-7">
          <span className="truncate text-xs uppercase tracking-widest font-mono text-secondary" title={project.category}>{project.category}</span>
          {onSave && (
            <button type="button" onClick={onSave} aria-pressed={saved} aria-label={`Save ${title}`}
              title={saved ? 'Remove from saved' : 'Save project'}
              className="relative z-20 shrink-0 p-2 -mr-2 text-slate-300 hover:text-primary aria-pressed:text-primary">
              <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
            </button>
          )}
          {onDetails && (
            <button type="button" onClick={() => onDetails(project)} aria-label={`Deep specs for ${title}`}
              className="relative z-20 shrink-0 flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-xs font-semibold text-light hover:border-primary">
              <Layers size={13} /> Deep Specs
            </button>
          )}
        </div>
        <div className="min-w-0">
          <Heading className="truncate font-display text-xl leading-7 font-bold text-light" title={project.title}>{title}</Heading>
          <p className="mt-1.5 text-sm text-slate-300 leading-5 h-10 line-clamp-2" title={description}>{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 h-7 overflow-hidden">
          {tags.map(tag => (
            <span key={tag} title={tag} className="shrink-0 max-w-full truncate rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-xs text-slate-300">{tag}</span>
          ))}
        </div>
        <div className="flex items-center gap-4 border-t border-white/10 pt-3 text-sm font-bold">
          {demo && <a href={project.demoUrl} target="_blank" rel="noreferrer" className="relative z-20 inline-flex items-center gap-1.5 text-primary hover:underline">Live demo <ExternalLink size={14} /></a>}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer" className="relative z-20 inline-flex items-center gap-1.5 text-light hover:underline"><Github size={15} /> GitHub</a>
          )}
          <Link to={path} state={state} className="relative z-20 ml-auto inline-flex items-center gap-1 text-primary hover:underline">
            Details <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </GlassCard>
  );
}
