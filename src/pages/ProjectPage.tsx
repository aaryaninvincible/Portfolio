import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Copy, Github, Maximize2, ShoppingBag } from 'lucide-react';
import { ProjectDialog, Technologies } from '../components/ProjectSpecs';
import { useProjects } from '../data/useProjects';
import { useStoreProducts } from '../data/useStoreProducts';
import { mainBigProjects } from '../data/mainProjects';
import type { PortfolioProject, StoreProject } from '../types';

function Gallery({ project, product }: { project: PortfolioProject; product?: StoreProject }) {
  const [selected, setSelected] = useState(0);
  const [zoom, setZoom] = useState(false);
  const original = mainBigProjects.find(item => item.id === project.id)?.imageUrl;
  const images = [...new Set([project.imageUrl, ...(project.screenshots || []), product?.imageUrl, ...(product?.screenshots || []), original]
    .filter((url): url is string => Boolean(url) && !url?.includes('images.unsplash.com')))];
  const image = images[selected] || images[0];
  return (
    <div className="space-y-4 min-w-0">
      {image ? (
        <button type="button" aria-label="Enlarge screenshot" onClick={() => setZoom(true)}
          className="relative block w-full aspect-[8/5] overflow-hidden rounded-2xl border border-white/15 bg-[#0d1016] cursor-zoom-in">
          <img src={image} alt={project.title} className="w-full h-full object-contain" />
          <span className="absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/75 p-3 text-white"><Maximize2 size={17} /></span>
        </button>
      ) : !project.videoUrl && (
        <div className="aspect-[8/5] grid place-content-center rounded-2xl border border-white/10 bg-gradient-to-br from-primary/15 via-black to-secondary/10 text-center p-6">
          <span className="text-primary text-xs font-mono tracking-widest uppercase">{project.category}</span>
          <span className="font-orbitron font-bold text-2xl mt-3">{project.title}</span>
        </div>
      )}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {images.map((url, i) => (
            <button key={url} type="button" aria-label={`Screenshot ${i+1}`} aria-pressed={image === url} onClick={() => setSelected(i)}
              className="shrink-0 w-24 aspect-[8/5] rounded-lg overflow-hidden border-2 border-white/10 aria-pressed:border-primary">
              <img src={url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {project.videoUrl && <video src={project.videoUrl} controls playsInline preload="metadata" className="rounded-2xl w-full" />}
      {zoom && <ProjectDialog label={project.title} wide onClose={() => setZoom(false)}>
        <img src={image} alt={project.title} className="w-full max-h-[75dvh] object-contain" />
      </ProjectDialog>}
    </div>
  );
}

function CopyLink() {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(timer);
  }, [status]);
  return <button type="button" onClick={async () => {
    try { await navigator.clipboard.writeText(window.location.href); setStatus('Copied'); }
    catch { setStatus('Copy from address bar'); }
  }} className="inline-flex items-center gap-2 hover:text-primary" aria-live="polite">
    {status === 'Copied' ? <Check size={15} /> : <Copy size={15} />}{status || 'Copy link'}
  </button>;
}

export function ProjectPage() {
  const { state } = useLocation();
  const gallery = '/all-work' + (state?.gallery || '');
  const { id } = useParams();
  const projects = useProjects();
  const products = useStoreProducts();
  const product = products.find(item => item.id === id || item.projectId === id);
  const catalogEntry = projects.find(item => item.id === id);
  const project: PortfolioProject | undefined = catalogEntry || (product && {
    ...product, category: product.category || 'Software', technologies: [],
  });
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setWaiting(false), 4000);
    return () => clearTimeout(timer);
  }, [id]);
  const title = project?.title;
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = title + ' | Aryan Raikwar';
    return () => { document.title = previous; };
  }, [title]);

  if (!project) return (
    <div className="min-h-[75vh] grid place-content-center text-center gap-5 pt-24">
      <h1 role="status" className="text-xl text-light">{waiting ? 'Loading project…' : 'Project unavailable'}</h1>
      <Link className="text-primary" to={gallery}>Browse all projects</Link>
    </div>
  );
  const related = projects.filter(item => item.id !== id && item.category === project.category).slice(0,3);
  const summary = product && product.description !== project.description ? product.description : '';
  return (
    <article key={id} className="max-w-7xl mx-auto px-5 sm:px-8 pt-32 pb-24 text-light [overflow-wrap:anywhere]">
      <div className="flex justify-between gap-4 items-center text-sm text-slate-300 mb-7">
        <Link to={gallery} className="inline-flex items-center gap-2 hover:text-primary"><ArrowLeft size={16} /> All projects</Link>
        <CopyLink />
      </div>
      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-7 lg:gap-12 items-start">
        <Gallery project={project} product={product} />
        <div className="space-y-5 min-w-0">
          <div className="flex gap-3 flex-wrap items-center text-xs font-mono tracking-widest uppercase text-primary">
            {project.category}
            {project.badge && <span className="text-slate-300 border-l border-white/20 pl-3">{project.badge}</span>}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">{project.title}</h1>
          <p className="text-slate-300 leading-relaxed whitespace-pre-line">{project.description}</p>
          {product && <div className="text-2xl font-bold">{product.price === 0 ? 'Free' : '₹' + product.price.toLocaleString('en-IN')}</div>}
          <div className="flex gap-3 flex-wrap text-sm font-bold">
            {product && <Link to={'/buy-projects?select=' + encodeURIComponent(product.id)} className="inline-flex items-center gap-2 bg-primary text-black rounded-xl px-5 py-3">
              <ShoppingBag size={17} /> {product.price === 0 ? 'Get free project' : 'Buy now'}
            </Link>}
            {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white text-black px-5 py-3">Live demo <ArrowUpRight size={17} /></a>}
            {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/25 hover:border-primary"><Github size={17} /> GitHub</a>}
            {!product && <Link to={'/contact?project=' + encodeURIComponent(project.title)} className="inline-flex items-center gap-2 px-4 py-3 text-primary">Enquire <ArrowUpRight size={16} /></Link>}
          </div>
        </div>
      </div>
      <div className="mt-10 border-y border-white/10 py-8 grid gap-8 md:grid-cols-2">
        <div className="space-y-5">
          <h2 className="text-2xl font-bold">Project details</h2>
          {summary && <p className="text-slate-300 leading-relaxed">{summary}</p>}
          {project.useCase && <p className="text-slate-300 leading-relaxed">{project.useCase}</p>}
          {project.highlights && <ul className="space-y-2">
            {project.highlights.split('|').map(text => <li key={text} className="flex items-start gap-2 text-sm"><Check className="text-primary shrink-0" size={18} /> {text.trim()}</li>)}
          </ul>}
          <dl className="space-y-2 text-sm">
            <div className="flex gap-4"><dt className="text-slate-400">Category</dt><dd>{project.category}</dd></div>
            {project.repoUrl && <div className="flex gap-4"><dt className="text-slate-400">Repository</dt><dd>{project.repoUrl.replace('https://github.com/', '').replace(/%20/g, ' ')}</dd></div>}
            {project.license && <div className="flex gap-4"><dt className="text-slate-400">License</dt><dd>{project.license}</dd></div>}
            {project.createdAt && <div className="flex gap-4"><dt className="text-slate-400">Created</dt><dd>{new Date(project.createdAt).toLocaleDateString('en-IN')}</dd></div>}
            {project.updatedAt && <div className="flex gap-4"><dt className="text-slate-400">Updated</dt><dd>{new Date(project.updatedAt).toLocaleDateString('en-IN')}</dd></div>}
          </dl>
        </div>
        <Technologies project={project} />
      </div>
      {related.length > 0 && <section className="mt-9">
        <h2 className="text-2xl font-bold mb-5">Related projects</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {related.map(item => <Link key={item.id} state={state} to={'/projects/' + encodeURIComponent(item.id)} className="flex items-center gap-3 p-3 rounded-xl border border-white/15 bg-white/5 hover:border-primary">
            {item.imageUrl && <img alt="" src={item.imageUrl} loading="lazy" className="w-20 aspect-[8/5] object-cover rounded-lg" />}
            <span className="line-clamp-2 text-sm font-semibold">{item.title}</span>
            <ArrowUpRight className="ml-auto shrink-0 text-primary" size={16} />
          </Link>)}
        </div>
      </section>}
    </article>
  );
}
