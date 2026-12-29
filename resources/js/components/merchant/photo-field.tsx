import { useEffect, useState } from 'react';
import { FieldError, dangerButton } from '@/components/merchant/fields';
import { Plate } from '@/components/plate';
import { shrinkPhoto } from '@/lib/shrink-photo';

type PhotoFieldProps = {
    currentPhoto: string | null;
    file: File | null;
    isRemoved: boolean;
    productName: string;
    error?: string;
    onPick: (file: File) => void;
    onRemove: () => void;
};

export function PhotoField({ currentPhoto, file, isRemoved, productName, error, onPick, onRemove }: PhotoFieldProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [isPreparing, setIsPreparing] = useState(false);

    useEffect(() => {
        if (!file) {
            setPreview(null);

            return;
        }

        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);

        return () => reader.abort();
    }, [file]);

    const photo = preview ?? (isRemoved ? null : currentPhoto);

    return (
        <div>
            <p className="mb-1.5 text-lg font-extrabold">Photo</p>
            <div className="flex items-center gap-4">
                <Plate photo={photo} name={productName || '?'} dimmed={false} eager />
                <div>
                    <label className="inline-flex min-h-13 cursor-pointer items-center rounded-lg border-2 border-petrol px-4 text-lg font-bold has-focus-visible:outline-4 has-focus-visible:outline-offset-3">
                        {isPreparing ? 'Préparation…' : photo ? 'Changer la photo' : 'Choisir une photo'}
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            aria-invalid={error ? true : undefined}
                            aria-describedby={error ? 'photo-erreur' : undefined}
                            onChange={async (event) => {
                                const picked = event.target.files?.[0];
                                event.target.value = '';

                                if (picked) {
                                    setIsPreparing(true);
                                    onPick(await shrinkPhoto(picked));
                                    setIsPreparing(false);
                                }
                            }}
                        />
                    </label>
                    {photo && (
                        <button type="button" onClick={onRemove} className={`${dangerButton} -ml-1 block`}>
                            Retirer la photo
                        </button>
                    )}
                </div>
            </div>
            <p className="mt-2 leading-snug">Le plat au centre, vu de dessus : la photo est recadrée en rond.</p>
            <FieldError id="photo-erreur" message={error} />
        </div>
    );
}
