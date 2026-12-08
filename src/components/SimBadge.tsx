import { useL } from '../lib/lang';
/** Honest label shown on every simulated view. */
export default function SimBadge({ en, hi }: { en?: string; hi?: string }) {
  const L = useL();
  return <span className="simbadge"><b>{L('SIMULATION', 'सिमुलेशन')}</b>{L(en || 'Model neighbourhood, illustrative numbers', hi || 'मॉडल मोहल्ला, उदाहरण के आँकड़े')}</span>;
}
