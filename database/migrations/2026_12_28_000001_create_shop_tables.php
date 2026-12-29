<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Une seule ligne : l'application ne gère qu'un commerce.
        Schema::create('shops', function (Blueprint $table) {
            $table->id();
            $table->string('name', 40);
            $table->string('whatsapp_number', 15)->nullable();
            $table->timestamps();
        });

        Schema::create('opening_hours', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('weekday'); // ISO : 1 = lundi, 7 = dimanche
            $table->time('opens_at');
            $table->time('closes_at'); // <= opens_at : ferme après minuit
            $table->index(['weekday', 'opens_at']);
        });

        Schema::create('delivery_zones', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->unsignedInteger('fee'); // roupies entières
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name_fr', 40);
            $table->string('name_en', 40)->nullable();
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('name_fr', 80);
            $table->string('name_en', 80)->nullable();
            $table->string('description_fr', 160)->nullable();
            $table->string('description_en', 160)->nullable();
            $table->unsignedInteger('price'); // roupies entières
            $table->string('photo_path')->nullable();
            $table->boolean('sold_out')->default(false);
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
            $table->index(['category_id', 'position']);
        });

        Schema::create('option_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('name_fr', 60);
            $table->string('name_en', 60)->nullable();
            // false : un choix obligatoire (taille) ; true : autant que voulu (suppléments).
            $table->boolean('multiple')->default(false);
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('option_group_id')->constrained()->cascadeOnDelete();
            $table->string('name_fr', 60);
            $table->string('name_en', 60)->nullable();
            $table->unsignedInteger('extra_price')->default(0); // s'ajoute au prix du produit
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        // Laravel ignore « unsigned » sous PostgreSQL : on refuse les montants négatifs ici.
        foreach (['products' => 'price', 'options' => 'extra_price', 'delivery_zones' => 'fee'] as $table => $column) {
            DB::statement("ALTER TABLE {$table} ADD CONSTRAINT {$table}_{$column}_positive CHECK ({$column} >= 0)");
        }
        DB::statement('ALTER TABLE opening_hours ADD CONSTRAINT opening_hours_weekday_iso CHECK (weekday BETWEEN 1 AND 7)');
    }

    public function down(): void
    {
        foreach (['options', 'option_groups', 'products', 'categories', 'delivery_zones', 'opening_hours', 'shops'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
