<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Support\ListOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('merchant/categories', [
            'categories' => Category::query()->withCount('products')->orderBy('position')->orderBy('id')->get()
                ->map(fn (Category $category) => [
                    'id' => $category->id,
                    'nameFr' => $category->name_fr,
                    'nameEn' => $category->name_en,
                    'productCount' => $category->products_count,
                ])->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Category::create([...$this->names($request), 'position' => (Category::query()->max('position') ?? -1) + 1]);
        Inertia::flash('success', 'Catégorie ajoutée.');

        return back();
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $category->update($this->names($request));
        Inertia::flash('success', 'Catégorie enregistrée.');

        return back();
    }

    public function destroy(Category $category): RedirectResponse
    {
        if ($category->products()->exists()) {
            Inertia::flash('error', 'Cette catégorie contient encore des produits. Déplacez-les ou supprimez-les d\'abord.');

            return back();
        }

        $category->delete();
        Inertia::flash('success', 'Catégorie supprimée.');

        return back();
    }

    public function move(Request $request, Category $category): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];
        ListOrder::move($category, Category::query(), $direction);

        return back();
    }

    /** @return array{name_fr: string, name_en: ?string} */
    private function names(Request $request): array
    {
        $names = $request->validate([
            'nameFr' => ['required', 'string', 'max:40'],
            'nameEn' => ['nullable', 'string', 'max:40'],
        ]);

        return ['name_fr' => $names['nameFr'], 'name_en' => $names['nameEn'] ?? null];
    }
}
