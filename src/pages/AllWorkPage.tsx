import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ProjectCard } from '../components/ProjectCard';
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
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem('saved-projects') || '[]');
      return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [];
    } catch { return []; }
  });
  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem('saved-projects', JSON.stringify(next)); }
    catch { /* Storage may be disabled. Keep the current tab usable. */ }
  }
  const [limit, setLimit] = useState(12);
  useEffect(() => {
    setQuery(params.get('q') || '');
    setFilter('All');
    setLiveOnly(false);
    setSavedOnly(false);
    setLimit(12);
  }, [params]);

  const categories = Array.from(new Set(projects.map(project => project.category || 'Software'))).sort();
  const term = query.trim().toLowerCase();
  const filtered = projects.filter(project =>
    (filter === 'All' || (project.category || 'Software') === filter) &&
    (!savedOnly || saved.includes(project.id)) &&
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
      <div className="grid gap-3 grid-cols-2 md:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
        <label className="relative col-span-2 md:col-span-1">
          <Search className="absolute left-4 top-4 text-slate-400" size={18} />
          <input type="search" aria-label="Search projects" placeholder="Search projects or technologies"
            className="w-full h-12 rounded-xl pl-11 pr-3 bg-white/5 border border-white/15 text-light focus:border-primary"
            value={query} onChange={event => { setQuery(event.target.value); setLimit(12); }} />
        </label>
        <select aria-label="Category" value={filter} onChange={event => { setFilter(event.target.value); setLimit(12); }}
          className="col-span-2 md:col-span-1 h-12 rounded-xl px-4 bg-dark text-light border border-white/15 md:max-w-48">
          <option value="All">All categories</option>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
        <button aria-pressed={liveOnly} onClick={() => { setLiveOnly(!liveOnly); setLimit(12); }}
          className="h-12 rounded-xl px-2 md:px-4 text-sm border border-white/15 text-light aria-pressed:bg-primary aria-pressed:text-black">
          Live demos only
        </button>
        <button aria-pressed={savedOnly} onClick={() => { setSavedOnly(!savedOnly); setLimit(12); }}
          className="inline-flex items-center justify-center gap-2 h-12 rounded-xl px-2 md:px-4 text-sm border border-white/15 text-light aria-pressed:bg-primary aria-pressed:text-black">
          <Bookmark size={16} /> Saved ({saved.length})
        </button>
      </div>
      <p role="status" className="font-mono text-sm text-slate-300">
        {filtered.length ? `Showing ${Math.min(limit, filtered.length)} of ${filtered.length} projects` : savedOnly && !saved.length ? 'Use the bookmark on a project to save it here on this device.' : 'No matches. Try another keyword or clear the filters.'}
      </p>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.slice(0, limit).map(project => (
          <ProjectCard key={project.id} project={project} saved={saved.includes(project.id)} onSave={() => toggleSaved(project.id)} />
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
