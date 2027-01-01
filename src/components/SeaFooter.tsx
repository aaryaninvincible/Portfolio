import { useEffect, useRef, useState } from 'react';
import { CloudRain, Eye, EyeOff, Moon, Pause, Play, Sun, Volume2, VolumeX, Waves } from 'lucide-react';
import { audioManager } from '../lib/audioManager';
import { seaAudio } from '../lib/seaAudio';
import type { OceanState, createOcean } from '../lib/ocean';
import './SeaFooter.css';

const scenes = ['Auto', 'Morning', 'Midday', 'Golden', 'Dusk', 'Night'] as const;
const titles = {
  Morning: 'First light', Midday: 'Open sea', Golden: 'Golden hour',
  Dusk: 'Blue hour', Night: 'Starry night',
};

function localScene(hour: number) {
  if (hour < 5 || hour >= 20) return 'Night';
  if (hour < 10) return 'Morning';
  if (hour < 16) return 'Midday';
  return hour < 18 ? 'Golden' : 'Dusk';
}

// Stable, irregular streaks prevent the clock render from resetting the rain.
const drops = Array.from({length: 100}, (_, i) => ({
  left: ((i * 61.8034) % 116) + '%',
  height: 8 + (i * 29 % 19),
  opacity: .16 + (i * 13 % 30) / 100,
  animationDelay: -(i * .137) + 's',
  animationDuration: (.55 + (i * 17 % 41) / 100) + 's',
}));

export function SeaFooter() {
  const host = useRef<HTMLDivElement>(null);
  const ocean = useRef<ReturnType<typeof createOcean>>();
  const [visible, setVisible] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [scene, setScene] = useState<typeof scenes[number]>(() =>
    window.location.hash === '#moonlight' ? 'Night' : 'Auto'
  );
  const [rain, setRain] = useState(false);
  const [phase, setPhase] = useState(0);
  const [drift, setDrift] = useState(true);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [sound, setSound] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [intro, setIntro] = useState(true);
  const mode = scene === 'Auto' ? localScene(now.getHours()) : scene;
  const settings = useRef<OceanState>({ mode, rain, phase, drift, paused, visible });

  useEffect(() => {
    settings.current = { mode, rain, phase, drift, paused, visible };
    ocean.current?.update(settings.current);
  }, [mode, rain, phase, drift, paused, visible]);

  useEffect(() => {
    const el = host.current!;
    let disposed = false;
    let loading = false;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting || loading) return;
      loading = true;
      import('../lib/ocean').then(({createOcean}) => {
        if (!disposed) ocean.current = createOcean(el, settings.current);
      }).catch(() => { loading = false; }); // Keep the CSS seascape on devices without WebGL.
    });
    observer.observe(el);
    return () => {
      disposed = true;
      observer.disconnect();
      ocean.current?.dispose();
      ocean.current = undefined;
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    setNow(new Date());
    const clock = setInterval(() => setNow(new Date()), 1000);
    audioManager.setSeaViewActive(true);
    return () => { clearInterval(clock); audioManager.setSeaViewActive(false); };
  }, [visible]);

  useEffect(() => {
    if (!visible || !sound) return;
    seaAudio.start(rain ? 'RAIN' : 'CLEAR');
    return () => seaAudio.stop();
  }, [visible, sound, rain]);

  useEffect(() => {
    if (!visible) return;
    setIntro(true);
    const timer = setTimeout(() => setIntro(false), 4200);
    return () => clearTimeout(timer);
  }, [visible, mode, rain]);

  return (
    <section id="ocean" aria-label="Interactive ocean" className="ocean" data-night={mode === 'Night'}>
      <div ref={host} className="ocean-view" aria-hidden="true" />
      {rain && visible && (
        <div className="ocean-rain" aria-hidden="true" data-paused={paused}>
          {drops.map((style, i) => <i key={i} style={style} />)}
        </div>
      )}
      {intro && !hidden && <div className="ocean-title">
        <span>Open sea</span>
        <h2>{rain ? 'Passing rain' : titles[mode]}</h2>
      </div>}
      <div className="ocean-dock">
        {hidden ? (
          <button aria-label="Show ocean controls" onClick={() => setHidden(false)}><Eye /></button>
        ) : (
          <>
            <div className="ocean-row">
              {mode === 'Night' ? <Moon /> : <Sun />}
              <strong>{mode === 'Golden' ? 'Golden hour' : mode}</strong>
              <time>{now.toLocaleTimeString([], {hour12:false})}</time>
              <button title="Hide ocean controls" aria-label="Hide ocean controls" onClick={() => setHidden(true)}><EyeOff /></button>
            </div>
            <div className="ocean-row">
              <select aria-label="Time of day" value={scene} onChange={e => setScene(e.target.value as typeof scene)}>
                {scenes.map(option => <option key={option} value={option}>{option === 'Auto' ? 'Local time' : option === 'Golden' ? 'Golden hour' : option}</option>)}
              </select>
              {mode === 'Night' && <select aria-label="Moon phase" value={phase} onChange={e => setPhase(Number(e.target.value))}>
                <option value={0}>Full moon</option><option value={1.57}>Half moon</option><option value={2.25}>Crescent</option>
              </select>}
            </div>
            <div className="ocean-row">
              <button aria-pressed={rain} onClick={() => setRain(!rain)}><CloudRain /> Rain</button>
              <button aria-pressed={drift} onClick={() => setDrift(!drift)}><Waves /> Drift</button>
              <button aria-label="Ocean sound" title="Ocean sound" aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}</button>
              <button aria-label={paused ? 'Resume ocean' : 'Pause ocean'} title={paused ? 'Resume ocean' : 'Pause ocean'} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
