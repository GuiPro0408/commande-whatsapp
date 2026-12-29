type EarlyTaps = { buttons: HTMLButtonElement[]; keep: (event: MouseEvent) => void };

declare global {
    interface Window {
        earlyTaps?: EarlyTaps;
    }
}

/** Un seul panneau peut s'ouvrir : parmi les boutons qui en ouvrent un, seul le dernier touché compte. */
export function tapsToReplay<T>(taps: T[], opensDialog: (tap: T) => boolean): T[] {
    const lastDialog = taps.findLast(opensDialog);

    return taps.filter((tap) => !opensDialog(tap) || tap === lastDialog);
}

/** Rejoue les appuis faits avant que la page ne réponde (voir app.blade.php). */
export function replayEarlyTaps(): void {
    const { earlyTaps } = window;

    if (!earlyTaps) {
        return;
    }

    delete window.earlyTaps;
    document.removeEventListener('click', earlyTaps.keep, true);
    earlyTaps.buttons.forEach((button) => button.removeAttribute('aria-busy'));
    tapsToReplay(earlyTaps.buttons, (button) => button.getAttribute('aria-haspopup') === 'dialog').forEach((button) => button.click());
}
