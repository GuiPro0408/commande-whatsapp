import { type ReactNode, useEffect, useRef } from 'react';

type SheetProps = { isOpen: boolean; onClose: () => void; labelledBy: string; className: string; children: ReactNode };

/** Panneau modal natif : le navigateur gère le focus, Échap et le retour au bouton d'origine. */
export function Sheet({ isOpen, onClose, labelledBy, className, children }: SheetProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;

        if (isOpen && !dialog?.open) {
            dialog?.showModal();
        } else if (!isOpen && dialog?.open) {
            dialog.close();
        }
    }, [isOpen]);

    return (
        <dialog
            ref={ref}
            aria-labelledby={labelledBy}
            onClose={onClose}
            onClick={(event) => event.target === event.currentTarget && onClose()}
            className={`sheet ${className}`}
        >
            {isOpen && children}
        </dialog>
    );
}
