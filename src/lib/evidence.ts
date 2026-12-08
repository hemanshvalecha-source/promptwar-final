// Dated, sourced evidence. Independent of the simulation: no slider or report can change these records.
export interface Evidence { id: string; title: string; publisher: string; date: string; period: string; place: string; finding: string; findingHi: string; url: string; note: string }
export const EVIDENCE: Evidence[] = [
  { id: 'niua2018', title: 'Urban Wastewater Management in Madhya Pradesh: A City Level Sanitation Study (Jabalpur, Rewa, Sheopur)', publisher: 'National Institute of Urban Affairs (NIUA)', date: 'Study published 2018',
    period: 'Monsoon-season sample (exact date not given)', place: 'Narmada River, Jabalpur',
    finding: 'BOD 5 mg/L · Dissolved oxygen 7.9 mg/L · Faecal coliform: too numerous to count (TNTC)', findingHi: 'BOD 5 mg/L · घुलित ऑक्सीजन 7.9 mg/L · फीकल कोलीफॉर्म: गिनती से अधिक (TNTC)',
    url: 'https://niua.in/intranet/sites/default/files/2224.pdf', note: 'One sample from one occasion. BOD measures how much oxygen is used up as organic matter breaks down.' },
  { id: 'sharma2018', title: 'Water Quality of River Narmada at Gwari Ghat Jabalpur (M.P., India) in Terms of Microbial Load, Drug Resistance and Potability', publisher: 'Poornima Sharma · Journal of Applied & Environmental Microbiology 6(1):25–29', date: 'Published 2018',
    period: 'Sampling dates not stated on the article page', place: 'Gwari Ghat, Jabalpur',
    finding: 'Faecal coliforms crossed 200 colonies per 100 mL; samples did not meet standards for drinking, domestic use or swimming.', findingHi: 'फीकल कोलीफॉर्म 200 कॉलोनी प्रति 100 mL से अधिक; पानी पीने, घरेलू उपयोग या नहाने के मानकों पर खरा नहीं।',
    url: 'https://pubs.sciepub.com/jaem/6/1/4/index.html', note: 'DOI 10.12691/jaem-6-1-4. A historical study, not a reading of this simulation.' },
  { id: 'jmc2025', title: 'Jabalpur Municipal Corporation reply (22 Sep 2025), reproduced in a Madhya Pradesh Pollution Control Board filing before the National Green Tribunal', publisher: 'MPPCB / NGT (statement attributed to JMC)', date: 'Reply dated 22 Sep 2025',
    period: '—', place: 'Shah, Khandari and Moti drains, Jabalpur',
    finding: 'JMC says it has diverted 3 major drains, Shah, Khandari and Moti, "except in rainy seasons as rainwater flow is high".', findingHi: 'JMC के अनुसार शाह, खंदारी और मोती नाले डायवर्ट किए गए हैं, "बरसात के मौसम को छोड़कर, क्योंकि तब पानी का बहाव ज़्यादा होता है"।',
    url: 'https://www.greentribunal.gov.in/sites/default/files/news_updates/Status%20Report%20of%20MP%20PCB%20in%20MA%2015-2024.pdf', note: 'Local context for the diversion-capacity scenario. The litres in this app are synthetic.' },
];
export const RESOURCES = [
  { en: 'Jabalpur District Administration helplines', hi: 'जबलपुर जिला प्रशासन हेल्पलाइन', url: 'https://jabalpur.nic.in/en/helpline/' },
  { en: 'NDMA Sachet official alerts', hi: 'NDMA सचेत आधिकारिक अलर्ट', url: 'https://sachet.ndma.gov.in/' },
  { en: 'India Meteorological Department', hi: 'भारत मौसम विज्ञान विभाग', url: 'https://mausam.imd.gov.in/' },
];
