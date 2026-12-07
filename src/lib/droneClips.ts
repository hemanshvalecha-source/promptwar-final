// Drone clip library for PromptWar day (8 Dec 2026): 12 topics x 2 aerial/drone clips, all from Pexels.
// Every clip was checked on 7 Dec 2026: page exists, licence "Pexels", the 540p and 720p mp4s load in the browser,
// and the poster frame is an aerial shot. Pexels License: free to use, no attribution required (we credit anyway
// through clip.credit, which DroneHero shows). https://www.pexels.com/license/
//
// Usage:
//   import DroneHero from '../components/DroneHero';
//   import { clipFor, DRONE_CLIPS } from '../lib/droneClips';
//   <DroneHero clip={clipFor('agriculture')}>…</DroneHero>          // by topic key
//   <DroneHero clip={clipFor('AI crop advisory for small farmers')}>  // or by the problem statement (keyword match)
//   <DroneHero clip={DRONE_CLIPS.agriculture[1]}>…</DroneHero>       // the alternate shot
import type { DroneClip } from '../components/DroneHero';

export type DroneTopic = 'agriculture' | 'healthcare' | 'education' | 'water' | 'environment' | 'traffic' | 'waste' | 'energy' | 'disaster' | 'rural' | 'safety' | 'tourism';

export interface LibraryClip extends DroneClip { pexelsId: number; title: string; creator: string; page: string; license: 'Pexels License'; seconds: number }

const V = 'https://videos.pexels.com/video-files/';
const P = (id: number, file: string) => `https://images.pexels.com/videos/${id}/${file}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1600&h=900`;

/** files: [540p, 720p, 1080p] paths under videos.pexels.com/video-files/<id>/ */
const clip = (pexelsId: number, title: string, creator: string, slug: string, seconds: number, alt: string, files: [string, string, string], poster: string, widths: [number, number, number] = [960, 1280, 1920]): LibraryClip => {
  const page = `https://www.pexels.com/video/${slug}-${pexelsId}/`;
  return {
    pexelsId, title, creator, page, seconds, license: 'Pexels License', alt,
    sources: files.map((f, i) => ({ width: widths[i], src: `${V}${pexelsId}/${f}` })),
    poster: P(pexelsId, poster),
    credit: { text: `Drone footage: ${creator} / Pexels`, href: page },
  };
};

