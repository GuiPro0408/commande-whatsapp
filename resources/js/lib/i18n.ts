import type { Locale, ProblemCode, ShopStatus } from '@/types';

const fr = {
    demo: 'Démonstration\u00a0: ce commerce n’existe pas',
    madeBy: 'Fait par Guillaume Juste',
    wantOne: 'Envie d’une page comme celle-ci pour votre commerce\u00a0?',
    menu: 'Menu',
    categories: 'Catégories du menu',
    skipToMenu: 'Aller au menu',
    from: 'dès',
    soldOut: 'Épuisé',
    otherLanguage: 'English',
    closedNotice: 'Vous pouvez regarder le menu. Les commandes reprennent à l’ouverture.',
    pageDescription: (shop: string) => `Le menu de ${shop}, à commander par WhatsApp.`,
    add: (product: string) => `Ajouter ${product}`,
    choose: (product: string) => `Choisir les options de ${product}`,
    added: (product: string) => `${product} ajouté au panier`,
    addToCart: 'Ajouter',
    close: 'Fermer',
    oneChoice: 'Un choix',
    severalChoices: 'Autant que vous voulez',
    quantity: 'Quantité',
    less: (product: string) => `Retirer un ${product}`,
    more: (product: string) => `Ajouter un ${product}`,
    remove: (product: string) => `Supprimer ${product} du panier`,
    cart: 'Mon panier',
    empty: 'vide',
    emptyCart: 'Votre panier est vide.',
    backToMenu: 'Retour au menu',
    mode: 'Comment recevoir la commande\u00a0?',
    pickup: 'Retrait',
    delivery: 'Livraison',
    zone: 'Zone de livraison',
    address: 'Adresse',
    addressHint: 'Rue, numéro, point de repère',
    time: 'Heure souhaitée, aujourd’hui',
    asSoonAsPossible: 'Dès que possible',
    firstName: 'Prénom',
    note: 'Note',
    optional: '(facultatif)',
    noteHint: 'Allergie, sonnette, monnaie…',
    subtotal: 'Articles',
    deliveryFee: 'Livraison',
    total: 'Total',
    privacy: 'Votre prénom, votre adresse et votre note restent dans ce navigateur. Ce site ne les enregistre pas.',
    verify: 'Préparer mon message',
    verifying: 'Vérification…',
    messageReady: 'Message prêt',
    messageText: 'Texte du message',
    openWhatsApp: 'Ouvrir WhatsApp',
    copy: 'Copier le message',
    copied: 'Message copié',
    copyFailed: 'La copie n’a pas marché. Sélectionnez le texte du message pour le copier.',
    clearCart: 'C’est envoyé, vider le panier',
    sendYourself: (shop: string) => `Rien n’est encore parti\u00a0: appuyez sur Envoyer dans WhatsApp. ${shop} vous répondra pour confirmer.`,
    chooseRecipient: 'En démonstration, WhatsApp vous laisse choisir à qui envoyer le message.',
    copyOnly: (shop: string) => `Copiez ce message et envoyez-le à ${shop}, qui vous répondra pour confirmer.`,
    expired: 'Du temps a passé. Préparez à nouveau le message, pour des prix et des horaires à jour.',
    message: {
        demo: '(Démonstration, commande fictive)',
        greeting: (shop: string) => `Bonjour ${shop}, je voudrais commander :`,
        closing: 'Merci de me dire si c’est bon pour vous.',
    },
    edit: 'Modifier',
    priceChanged: 'Des prix ont changé depuis l’ouverture du menu. Le total ci-dessous est à jour.',
    offline: 'La vérification n’a pas abouti. Votre panier est gardé\u00a0: vérifiez la connexion, puis réessayez.',
    removed: 'Un article de votre panier n’est plus au menu. Il a été retiré.',
    chooseZone: 'Choisissez une zone.',
    fillName: 'Indiquez votre prénom.',
    fillAddress: 'Indiquez l’adresse de livraison.',
    removeSoldOut: 'Retirez les articles épuisés pour continuer.',
    problems: {
        closed: 'Nous venons de fermer\u00a0: la commande n’est plus possible.',
        sold_out: 'Un article vient d’être épuisé. Retirez-le pour continuer.',
        unavailable: 'Un article a changé au menu. Vérifiez votre panier.',
        zone_unavailable: 'Cette zone n’est plus livrée. Choisissez-en une autre.',
        time_unavailable: 'Cette heure n’est plus possible. Choisissez-en une autre.',
    } satisfies Record<ProblemCode, string>,
};

