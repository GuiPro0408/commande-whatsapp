import { formatPrice, formatTime, texts } from '@/lib/i18n';
import type { Checkout, Locale, Quote, Shop } from '@/types';

/** `id` relie une ligne du message à l'élément du panier dont elle vient, pour l'animation. */
export type MessageLine = { id: string; text: string; isBold?: boolean };

type MessageInput = { quote: Quote; checkout: Checkout; zoneName?: string; shop: Pick<Shop, 'name' | 'demo'>; locale: Locale };

/** Sur une seule ligne, sans demi-emoji (coupé par la longueur maximale d'un champ). */
const clean = (text: string) => text.replace(/\p{Surrogate}/gu, '').replace(/\s+/g, ' ').trim();

/**
 * Le message que le client enverra lui-même. Il demande, il ne confirme rien :
 * seul le commerçant confirme, dans la conversation.
 */
export function buildMessage({ quote, checkout, zoneName, shop, locale }: MessageInput): MessageLine[] {
    const t = texts[locale];
    const colon = locale === 'fr' ? ' : ' : ': ';
    const isDelivery = checkout.mode === 'delivery';
    // Prix et heures gardent leurs espaces insécables : « Rs 100 » ne se coupe pas en fin de ligne.
    const row = (label: string, value: string) => `${clean(label)}${colon}${value}`;
    const blank = (id: string): MessageLine => ({ id, text: '' });
    const address = clean(checkout.address);
    const note = clean(checkout.note);

    return [
        ...(shop.demo ? [{ id: 'demo', text: t.message.demo }] : []),
        { id: 'greeting', text: clean(t.message.greeting(shop.name)) },
        blank('blank-items'),
        ...quote.lines.flatMap((line, index) => [
            { id: `line-${index}`, text: row(`${line.quantity} × ${line.name}`, formatPrice(line.total)) },
            ...(line.options.length > 0 ? [{ id: `options-${index}`, text: `   ${clean(line.options.join(', '))}` }] : []),
        ]),
        blank('blank-total'),
        ...(isDelivery
            ? [
                  { id: 'subtotal', text: row(t.subtotal, formatPrice(quote.subtotal)) },
                  { id: 'fee', text: row(`${t.deliveryFee}, ${zoneName ?? ''}`, formatPrice(quote.deliveryFee)) },
              ]
            : []),
        { id: 'total', text: row(t.total, formatPrice(quote.total)), isBold: true },
        blank('blank-details'),
        {
            id: 'time',
            text: row(isDelivery ? t.delivery : t.pickup, checkout.time ? formatTime(checkout.time, locale) : t.asSoonAsPossible),
            isBold: true,
        },
        ...(isDelivery ? [{ id: 'address', text: row(t.address, address) }] : []),
        { id: 'name', text: row(t.firstName, clean(checkout.name)) },
        ...(note ? [{ id: 'note', text: row(t.note, note) }] : []),
        blank('blank-closing'),
        { id: 'closing', text: t.message.closing },
    ];
}

/** Texte envoyé ou copié. Les astérisques donnent du gras dans WhatsApp. */
export function messageToText(lines: MessageLine[]): string {
    return lines.map(({ text, isBold }) => (isBold ? `*${text}*` : text)).join('\n');
}

/**
 * Lien vers WhatsApp. Sans numéro, une démonstration laisse choisir le destinataire ;
 * un vrai commerce n'a pas de lien, il reste la copie.
 */
export function whatsAppUrl(shop: Pick<Shop, 'whatsapp' | 'demo'>, text: string): string | null {
    if (!shop.whatsapp && !shop.demo) {
        return null;
    }

    return `https://wa.me/${shop.whatsapp ?? ''}?text=${encodeURIComponent(text)}`;
}
