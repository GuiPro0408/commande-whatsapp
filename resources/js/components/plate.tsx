/** Assiette émaillée : recadre en rond n'importe quelle photo de commerçant. */
type PlateProps = { photo: string | null; name: string; dimmed: boolean; eager: boolean; size?: 'small' | 'normal' };

export function Plate({ photo, name, dimmed, eager, size = 'normal' }: PlateProps) {
    return (
        <span
            className={`grid shrink-0 place-items-center overflow-hidden rounded-full border-petrol bg-white ${size === 'small' ? 'size-16 border-3' : 'size-24 border-4 sm:size-28'} ${dimmed ? 'grayscale' : ''}`}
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