const en: typeof fr = {
    demo: 'Demo: this business does not exist',
    madeBy: 'Made by Guillaume Juste',
    wantOne: 'Want a page like this for your shop?',
    menu: 'Menu',
    categories: 'Menu categories',
    skipToMenu: 'Skip to menu',
    from: 'from',
    soldOut: 'Sold out',
    otherLanguage: 'Français',
    closedNotice: 'You can browse the menu. Ordering resumes when we open.',
    pageDescription: (shop: string) => `The ${shop} menu, order on WhatsApp.`,
    add: (product: string) => `Add ${product}`,
    choose: (product: string) => `Choose options for ${product}`,
    added: (product: string) => `${product} added to cart`,
    addToCart: 'Add',
    close: 'Close',
    oneChoice: 'Choose one',
    severalChoices: 'As many as you like',
    quantity: 'Quantity',
    less: (product: string) => `Remove one ${product}`,
    more: (product: string) => `Add one ${product}`,
    remove: (product: string) => `Remove ${product} from cart`,
    cart: 'My cart',
    empty: 'empty',
    emptyCart: 'Your cart is empty.',
    backToMenu: 'Back to menu',
    mode: 'How would you like to get your order?',
    pickup: 'Pickup',
    delivery: 'Delivery',
    zone: 'Delivery area',
    address: 'Address',
    addressHint: 'Street, number, landmark',
    time: 'Preferred time, today',
    asSoonAsPossible: 'As soon as possible',
    firstName: 'First name',
    note: 'Note',
    optional: '(optional)',
    noteHint: 'Allergy, doorbell, change…',
    subtotal: 'Items',
    deliveryFee: 'Delivery',
    total: 'Total',
    privacy: 'Your name, address and note stay in this browser. This site does not store them.',
    verify: 'Prepare my message',
    verifying: 'Checking…',
    messageReady: 'Message ready',
    messageText: 'Message text',
    openWhatsApp: 'Open WhatsApp',
    copy: 'Copy message',
    copied: 'Message copied',
    copyFailed: 'Copying did not work. Select the message text to copy it.',
    clearCart: 'It’s sent, empty my cart',
    sendYourself: (shop: string) => `Nothing has been sent yet: press Send in WhatsApp. ${shop} will reply to confirm.`,
    chooseRecipient: 'In this demo, WhatsApp lets you choose who receives the message.',
    copyOnly: (shop: string) => `Copy this message and send it to ${shop}, who will reply to confirm.`,
    expired: 'Some time has passed. Prepare the message again to get current prices and hours.',
    message: {
        demo: '(Demo, not a real order)',
        greeting: (shop: string) => `Hello ${shop}, I would like to order:`,
        closing: 'Please let me know if this works for you.',
    },
    edit: 'Edit',
    priceChanged: 'Some prices changed since you opened the menu. The total below is up to date.',
    offline: 'The check did not go through. Your cart is saved: check your connection, then try again.',
    removed: 'An item in your cart is no longer on the menu. It has been removed.',
    chooseZone: 'Choose an area.',
    fillName: 'Enter your first name.',
    fillAddress: 'Enter the delivery address.',
    removeSoldOut: 'Remove sold out items to continue.',
    problems: {
        closed: 'We have just closed: ordering is no longer possible.',
        sold_out: 'An item has just sold out. Remove it to continue.',
        unavailable: 'An item changed on the menu. Please check your cart.',
        zone_unavailable: 'We no longer deliver to this area. Choose another one.',
        time_unavailable: 'This time is no longer possible. Choose another one.',
    },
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
