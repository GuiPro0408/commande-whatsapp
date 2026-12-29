<?php

namespace App\Http\Controllers;

use App\Http\Requests\QuoteRequest;
use App\Support\OrderQuote;
use Illuminate\Http\JsonResponse;

class QuoteController extends Controller
{
    /** Recalcule la commande avec les prix du moment. Rien n'est enregistré. */
    public function __invoke(QuoteRequest $request, OrderQuote $quote): JsonResponse
    {
        return response()->json($quote->calculate($request->validated(), now()));
    }
}
