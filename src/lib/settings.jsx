import { createContext, useContext } from 'react';
import { api } from './api';
import { useQuery } from './hooks';

export const DEFAULTS = {
  hero_headline: 'WE FRAME FEELINGS.',
  hero_description: 'Photography and cinematography for the moments that matter. Beautifully seen. Honestly told.',
  about_headline: 'Not Just Images. Memories With Meaning.',
  about_description:
    'We are Team Adhigraph, a creative photography and cinematography team passionate about capturing genuine emotions, meaningful moments and beautiful stories. From intimate celebrations to grand occasions, we transform moments into timeless visual memories.',
  location: 'Sri Lanka',
};

const Ctx = createContext(DEFAULTS);

export function SettingsProvider({ children }) {
  const { data } = useQuery(() => api.settings().catch(() => ({})), []);
  const merged = { ...DEFAULTS };
  Object.entries(data || {}).forEach(([k, v]) => { if (v) merged[k] = v; });
  return <Ctx.Provider value={merged}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
