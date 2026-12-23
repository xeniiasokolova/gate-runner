import { settings } from '../settings';

/** The only place that handles the CTA. Ad networks need their own call here. */
export function openStore() {
  window.open(settings.storeUrl, '_blank', 'noopener');
}
