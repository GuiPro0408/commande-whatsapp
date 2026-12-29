<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\DeliveryZone;
use App\Models\OpeningHour;
use App\Models\Shop;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

/**
 * Kwin Lari, un snack inventé. Noms de zones, prix et horaires sont fictifs ;
 * les images sont des dessins faits pour ce projet (database/demo).
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (Shop::query()->exists()) {
            $this->command?->warn('Un commerce existe déjà : données de démonstration non ajoutées.');

            return;
        }

        DB::transaction(function (): void {
            Shop::create(['name' => 'Kwin Lari', 'whatsapp_number' => config('shop.demo_whatsapp') ?: null]);

            // Fermé le lundi.
            foreach ([2, 3, 4, 5, 6] as $weekday) {
                OpeningHour::create(['weekday' => $weekday, 'opens_at' => '10:00', 'closes_at' => '20:00']);
            }
            OpeningHour::create(['weekday' => 7, 'opens_at' => '10:00', 'closes_at' => '14:00']);

            foreach ([['Zone A (exemple)', 50], ['Zone B (exemple)', 100]] as $position => [$name, $fee]) {
                DeliveryZone::create(['name' => $name, 'fee' => $fee, 'position' => $position]);
            }

            foreach ($this->menu() as $position => $category) {
                $this->createCategory($category, $position);
            }
        });
    }

    /** @param array{fr: string, en: string, products: list<array<string, mixed>>} $data */
    private function createCategory(array $data, int $position): void
    {
        $category = Category::create(['name_fr' => $data['fr'], 'name_en' => $data['en'], 'position' => $position]);

        foreach ($data['products'] as $index => $item) {
            $photo = "products/demo-{$item['image']}.svg";
            Storage::disk('public')->put($photo, File::get(database_path("demo/{$item['image']}.svg")));

            $product = $category->products()->create([
                'name_fr' => $item['fr'][0],
                'description_fr' => $item['fr'][1],
                'name_en' => $item['en'][0],
                'description_en' => $item['en'][1],
                'price' => $item['price'],
                'photo_path' => $photo,
                'sold_out' => $item['sold_out'] ?? false,
                'position' => $index,
            ]);

            foreach ($item['groups'] ?? [] as $groupIndex => [$nameFr, $nameEn, $multiple, $options]) {
                $group = $product->optionGroups()->create([
                    'name_fr' => $nameFr, 'name_en' => $nameEn, 'multiple' => $multiple, 'position' => $groupIndex,
                ]);

                foreach ($options as $optionIndex => [$optionFr, $optionEn, $extraPrice]) {
                    $group->options()->create([
                        'name_fr' => $optionFr, 'name_en' => $optionEn, 'extra_price' => $extraPrice, 'position' => $optionIndex,
                    ]);
                }
            }
        }
    }

    /** @return list<array{fr: string, en: string, products: list<array<string, mixed>>}> */
    private function menu(): array
    {
        $chilli = ['Piment', 'Chilli', false, [['Sans piment', 'No chilli', 0], ['Un peu', 'A little', 0], ['Bien piquant', 'Extra hot', 0]]];
        $size = ['Taille', 'Size', false, [['Normale', 'Regular', 0], ['Grande', 'Large', 40]]];
        $topping = ['Garniture', 'Topping', false, [['Légumes', 'Vegetables', 0], ['Poulet', 'Chicken', 30], ['Crevettes', 'Prawns', 60]]];
        $egg = ['Suppléments', 'Extras', true, [['Œuf au plat', 'Fried egg', 20], ['Double garniture', 'Double topping', 50]]];

        return [
            ['fr' => 'Salé', 'en' => 'Savoury', 'products' => [
                ['image' => 'dholl-puri', 'price' => 45,
                    'fr' => ['Dholl puri', 'La paire, avec rougaille et cari gros pois'],
                    'en' => ['Dholl puri', 'A pair, with rougaille and butter bean curry'],
                    'groups' => [$chilli, ['Suppléments', 'Extras', true, [['Achards', 'Pickled vegetables', 10], ['Double cari', 'Double curry', 15]]]]],
                ['image' => 'gato-pima', 'price' => 60,
                    'fr' => ['Gato pima', 'Six pièces, frites à la commande'],
                    'en' => ['Gato pima', 'Six split pea chilli cakes, fried to order']],
                ['image' => 'samoussas', 'price' => 50,
                    'fr' => ['Samoussas', 'Cinq pièces bien croustillantes'],
                    'en' => ['Samosas', 'Five crispy pieces'],
                    'groups' => [['Garniture', 'Filling', false, [['Légumes', 'Vegetables', 0], ['Poulet', 'Chicken', 15], ['Poisson', 'Fish', 15]]]]],
                ['image' => 'boulettes', 'price' => 90, 'sold_out' => true,
                    'fr' => ['Boulettes', 'Six pièces, bouillon et sauce à l’ail'],
                    'en' => ['Boulettes', 'Six dumplings, broth and garlic sauce']],
            ]],
            ['fr' => 'Mines et bols', 'en' => 'Noodles and bowls', 'products' => [
                ['image' => 'mine-frite', 'price' => 130,
                    'fr' => ['Mine frite', 'Nouilles sautées au wok, sauce à l’ail'],
                    'en' => ['Mine frite', 'Wok-fried noodles, garlic sauce'],
                    'groups' => [$size, $topping, $egg]],
                ['image' => 'mine-bouillie', 'price' => 120,
                    'fr' => ['Mine bouillie', 'Nouilles au bouillon, brèdes et œuf'],
                    'en' => ['Mine bouillie', 'Noodles in broth, greens and egg'],
                    'groups' => [$size, $topping]],
                ['image' => 'bol-renverse', 'price' => 180,
                    'fr' => ['Bol renversé', 'Riz, sauté de légumes et œuf au plat'],
                    'en' => ['Upside-down bowl', 'Rice, stir-fried vegetables and fried egg'],
                    'groups' => [$topping]],
            ]],
            ['fr' => 'Sucré', 'en' => 'Sweet', 'products' => [
                ['image' => 'napolitaines', 'price' => 75,
                    'fr' => ['Napolitaines', 'Trois sablés à la confiture, glaçage rose'],
                    'en' => ['Napolitaines', 'Three jam shortbreads with pink icing']],
                ['image' => 'tarte-banane', 'price' => 50,
                    'fr' => ['Tarte banane', 'Pâte croisillon, banane compotée'],
                    'en' => ['Banana tart', 'Lattice pastry, slow-cooked banana']],
                ['image' => 'gato-patate', 'price' => 60,
                    'fr' => ['Gato patate', 'Trois chaussons de patate douce au coco'],
                    'en' => ['Gato patate', 'Three sweet potato and coconut turnovers']],
            ]],
            ['fr' => 'Boissons', 'en' => 'Drinks', 'products' => [
                ['image' => 'alouda', 'price' => 80,
                    'fr' => ['Alouda', 'Lait frais, graines de basilic, glace vanille'],
                    'en' => ['Alouda', 'Cold milk, basil seeds, vanilla ice cream']],
                ['image' => 'limonade', 'price' => 60,
                    'fr' => ['Limonade maison', 'Citron vert pressé, peu sucrée'],
                    'en' => ['Homemade limeade', 'Fresh lime, lightly sweetened']],
                ['image' => 'the-vanille', 'price' => 35,
                    'fr' => ['Thé vanille', 'Servi chaud, avec ou sans lait'],
                    'en' => ['Vanilla tea', 'Served hot, with or without milk'],
                    'groups' => [['Lait', 'Milk', false, [['Avec lait', 'With milk', 0], ['Sans lait', 'Without milk', 0]]]]],
            ]],
        ];
    }
}
