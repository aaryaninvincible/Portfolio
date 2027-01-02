import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import type { PortfolioProject } from '../types';

export function ProjectDialog({ label, onClose, children, wide = false }: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = previous;
      dialog.close();
    };
  }, []);

  return createPortal(
    <dialog ref={ref} aria-label={label} onCancel={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className={`m-auto max-h-[88dvh] w-[calc(100%-2rem)] overflow-auto overscroll-contain rounded-3xl border border-white/15 bg-[#101116] text-light shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm ${wide ? 'max-w-6xl' : 'max-w-2xl'}`}>
      <div>
        <div className="sticky top-0 z-10 flex items-center gap-4 justify-between bg-[#101116] border-b border-white/10 px-5 py-3">
          <span className="truncate font-mono text-xs tracking-widest uppercase text-primary">{label}</span>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-full p-2 bg-white/5 hover:bg-white/15"><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>, document.body
  );
}

export function Technologies({ project }: {project: PortfolioProject}) {
  if (!project.technologies.length) return null;
  return (
    <section>
      <h3 className="font-bold text-lg mb-3">Technologies</h3>
      <ul className="flex flex-wrap gap-2">
        {[...new Set(project.technologies)].map(tech =>
          <li key={tech} className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 font-mono text-xs text-slate-200">{tech}</li>
        )}
      </ul>
    </section>
  );
}

export function ProjectSpecs({ project, onClose }: {project: PortfolioProject; onClose: () => void}) {
  return (
    <ProjectDialog label="Deep Specs" onClose={onClose}>
      <div className="space-y-5 p-5 sm:p-7 [overflow-wrap:anywhere]">
        <div>
          <p className="text-sm text-slate-400 mb-2">{project.category}</p>
          <h2 className="text-2xl font-bold leading-tight">{project.title}</h2>
        </div>
        {project.highlights && <p className="rounded-xl bg-emerald-400/10 p-4 text-emerald-300 text-sm">{project.highlights}</p>}
        <p className="leading-relaxed text-slate-200">{project.description}</p>
        {project.useCase && <p className="text-sm text-slate-300">{project.useCase}</p>}
        <Technologies project={project} />
        <div className="flex flex-wrap items-center gap-5 border-t border-white/10 pt-5 text-sm font-semibold">
          <Link to={'/projects/' + encodeURIComponent(project.id)} onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-black">View full project <ArrowUpRight size={16} /></Link>
          {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer">Live demo ↗</a>}
          {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
        </div>
      </div>
    </ProjectDialog>
  );
}
