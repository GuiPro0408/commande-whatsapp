const paths = {
    plus: 'M14 5v18M5 14h18',
    minus: 'M5 14h18',
    close: 'M7 7l14 14M21 7 7 21',
};

export function Icon({ name }: { name: keyof typeof paths }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 28 28" className="size-7 fill-none stroke-current stroke-[4.5]" strokeLinecap="round">
            <path d={paths[name]} />
        </svg>
    );
}
