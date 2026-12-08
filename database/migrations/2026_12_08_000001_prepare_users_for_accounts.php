<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Users used to exist only as guest-checkout customers. Accounts need a
 * verification timestamp, and a sign-up has no postal address until the first
 * checkout fills it in.
 */
return new class extends Migration
{
    private const ADDRESS_COLUMNS = ['address', 'city', 'state', 'zipcode'];

    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('email_verified_at')->nullable()->after('email');

            foreach (self::ADDRESS_COLUMNS as $column) {
                $table->string($column)->nullable()->change();
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('email_verified_at');

            foreach (self::ADDRESS_COLUMNS as $column) {
                $table->string($column)->nullable(false)->change();
            }
        });
    }
};
