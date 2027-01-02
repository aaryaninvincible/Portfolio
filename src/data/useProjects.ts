import { useEffect, useMemo, useState } from 'react';
import { fetchGitHubProjects } from '../lib/github';
import { subscribeToProjects } from '../lib/realtime';
import { buildCatalog } from './catalog';
import type { PortfolioProject } from '../types';

export function useProjects() {
  const [adminProjects, setAdminProjects] = useState<PortfolioProject[]>([]);
  const [githubProjects, setGithubProjects] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToProjects(setAdminProjects);
    fetchGitHubProjects()
      .then(setGithubProjects)
      .catch(() => setGithubProjects([]));
    return unsubscribe;
  }, []);

  return useMemo(() => buildCatalog(adminProjects, githubProjects), [adminProjects, githubProjects]);
}
