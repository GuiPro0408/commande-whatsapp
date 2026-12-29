<?php

namespace App\Support;

use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Photo d'un produit : carré WebP léger, redressé, sans les données cachées
 * de l'original (lieu et date de la prise de vue).
 */
final class ProductPhoto
{
    /** 112 px à l'écran, jusqu'à 4 fois plus dense. */
    private const SIZE = 448;

    private const QUALITY = 80;

    /** @return string Chemin sur le disque public */
    public static function store(UploadedFile $file): string
    {
        $contents = $file->getContent();
        $source = @imagecreatefromstring($contents);

        if ($source === false) {
            throw new RuntimeException('Unreadable image.');
        }

        $path = 'products/'.Str::random(32).'.webp';
        Storage::disk('public')->put($path, self::encode(self::square(self::upright($source, $file))));

        return $path;
    }

    public static function delete(?string $path): void
    {
        if ($path !== null) {
            Storage::disk('public')->delete($path);
        }
    }

    /** Les téléphones enregistrent souvent la photo couchée, avec une consigne de rotation. */
    private static function upright(GdImage $image, UploadedFile $file): GdImage
    {
        $orientation = $file->getMimeType() === 'image/jpeg' ? (@exif_read_data($file->getRealPath())['Orientation'] ?? 1) : 1;
        $angle = match ($orientation) {
            3, 4 => 180,
            5, 6 => 270,
            7, 8 => 90,
            default => 0,
        };
        $upright = $angle === 0 ? $image : imagerotate($image, $angle, 0);

        if (in_array($orientation, [2, 4, 5, 7], true)) {
            imageflip($upright, IMG_FLIP_HORIZONTAL);
        }

        return $upright;
    }

    /** Garde le carré du centre, sur fond blanc si l'image est transparente. */
    private static function square(GdImage $image): GdImage
    {
        $width = imagesx($image);
        $height = imagesy($image);
        $side = min($width, $height);

        $square = imagecreatetruecolor(self::SIZE, self::SIZE);
        imagefill($square, 0, 0, imagecolorallocate($square, 255, 255, 255));
        imagecopyresampled(
            $square, $image, 0, 0,
            intdiv($width - $side, 2), intdiv($height - $side, 2),
            self::SIZE, self::SIZE, $side, $side,
        );

        return $square;
    }

    private static function encode(GdImage $image): string
    {
        ob_start();
        imagewebp($image, null, self::QUALITY);

        return (string) ob_get_clean();
    }
}
