<?php

namespace Tests\Feature\Support;

use App\Support\ProductPhoto;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProductPhotoTest extends TestCase
{
    public function test_photo_taken_sideways_is_turned_upright_and_loses_its_hidden_data(): void
    {
        Storage::fake('public');

        $path = ProductPhoto::store(UploadedFile::fake()->createWithContent('telephone.jpg', $this->sidewaysPhoto()));

        $contents = Storage::disk('public')->get($path);
        $image = imagecreatefromstring($contents);
        // La moitié gauche (rouge) de l'original passe en haut après un quart de tour à droite.
        $this->assertSame('rouge', $this->mainColor($image, 224, 60));
        $this->assertSame('bleu', $this->mainColor($image, 224, 390));
        $this->assertStringNotContainsString('Exif', $contents);
    }

    /** JPEG rouge à gauche, bleu à droite, avec la consigne « tourner d'un quart à droite » (orientation 6). */
    private function sidewaysPhoto(): string
    {
        $image = imagecreatetruecolor(200, 200);
        imagefilledrectangle($image, 0, 0, 99, 199, imagecolorallocate($image, 220, 0, 0));
        imagefilledrectangle($image, 100, 0, 199, 199, imagecolorallocate($image, 0, 0, 220));
        ob_start();
        imagejpeg($image);
        $jpeg = ob_get_clean();

        $tiff = "MM\x00\x2A".pack('N', 8).pack('n', 1).pack('nnN', 0x0112, 3, 1).pack('nn', 6, 0).pack('N', 0);
        $exif = "Exif\x00\x00".$tiff;

        return substr($jpeg, 0, 2)."\xFF\xE1".pack('n', strlen($exif) + 2).$exif.substr($jpeg, 2);
    }

    private function mainColor(\GdImage $image, int $x, int $y): string
    {
        $color = imagecolorsforindex($image, imagecolorat($image, $x, $y));

        return $color['red'] > $color['blue'] ? 'rouge' : 'bleu';
    }
}