export const DRONE_CLIPS: Record<DroneTopic, [LibraryClip, LibraryClip]> = {
  agriculture: [
    clip(17007049, "Indian farm's drone views", 'Vatsal Mandavia', 'indian-farm-s-drone-views', 51, 'Drone shot over green farm fields with wind turbines in Gujarat',
      ['17007049-sd_960_540_24fps.mp4', '17007049-hd_1280_720_24fps.mp4', '17007049-hd_1920_1080_24fps.mp4'], 'blue-drone-farm-farms-17007049'),
    clip(34877587, 'Aerial View of Farmland with Tractor and Birds', 'Man patel', 'aerial-view-of-farmland-with-tractor-and-birds', 29, 'Drone shot of a tractor ploughing a field in Gujarat with birds flying nearby',
      ['14777875_960_540_30fps.mp4', '14777876_1280_720_30fps.mp4', '14777877_1920_1080_30fps.mp4'], '4k-drone-4k-nature-aerial-shot-aerial-view-34877587'),
  ],
  healthcare: [
    clip(28977543, 'Drone View of Solar-powered Hospital in Nagpur', 'In Old News LLC', 'drone-view-of-solar-powered-hospital-in-nagpur', 26, 'Drone shot over a solar-powered hospital campus in Nagpur',
      ['12535372_960_540_30fps.mp4', '12535373_1280_720_30fps.mp4', '12535374_1920_1080_30fps.mp4'], '4k-drone-footage-drone-hospital-india-28977543'),
    clip(36419906, 'Aerial View of Jaipur Cityscape, SMS Hospital', 'Nitin Khajotia', 'aerial-view-of-jaipur-cityscape-sms-hospital', 14, "Drone shot over Jaipur's busy SMS Hospital area",
      ['15442736_1152_540_30fps.mp4', '15442740_1536_720_30fps.mp4', '15442744_2304_1080_30fps.mp4'], 'doctors-drone-video-jaipur-nitin-khajotia-36419906', [1152, 1536, 2304]),
  ],
  education: [
    clip(31899425, 'Aerial View of University Campus in India', 'Anil Sharma', 'aerial-view-of-university-campus-in-india', 37, 'Drone shot over a university campus in India',
      ['13587774_960_540_60fps.mp4', '13587775_1280_720_60fps.mp4', '13587776_1920_1080_60fps.mp4'], 'beautiful-best-photographer-in-bangalore-bestphotographerindia-candidindia-31899425'),
    clip(18005454, 'Residential School with Sports Ground', 'Hindustani Lens', 'residential-school-with-sports-ground', 42, 'Drone shot over a residential school campus and sports ground in Bengaluru',
      ['18005454-sd_960_540_30fps.mp4', '18005454-hd_1280_720_30fps.mp4', '18005454-hd_1920_1080_30fps.mp4'], 'bengaluru-big-trees-campus-church-18005454'),
  ],
  water: [
    clip(40051376, 'Aerial View of Bridge Over Yamuna River', 'Yash Kumar', 'aerial-view-of-bridge-over-yamuna-river', 44, 'Drone shot of a bridge across the Yamuna river',
      ['17096755_960_540_60fps.mp4', '17096757_1280_720_60fps.mp4', '17096759_1920_1080_60fps.mp4'], 'yamuna-rivar-40051376'),
    clip(34732718, 'Aerial View of Kerala Flooded Fields in Monsoon', 'OvO Films', 'aerial-view-of-kerala-flooded-fields-in-monsoon', 30, 'Drone shot of flooded fields in Kerala during the monsoon',
      ['14723562_960_540_60fps.mp4', '14723563_1280_720_60fps.mp4', '14723564_1920_1080_60fps.mp4'], '4k-drone-above-clouds-aerial-clouds-dji-34732718'),
  ],
  environment: [
    clip(20778485, 'Flying over trees on in rural Andhra Pradesh, India', 'In Old News LLC', 'flying-over-trees-on-in-rural-andhra-pradesh-india', 27, 'Drone shot flying over forest trees in rural Andhra Pradesh',
      ['20778485-sd_960_540_30fps.mp4', '20778485-hd_1280_720_30fps.mp4', '20778485-hd_1920_1080_30fps.mp4'], 'aerial-andhra-pradesh-drone-forest-20778485'),
    clip(30358172, 'Urban Cityscape with Dense Fog in the Morning', 'Soumyadeep Das', 'urban-cityscape-with-dense-fog-in-the-morning', 20, 'Drone shot over a smoggy, foggy Delhi cityscape at dawn',
      ['13012715_960_540_60fps.mp4', '13012717_1280_720_60fps.mp4', '13012719_1920_1080_60fps.mp4'], 'pexels-photo-30358172'),
  ],
  traffic: [
    clip(30358184, 'Bustling Urban Aerial View of Busy City Street', 'Soumyadeep Das', 'bustling-urban-aerial-view-of-busy-city-street', 18, 'Drone shot over a busy Delhi street with heavy traffic',
      ['13012731_960_540_60fps.mp4', '13012732_1280_720_60fps.mp4', '13012733_1920_1080_60fps.mp4'], 'pexels-photo-30358184'),
    clip(31153703, 'Aerial View of Busy Night Traffic on City Highways', 'Sourabh Narwade', 'aerial-view-of-busy-night-traffic-on-city-highways', 18, 'Drone shot of night highway traffic in Pune',
      ['13311151_960_540_30fps.mp4', '13311152_1280_720_30fps.mp4', '13311153_1920_1080_30fps.mp4'], 'pexels-photo-31153703'),
  ],
  waste: [
    clip(4333013, 'A Drone Shot Over a Garbage Dump Site', 'Eliza', 'a-drone-shot-over-a-garbage-dump-site', 30, 'Drone shot over a landfill piled with waste and plastic',
      ['4333013-sd_960_540_30fps.mp4', '4333013-hd_1280_720_30fps.mp4', '4333013-hd_1920_1080_30fps.mp4'], 'chemistry-4333013'),
    clip(30573353, 'Aerial View of Massive Dumping Ground', 'SV Digitals', 'aerial-view-of-massive-dumping-ground', 6, 'Drone shot over a huge smoking dumping ground',
      ['13092299_960_540_25fps.mp4', '13092300_1280_720_25fps.mp4', '13092301_1920_1080_25fps.mp4'], 'argentina-dumping-ground-bilge-dumping-bilge-dumping-explained-dumping-ground-30573353'),
  ],
  energy: [
    clip(28977544, 'Aerial View of Solar Rooftop Power Installation', 'In Old News LLC', 'aerial-view-of-solar-rooftop-power-installation', 23, 'Drone shot over rooftop solar panels in India',
      ['12535368_960_540_30fps.mp4', '12535369_1280_720_30fps.mp4', '12535370_1920_1080_30fps.mp4'], '4k-drone-footage-drone-hospital-india-28977544'),
    clip(36593776, 'Wind Turbines in Rajasthan Desert', 'In Old News LLC', 'wind-turbines-in-rajasthan-desert', 23, 'Drone shot of wind turbines in the Rajasthan desert',
      ['15515422_960_540_30fps.mp4', '15515423_1280_720_30fps.mp4', '15515424_1920_1080_30fps.mp4'], 'bada-bagh-electricity-energy-transition-environment-36593776'),
  ],
  disaster: [
    clip(32927437, 'Aerial View of Extensive Flooding Over Rural Area', 'K', 'aerial-view-of-extensive-flooding-over-rural-area', 38, 'Drone shot of widespread flooding over a rural area',
      ['14034042_960_540_24fps.mp4', '14034043_1280_720_24fps.mp4', '14034044_1920_1080_24fps.mp4'], 'pexels-photo-32927437'),
    clip(30937715, 'Aerial View of Forest Fire and Dense Smoke', 'K', 'aerial-view-of-forest-fire-and-dense-smoke', 14, 'Drone shot of a forest fire with thick smoke',
      ['13229017_960_540_30fps.mp4', '13229018_1280_720_30fps.mp4', '13229019_1920_1080_30fps.mp4'], 'pexels-photo-30937715'),
  ],
  rural: [
    clip(28721371, 'Aerial View of Indian Village Road in Summer', 'Biplab Sau', 'aerial-view-of-indian-village-road-in-summer', 17, 'Drone shot of a winding road through a green Indian village',
      ['12460483_960_540_24fps.mp4', '12460484_1280_720_24fps.mp4', '12460485_1920_1080_24fps.mp4'], '4-k-drone-shot-indian-village-4k-drone-4k-drone-footage-4k-drone-video-28721371'),
    clip(35491575, 'Aerial View of Rural Indian Countryside with Temple', 'Anil Sharma', 'aerial-view-of-rural-indian-countryside-with-temple', 25, 'Drone shot over green Indian countryside with a village temple',
      ['15035893_960_540_60fps.mp4', '15035894_1280_720_60fps.mp4', '15035895_1920_1080_60fps.mp4'], 'pexels-photo-35491575'),
  ],
  safety: [
    clip(40380857, 'Stunning Aerial View of Mumbai Skyline at Night', 'Vinay Mayekar', 'stunning-aerial-view-of-mumbai-skyline-at-night', 16, 'Drone shot of the lit-up Mumbai skyline at blue hour',
      ['17256380_960_540_30fps.mp4', '17256381_1280_720_30fps.mp4', '17256382_1920_1080_30fps.mp4'], 'aerial-view-architecture-blue-hour-buildings-40380857'),
    clip(31067264, 'Captivating Night Skyline of a Modern Cityscape', 'Soumyadeep Das', 'captivating-night-skyline-of-a-modern-cityscape', 19, 'Drone shot of a city skyline lit up at night, Delhi NCR',
      ['13276734_960_540_30fps.mp4', '13276735_1280_720_30fps.mp4', '13276736_1920_1080_30fps.mp4'], 'pexels-photo-31067264'),
  ],
  tourism: [
    clip(31031041, 'Stunning Aerial View of Mehrangarh Fort in Jodhpur', 'Anil Sharma', 'stunning-aerial-view-of-mehrangarh-fort-in-jodhpur', 18, 'Drone shot of Mehrangarh Fort above Jodhpur',
      ['13262887_960_540_60fps.mp4', '13262888_1280_720_60fps.mp4', '13262889_1920_1080_60fps.mp4'], '4k-drone-footage-4k-drone-shot-aerial-aerial-by-drone-31031041'),
    clip(31033220, 'Aerial View of Varanasi Ghats at Dusk', 'Amit gupta', 'aerial-view-of-varanasi-ghats-at-dusk', 37, 'Drone shot of the lit Varanasi ghats on the Ganga at dusk',
      ['13263908_960_540_60fps.mp4', '13263909_1280_720_60fps.mp4', '13263910_1920_1080_60fps.mp4'], 'drone-temple-varanasi-31033220'),
  ],
};

