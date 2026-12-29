/** Copie un texte ; rend false si le navigateur refuse. */
export async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);

        return true;
    } catch {
        return copyWithSelection(text);
    }
}

/** Anciens navigateurs, ou page ouverte sans HTTPS. */
function copyWithSelection(text: string): boolean {
    const previousFocus = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
    // Hors du panneau modal ouvert, le champ ne pourrait pas être sélectionné.
    (document.querySelector('dialog[open]') ?? document.body).append(field);
    field.select();

    try {
        return document.execCommand('copy');
    } catch {
        return false;
    } finally {
        field.remove();
        (previousFocus as HTMLElement | null)?.focus();
    }
}
