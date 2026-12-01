<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->json('specs')->nullable()->after('price');
        });

        Schema::table('order_product', function (Blueprint $table) {
            $table->unsignedInteger('unit_price')->default(0)->after('quantity');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->unique('transaction_id');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropUnique(['transaction_id']);
        });

        Schema::table('order_product', function (Blueprint $table) {
            $table->dropColumn('unit_price');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('specs');
        });
    }
};
