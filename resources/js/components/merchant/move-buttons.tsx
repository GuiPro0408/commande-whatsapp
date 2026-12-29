import { router } from '@inertiajs/react';

/** Monter ou descendre d'un cran, au doigt comme au clavier. */
export function MoveButtons({ url, name, isFirst, isLast }: { url: string; name: string; isFirst: boolean; isLast: boolean }) {
    const move = (direction: 'up' | 'down') => router.patch(url, { direction }, { preserveScroll: true });
    const button = 'grid size-12 place-items-center rounded-lg border-2 border-petrol disabled:opacity-30';

    return (
        <div className="flex gap-2">
            <button type="button" className={button} disabled={isFirst} aria-label={`Monter ${name}`} onClick={() => move('up')}>
                <Arrow path="M5 18 14 9l9 9" />
            </button>
            <button type="button" className={button} disabled={isLast} aria-label={`Descendre ${name}`} onClick={() => move('down')}>
                <Arrow path="m5 10 9 9 9-9" />
            </button>
        </div>
    );
}

function Arrow({ path }: { path: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 28 28" className="size-6 fill-none stroke-current stroke-4" strokeLinecap="round" strokeLinejoin="round">
            <path d={path} />
        </svg>
    );
}
