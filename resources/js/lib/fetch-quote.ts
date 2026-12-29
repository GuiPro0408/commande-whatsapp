import type { quotePayload } from '@/lib/cart';
import type { Quote } from '@/types';

const TIMEOUT_MS = 20_000;

/** Lève une erreur si le serveur ne répond pas ou répond mal ; l'appelant propose de réessayer. */
export async function fetchQuote(payload: ReturnType<typeof quotePayload>): Promise<Quote> {
    const response = await fetch('/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
        throw new Error(`Quote failed with status ${response.status}`);
    }

    return response.json();
}
