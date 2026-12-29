import type { Locale, ShopStatus } from '@/types';

const fr = {
    demo: 'Démonstration : ce commerce n’existe pas',
    menu: 'Menu',
    categories: 'Catégories du menu',
    skipToMenu: 'Aller au menu',
    from: 'dès',
    soldOut: 'Épuisé',
    otherLanguage: 'English',
    closedNotice: 'Vous pouvez regarder le menu. Les commandes reprennent à l’ouverture.',
    pageDescription: (shop: string) => `Le menu de ${shop}, à commander par WhatsApp.`,
};

const en: typeof fr = {
    demo: 'Demo: this business does not exist',
    menu: 'Menu',
    categories: 'Menu categories',
    skipToMenu: 'Skip to menu',
    from: 'from',
    soldOut: 'Sold out',
    otherLanguage: 'Français',
    closedNotice: 'You can browse the menu. Ordering resumes when we open.',
    pageDescription: (shop: string) => `The ${shop} menu, order on WhatsApp.`,
};

export const texts = { fr, en };

const weekdays: Record<Locale, string[]> = {
    fr: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'],
    en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

const NBSP = '\u00a0';

/** 1900 → « Rs 1,900 », l'écriture courante à Maurice, dans les deux langues. */
export function formatPrice(rupees: number): string {
    return `Rs${NBSP}${rupees.toLocaleString('en-US')}`;
}

/** « 09:30 » → « 9 h 30 » ou « 9:30 am ». */
export function formatTime(time: string, locale: Locale): string {
    const [hours = 0, minutes = 0] = time.split(':').map(Number);

    if (hours === 0 && minutes === 0) {
        return locale === 'fr' ? 'minuit' : 'midnight';
    }

    if (locale === 'fr') {
        return `${hours}${NBSP}h${minutes ? NBSP + String(minutes).padStart(2, '0') : ''}`;
    }

    const minutePart = minutes ? `:${String(minutes).padStart(2, '0')}` : '';

    return `${hours % 12 || 12}${minutePart}${NBSP}${hours < 12 ? 'am' : 'pm'}`;
}

export function describeStatus(status: ShopStatus, locale: Locale): string {
    const isFrench = locale === 'fr';

    if (status.open && status.closesAt) {
        const time = formatTime(status.closesAt, locale);

        return isFrench ? `Ouvert jusqu’à ${time}` : `Open until ${time}`;
    }

    if (!status.opensAt) {
        return isFrench ? 'Fermé pour le moment' : 'Closed for now';
    }

    const { inDays, weekday } = status.opensAt;
    const time = formatTime(status.opensAt.time, locale);
    const dayName = weekdays[locale][weekday - 1];

    if (isFrench) {
        const day = inDays === 0 ? '' : inDays === 1 ? 'demain ' : inDays === 7 ? `${dayName} prochain ` : `${dayName} `;

        return `Fermé, ouvre ${day}à ${time}`;
    }

    const day = inDays === 0 ? '' : inDays === 1 ? 'tomorrow ' : inDays === 7 ? `next ${dayName} ` : `${dayName} `;

    return `Closed, opens ${day}at ${time}`;
}
