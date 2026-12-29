import type { ReactNode, Ref } from 'react';
import { Icon } from '@/components/icon';
import { texts } from '@/lib/i18n';
import type { Locale } from '@/types';

export const primaryButton = 'mt-3 grid min-h-16 w-full place-items-center rounded-xl bg-turmeric px-4 text-center text-xl font-extrabold text-petrol';

type PanelFrameProps = { title: string; titleRef?: Ref<HTMLHeadingElement>; locale: Locale; onClose: () => void; children: ReactNode };

export function PanelFrame({ title, titleRef, locale, onClose, children }: PanelFrameProps) {
    return (
        <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b-4 border-white py-3 pr-3 pl-5">
                <h2 ref={titleRef} id="titre-panier" tabIndex={-1} className="font-sign text-[1.7rem] leading-none tracking-[-0.02em] text-turmeric outline-none">
                    {title}
                </h2>
                <button type="button" onClick={onClose} aria-label={texts[locale].close} className="grid size-12 place-items-center rounded-full">
                    <Icon name="close" />
                </button>
            </div>
            {children}
        </div>
    );
}

export function PanelFooter({ children }: { children: ReactNode }) {
    return <div className="border-t-4 border-white px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>;
}

export function Notice({ children }: { children: ReactNode }) {
    return <p className="mt-1 mb-3 rounded-lg bg-white px-4 py-3 font-bold text-chilli">{children}</p>;
}
