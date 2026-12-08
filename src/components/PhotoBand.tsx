// Real, credited monsoon/river footage (Pexels License) behind the title of each inner page,
// plus a photo strip for Home. All clips were checked on 7–8 Dec 2026; none show Jabalpur, so captions say where they are.
import { reduced } from '../lib/motion';

export interface Band { video: string; poster: string; credit: string; href: string; place: string }
const P = (id: string, slug: string) => `https://images.pexels.com/videos/${id}/${slug}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1600&h=900`;
export const BANDS: Record<string, Band> = {
  kerala: { video: 'https://videos.pexels.com/video-files/34732718/14723562_960_540_60fps.mp4', poster: P('34732718', '4k-drone-above-clouds-aerial-clouds-dji-34732718'), credit: 'OvO Films / Pexels', href: 'https://www.pexels.com/video/aerial-view-of-kerala-flooded-fields-in-monsoon-34732718/', place: 'Flooded fields in the monsoon, Kerala' },
  river: { video: 'https://videos.pexels.com/video-files/30372385/13017167_1152_540_24fps.mp4', poster: P('30372385', 'clouds-dam-drone-video-hydro-electric-30372385'), credit: 'Nitin Khajotia / Pexels', href: 'https://www.pexels.com/video/aerial-view-of-river-in-indian-monsoon-30372385/', place: 'A river in the Indian monsoon' },
  yamuna: { video: 'https://videos.pexels.com/video-files/40051376/17096755_960_540_60fps.mp4', poster: P('40051376', 'yamuna-rivar-40051376'), credit: 'Yash Kumar / Pexels', href: 'https://www.pexels.com/video/aerial-view-of-bridge-over-yamuna-river-40051376/', place: 'Bridge over the Yamuna' },
  city: { video: 'https://videos.pexels.com/video-files/31948241/13612005_960_540_30fps.mp4', poster: P('31948241', 'architecture-building-city-cityscape-31948241'), credit: 'Shantanu Kumar / Pexels', href: 'https://www.pexels.com/video/aerial-view-of-urban-landscape-in-new-delhi-31948241/', place: 'Dense city blocks, New Delhi' },
};
const ROUTE: Record<string, keyof typeof BANDS> = { '/report': 'city', '/simulator': 'kerala', '/river': 'river', '/compare': 'yamuna', '/app': 'kerala', '/how': 'river', '/login': 'city', '/admin': 'yamuna', '/live-map': 'river' };
export const bandFor = (path: string) => { const k = ROUTE[path]; return k ? BANDS[k] : null; };

export function PhotoBand({ b }: { b: Band }) {
  return <div className="pband" aria-hidden="false">
    <img className="pband-media" src={b.poster} alt="" />
    {!reduced() && <video className="pband-media" src={b.video} poster={b.poster} autoPlay muted loop playsInline preload="metadata" />}
    <div className="pband-shade" />
    <a className="pband-credit noprint" href={b.href} target="_blank" rel="noreferrer">{b.place} · {b.credit}</a>
  </div>;
}

export function PhotoStrip() {
  return <div className="pstrip">{Object.values(BANDS).map((b) => <a key={b.href} className="pstrip-tile ar" href={b.href} target="_blank" rel="noreferrer">
    <img src={b.poster} alt={b.place} loading="lazy" /><span><b>{b.place}</b><small>{b.credit}</small></span></a>)}</div>;
}