const KEYWORDS: Record<DroneTopic, string[]> = {
  agriculture: ['agri', 'farm', 'crop', 'kisan', 'soil', 'irrigation', 'harvest', 'mandi'],
  healthcare: ['health', 'hospital', 'medical', 'doctor', 'clinic', 'ambulance', 'patient', 'medicine'],
  education: ['education', 'school', 'student', 'college', 'university', 'campus', 'learning', 'teacher'],
  water: ['water', 'river', 'flood', 'rainfall', 'monsoon', 'drinking', 'lake', 'groundwater'],
  environment: ['environment', 'forest', 'trees', 'pollution', 'air quality', 'climate', 'smog', 'carbon'],
  traffic: ['traffic', 'transport', 'mobility', 'smart city', 'urban', 'parking', 'metro', 'commute'],
  waste: ['waste', 'garbage', 'cleanliness', 'swachh', 'recycl', 'plastic', 'landfill', 'sanitation'],
  energy: ['energy', 'solar', 'wind turbine', 'electricity', 'renewable', 'power grid'],
  disaster: ['disaster', 'rescue', 'emergency', 'wildfire', 'cyclone', 'earthquake', 'relief'],
  rural: ['rural', 'village', 'panchayat', 'countryside', 'gaon'],
  safety: ['safety', 'women', 'night', 'crime', 'harassment', 'police', 'sos'],
  tourism: ['tourism', 'tourist', 'heritage', 'travel', 'monument', 'temple', 'culture'],
};

/** Pick a clip by topic key or by free text such as the problem statement. Falls back to the busy-city traffic clip. */
export function clipFor(topic: DroneTopic | string, alt: 0 | 1 = 0): LibraryClip {
  const t = topic.toLowerCase();
  if (t in DRONE_CLIPS) return DRONE_CLIPS[t as DroneTopic][alt];
  let best: DroneTopic = 'traffic'; let score = 0;
  for (const k of Object.keys(KEYWORDS) as DroneTopic[]) {
    const s = KEYWORDS[k].filter((w) => t.includes(w)).length;
    if (s > score) { score = s; best = k; }
  }
  return DRONE_CLIPS[best][alt];
}
