/**
 * Le panier devient un message, en trois temps : les lignes du panier glissent à leur place,
 * en blanc sur le mur ; un rideau monte et les change en bulle ; les boutons arrivent.
 * Le texte blanc est une copie posée sous la bulle : tout reste lisible à chaque instant.
 */
export type MorphSources = Map<string, DOMRect>;

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const SLIDE_MS = 460;
const CURTAIN_DELAY_MS = 400;
const CURTAIN_MS = 460;
const ARRIVE_DELAY_MS = 760;
const SCROLL_MS = 320;

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Remonte jusqu'aux articles pendant la vérification, pour qu'on les voie se transformer. */
export async function showCartLines(form: HTMLElement): Promise<void> {
    const scroller = form.querySelector('[data-scroller]');

    if (!scroller || scroller.scrollTop === 0 || prefersReducedMotion()) {
        return;
    }

    scroller.scrollTo({ top: 0, behavior: 'smooth' });
    await new Promise((resolve) => setTimeout(resolve, SCROLL_MS));
}

export function captureMorph(container: HTMLElement): MorphSources {
    return new Map([...container.querySelectorAll<HTMLElement>('[data-morph]')].map((element) => [element.dataset.morph!, element.getBoundingClientRect()]));
}

/** Rend de quoi arrêter l'animation. Sans effet si le visiteur préfère moins de mouvement. */
export function playMorph(container: HTMLElement, sources: MorphSources): () => void {
    const bubble = container.querySelector<HTMLElement>('[data-bubble]');

    if (!bubble || prefersReducedMotion()) {
        return () => {};
    }

    const animations: Animation[] = [];
    const animate = (element: Element, keyframes: Keyframe[], duration: number, delay = 0) =>
        animations.push(element.animate(keyframes, { duration, delay, easing: EASE, fill: 'backwards' }));

    const places = new Map([...bubble.querySelectorAll<HTMLElement>('[data-morph]')].map((line) => [line.dataset.morph!, line.getBoundingClientRect()]));

    const wallText = bubble.cloneNode(true) as HTMLElement;
    wallText.setAttribute('aria-hidden', 'true');
    wallText.querySelector('[data-bubble-shape]')?.remove();
    wallText.style.cssText = 'position:absolute;inset:0;z-index:-1;color:#fff';
    bubble.before(wallText);

    // Les deux textes bougent ensemble : le rideau peut passer pendant que les lignes se posent.
    for (const layer of [wallText, bubble]) {
        layer.querySelectorAll<HTMLElement>('[data-morph]').forEach((line) => {
            const source = sources.get(line.dataset.morph!);
            const place = places.get(line.dataset.morph!)!;

            if (source) {
                animate(line, [{ transform: `translate(${source.left - place.left}px, ${source.top - place.top}px)` }, { transform: 'none' }], SLIDE_MS);
            } else {
                animate(line, [{ opacity: 0 }, { opacity: 1 }], 220, 220);
            }
        });
    }

    // Marges négatives : la pointe de la bulle dépasse à droite.
    animate(bubble, [{ clipPath: 'inset(100% -1rem 0 0)' }, { clipPath: 'inset(0 -1rem 0 0)' }], CURTAIN_MS, CURTAIN_DELAY_MS);

    container.querySelectorAll('[data-arrive]').forEach((element) =>
        animate(element, [{ opacity: 0, transform: 'translateY(1.5rem)' }, { opacity: 1, transform: 'none' }], 320, ARRIVE_DELAY_MS),
    );

    const timer = setTimeout(() => wallText.remove(), CURTAIN_DELAY_MS + CURTAIN_MS);

    return () => {
        clearTimeout(timer);
        wallText.remove();
        animations.forEach((animation) => animation.cancel());
    };
}
