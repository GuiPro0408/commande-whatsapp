/** Assiette émaillée : recadre en rond n'importe quelle photo de commerçant. */
export function Plate({ photo, name, dimmed, eager }: { photo: string | null; name: string; dimmed: boolean; eager: boolean }) {
    return (
        <span
            className={`grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-petrol bg-white sm:size-28 ${dimmed ? 'grayscale' : ''}`}
        >
            {photo ? (
                <img src={photo} alt="" width={112} height={112} loading={eager ? 'eager' : 'lazy'} decoding="async" className="size-full object-cover" />
            ) : (
                <span aria-hidden="true" className="font-sign text-4xl">
                    {name.charAt(0)}
                </span>
            )}
        </span>
    );
}
