import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Notice, PanelFooter, PanelFrame, primaryButton } from '@/components/panel';
import { copyText } from '@/lib/copy-text';
import { texts } from '@/lib/i18n';
import { type MorphSources, playMorph } from '@/lib/morph';
import { type MessageLine, messageToText, whatsAppUrl } from '@/lib/order-message';
import type { Locale, Shop } from '@/types';

/** Au-delà, les prix et les horaires vérifiés ne sont plus sûrs. */
const EXPIRES_AFTER_MS = 10 * 60 * 1000;

type MessageViewProps = {
    lines: MessageLine[];
    shop: Shop;
    locale: Locale;
    notice: string | null;
    morphSources: MorphSources;
    onEdit: () => void;
    onExpire: () => void;
    onClearCart: () => void;
    onClose: () => void;
};

export function MessageView({ lines, shop, locale, notice, morphSources, onEdit, onExpire, onClearCart, onClose }: MessageViewProps) {
    const t = texts[locale];
    const bodyRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const [copyResult, setCopyResult] = useState<'copied' | 'failed' | null>(null);
    const [hasLeft, setHasLeft] = useState(false);
    const text = messageToText(lines);
    const url = whatsAppUrl(shop, text);

    useLayoutEffect(() => {
        titleRef.current?.focus();

        return bodyRef.current ? playMorph(bodyRef.current, morphSources) : undefined;
    }, [morphSources]);

    useEffect(() => {
        if (hasLeft) {
            return;
        }

        const timer = setTimeout(onExpire, EXPIRES_AFTER_MS);

        return () => clearTimeout(timer);
    }, [hasLeft, onExpire]);

    const copy = async () => {
        const isCopied = await copyText(text);
        setCopyResult(isCopied ? 'copied' : 'failed');
        setHasLeft((current) => current || isCopied);
    };

    return (
        <PanelFrame title={t.messageReady} titleRef={titleRef} locale={locale} onClose={onClose}>
            <div ref={bodyRef} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain px-5 pt-5 pb-6">
                    {notice && <Notice>{notice}</Notice>}
                    <div role="group" aria-label={t.messageText} className="relative isolate ml-auto w-max max-w-full min-w-3/4 text-[1.05rem] leading-snug text-petrol">
                        <div data-bubble className="relative px-4 py-3">
                            <span data-bubble-shape aria-hidden="true" className="bubble absolute inset-0 -z-10" />
                            {lines.map((line) => (
                                <p
                                    key={line.id}
                                    data-morph={line.text ? line.id : undefined}
                                    className={`min-h-[0.7em] wrap-anywhere whitespace-pre-wrap ${line.isBold ? 'font-extrabold' : ''}`}
                                >
                                    {line.text}
                                </p>
                            ))}
                        </div>
                    </div>
                    <p data-arrive className="mt-5 text-lg leading-snug font-semibold">
                        {url ? t.sendYourself(shop.name) : t.copyOnly(shop.name)}
                        {url && !shop.whatsapp && ` ${t.chooseRecipient}`}
                    </p>
                </div>

                <PanelFooter>
                    <div data-arrive>
                        <p role="status" className="font-bold text-turmeric">
                            {copyResult === 'copied' && t.copied}
                            {copyResult === 'failed' && t.copyFailed}
                        </p>
                        {url && (
                            <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => setHasLeft(true)} className={primaryButton}>
                                {t.openWhatsApp}
                            </a>
                        )}
                        <div className="mt-3 flex gap-3">
                            <button type="button" onClick={copy} className={url ? secondaryButton : `${primaryButton} mt-0 flex-2`}>
                                {t.copy}
                            </button>
                            <button type="button" onClick={onEdit} className={secondaryButton}>
                                {t.edit}
                            </button>
                        </div>
                        {hasLeft && (
                            <button type="button" onClick={onClearCart} className="mt-2 min-h-12 w-full text-lg font-bold underline underline-offset-4">
                                {t.clearCart}
                            </button>
                        )}
                    </div>
                </PanelFooter>
            </div>
        </PanelFrame>
    );
}

const secondaryButton = 'min-h-14 flex-1 rounded-xl border-2 border-white px-3 py-2 text-lg leading-tight font-bold';
