import { type Dispatch, type SetStateAction, useEffect, useState } from 'react';

/**
 * État gardé dans le navigateur. Le premier affichage utilise `initial`, comme le serveur,
 * puis la valeur enregistrée est relue. Sans stockage (navigation privée), l'état reste en mémoire.
 */
export function useStoredState<T>(key: string, initial: T, parse: (raw: unknown) => T): [T, Dispatch<SetStateAction<T>>] {
    const [value, setValue] = useState(initial);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(key);

            if (saved !== null) {
                setValue(parse(JSON.parse(saved)));
            }
        } catch {
            // Stockage refusé ou contenu illisible : on repart de la valeur initiale.
        }

        setIsLoaded(true);
    }, [key, parse]);

    useEffect(() => {
        if (!isLoaded) {
            return;
        }

        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Stockage plein ou refusé.
        }
    }, [key, isLoaded, value]);

    return [value, setValue];
}
