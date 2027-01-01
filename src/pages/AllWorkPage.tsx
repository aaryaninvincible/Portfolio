import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, Github } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { fetchGitHubProjects } from '../lib/github';
import { subscribeToProjects } from '../lib/realtime';
import { buildCatalog } from '../data/catalog';
import type { PortfolioProject } from '../types';

export const AllWorkPage: React.FC = () => {
  const [filter, setFilter] = useState('All');
  const [adminProjects, setAdminProjects] = useState<PortfolioProject[]>([]);
  const [githubProjects, setGithubProjects] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToProjects(setAdminProjects);
    fetchGitHubProjects()
      .then(setGithubProjects)
      .catch(() => setGithubProjects([]));
    return unsubscribe;
  }, []);

  const projects = useMemo(() => buildCatalog(adminProjects, githubProjects), [adminProjects, githubProjects]);


  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [liveOnly, setLiveOnly] = useState(false);
  const [limit, setLimit] = useState(12);
  useEffect(() => {
    setQuery(params.get('q') || '');
    setFilter('All');
    setLiveOnly(false);
    setLimit(12);
  }, [params]);

  const categories = Array.from(new Set(projects.map(project => project.category || 'Software'))).sort();
  const term = query.trim().toLowerCase();
  const filtered = projects.filter(project =>
    (filter === 'All' || (project.category || 'Software') === filter) &&
    (!liveOnly || project.demoUrl) &&
    [project.title, project.category, ...project.technologies, project.description]
      .join(' ').toLowerCase().includes(term)
  );

  return (
    <div className="pt-32 pb-32 px-5 max-w-7xl mx-auto space-y-8">
      <header className="space-y-3">
        <span className="section-kicker">Selected systems &amp; experiments</span>
        <h1 className="text-4xl sm:text-6xl font-orbitron font-black text-light">
          Project <span className="text-gradient">Gallery</span>
        </h1>
        <p className="text-slate-300">{projects.length} projects across AI, mobile, security and the web</p>
      </header>
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="relative flex-1">
          <Search className="absolute left-4 top-4 text-slate-400" size={18} />
          <input type="search" aria-label="Search projects" placeholder="Search projects or technologies"
            className="w-full h-12 rounded-xl pl-11 pr-3 bg-white/5 border border-white/15 text-light focus:border-primary"
            value={query} onChange={event => { setQuery(event.target.value); setLimit(12); }} />
        </label>
        <select aria-label="Category" value={filter} onChange={event => { setFilter(event.target.value); setLimit(12); }}
          className="h-12 rounded-xl px-4 bg-dark text-light border border-white/15 sm:max-w-64">
          <option value="All">All categories</option>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
        <button aria-pressed={liveOnly} onClick={() => { setLiveOnly(!liveOnly); setLimit(12); }}
          className="h-12 rounded-xl px-5 border border-white/15 text-light aria-pressed:bg-primary aria-pressed:text-black">
          Live demos only
        </button>
      </div>
      <p role="status" className="font-mono text-sm text-slate-300">
        {filtered.length ? `Showing ${Math.min(limit, filtered.length)} of ${filtered.length} projects` : 'No matches. Try another keyword or clear the filters.'}
      </p>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.slice(0, limit).map(project => (
          <GlassCard key={project.id} disableTilt className="group min-w-0 flex flex-col overflow-hidden hover:border-primary/50">
            <div className="aspect-[8/5] overflow-hidden bg-gradient-to-br from-primary/15 via-dark to-secondary/15 grid place-items-center">
              {project.videoUrl ? (
                <video src={project.videoUrl} className="h-full w-full object-contain" controls playsInline preload="none" />
              ) : project.imageUrl ? (
                <img src={project.imageUrl} width={960} height={600} loading="lazy" decoding="async" alt={project.title}
                  className="w-full h-full object-contain motion-safe:group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <span className="font-orbitron text-3xl font-bold text-gradient">{project.technologies[0] || project.category}</span>
              )}
            </div>
            <div className="flex flex-col flex-1 p-5 gap-3">
              <span className="text-xs font-mono uppercase tracking-widest text-secondary">{project.category}</span>
              <h2 className="text-xl text-light font-bold break-words">{project.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">{project.description}</p>
              <div className="flex flex-wrap gap-2 mt-auto pt-2">
                {project.technologies.slice(0, 3).map(tech => (
                  <span key={tech} className="bg-white/5 text-slate-300 px-2 py-1 rounded text-xs font-mono">{tech}</span>
                ))}
              </div>
              <div className="flex gap-5 border-t border-white/10 pt-4 text-sm font-bold">
                {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary hover:underline">Live demo <ExternalLink size={15} /></a>}
                {project.repoUrl ? (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-light hover:underline"><Github size={15} /> GitHub</a>
                ) : !project.id.startsWith('ghp-') && (
                  <a href={`/buy-projects?select=${encodeURIComponent(project.id)}`} className="text-light hover:underline">Buy project</a>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
      {limit < filtered.length && (
        <button onClick={() => setLimit(limit + 12)} className="block mx-auto glass px-8 py-3 rounded-xl text-primary font-bold">
          Show more projects
        </button>
      )}
    </div>
  );
};
