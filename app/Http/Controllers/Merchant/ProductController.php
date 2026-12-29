<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\ProductRequest;
use App\Models\Category;
use App\Models\Option;
use App\Models\OptionGroup;
use App\Models\Product;
use App\Support\ListOrder;
use App\Support\ProductWriter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('merchant/products', [
            'categories' => Category::query()->with('products.optionGroups.options')->orderBy('position')->orderBy('id')->get()
                ->map(fn (Category $category) => [
                    'id' => $category->id,
                    'name' => $category->name_fr,
                    'products' => $category->products->map(fn (Product $product) => [
                        'id' => $product->id,
                        'name' => $product->name_fr,
                        'startingPrice' => $product->startingPrice(),
                        'priceVaries' => $product->hasVariablePrice(),
                        'photo' => $product->photoUrl(),
                        'soldOut' => $product->sold_out,
                    ])->all(),
                ])->all(),
        ]);
    }

    public function create(Request $request): Response
    {
        return $this->form(null, $request->integer('categorie') ?: null);
    }

    public function store(ProductRequest $request, ProductWriter $writer): RedirectResponse
    {
        $writer->save(new Product, $request->validated(), $request->file('photo'));
        Inertia::flash('success', 'Produit ajouté.');

        return redirect()->route('merchant.products.index');
    }

    public function edit(Product $product): Response
    {
        return $this->form($product, $product->category_id);
    }

    public function update(ProductRequest $request, Product $product, ProductWriter $writer): RedirectResponse
    {
        $writer->save($product, $request->validated(), $request->file('photo'));
        Inertia::flash('success', 'Produit enregistré.');

        return redirect()->route('merchant.products.index');
    }

    public function destroy(Product $product, ProductWriter $writer): RedirectResponse
    {
        $writer->delete($product);
        Inertia::flash('success', 'Produit supprimé.');

        return redirect()->route('merchant.products.index');
    }

    /** L'état voulu est envoyé, pas « l'inverse » : un double envoi ne change rien. */
    public function availability(Request $request, Product $product): RedirectResponse
    {
        $product->update(['sold_out' => $request->validate(['soldOut' => ['required', 'boolean']])['soldOut']]);

        return back();
    }

    public function move(Request $request, Product $product): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];
        ListOrder::move($product, Product::query()->where('category_id', $product->category_id), $direction);

        return back();
    }

    private function form(?Product $product, ?int $categoryId): Response
    {
        $siblingIds = $product?->category->products()->pluck('id');

        return Inertia::render('merchant/product-form', [
            'categories' => Category::query()->orderBy('position')->orderBy('id')->get()
                ->map(fn (Category $category) => ['id' => $category->id, 'name' => $category->name_fr])->all(),
            'categoryId' => $categoryId,
            'product' => $product === null ? null : [
                'id' => $product->id,
                'nameFr' => $product->name_fr,
                'nameEn' => $product->name_en,
                'descriptionFr' => $product->description_fr,
                'descriptionEn' => $product->description_en,
                'price' => $product->price,
                'soldOut' => $product->sold_out,
                'photo' => $product->photoUrl(),
                'isFirst' => $siblingIds->first() === $product->id,
                'isLast' => $siblingIds->last() === $product->id,
                'optionGroups' => $product->optionGroups()->with('options')->get()->map(fn (OptionGroup $group) => [
                    'id' => $group->id,
                    'nameFr' => $group->name_fr,
                    'nameEn' => $group->name_en,
                    'multiple' => $group->multiple,
                    'options' => $group->options->map(fn (Option $option) => [
                        'id' => $option->id,
                        'nameFr' => $option->name_fr,
                        'nameEn' => $option->name_en,
                        'extraPrice' => $option->extra_price,
                    ])->all(),
                ])->all(),
            ],
        ]);
    }
}
