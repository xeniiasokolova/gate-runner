import { config } from '../config';

/** The only place that handles the CTA. Ad networks need their own call here. */
export function openStore(): void {
  window.open(config.endCard.storeUrl, '_blank', 'noopener');
}
