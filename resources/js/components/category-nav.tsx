import { useEffect, useRef, useState } from 'react';
import { texts } from '@/lib/i18n';
import type { Category, Locale } from '@/types';

export const sectionId = (category: Category) => `categorie-${category.id}`;

/** Catégories sous le pouce ; la catégorie affichée à l'écran est soulignée. */
export function CategoryNav({ categories, locale }: { categories: Category[]; locale: Locale }) {
    const [currentId, setCurrentId] = useState(categories[0]?.id);
    const listRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const findCurrent = () => {
            const line = window.innerHeight * 0.4;
            const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            const reached = categories.filter((category) => {
                const section = document.getElementById(sectionId(category));

                return section !== null && section.getBoundingClientRect().top <= line;
            });

            setCurrentId((atBottom ? categories.at(-1) : (reached.at(-1) ?? categories[0]))?.id);
        };

        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(findCurrent);
        };

        findCurrent();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [categories]);

    // Avec beaucoup de catégories, la barre défile : on y garde la catégorie courante visible.
    useEffect(() => {
        const list = listRef.current;
        const link = list?.querySelector<HTMLElement>('[aria-current]');

        if (list && link && list.scrollWidth > list.clientWidth) {
            list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2 });
        }
    }, [currentId]);

    return (
        <nav aria-label={texts[locale].categories}>
            <ul ref={listRef} className="relative flex overflow-x-auto px-2 [scrollbar-width:none] lg:flex-col lg:px-0">
                {categories.map((category) => (
                    <li key={category.id} className="flex-auto">
                        <a
                            href={`#${sectionId(category)}`}
                            aria-current={category.id === currentId ? 'true' : undefined}
                            className="flex h-15 items-center -outline-offset-6 justify-center border-t-[5px] border-transparent px-2.5 pb-1 text-[1.05rem] font-bold whitespace-nowrap aria-[current]:border-turmeric aria-[current]:text-turmeric lg:h-16 lg:justify-start lg:border-t-0 lg:border-l-8 lg:px-8 lg:pb-0 lg:text-xl"
                        >
                            {category.name}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
