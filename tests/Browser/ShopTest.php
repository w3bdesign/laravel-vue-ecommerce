<?php

namespace Tests\Browser;

use App\Models\Product;
use Laravel\Dusk\Browser;
use Tests\DuskTestCase;

class ShopTest extends DuskTestCase
{
    private function product(): Product
    {
        return Product::query()->orderBy('id')->first()
            ?? Product::factory()->create(['price' => 500]);
    }

    /**
     * Fail on JavaScript errors originating from our own bundle.
     */
    private function assertNoAppConsoleErrors(Browser $browser): void
    {
        $errors = collect($browser->driver->manage()->getLog('browser'))
            ->filter(fn ($entry) => $entry['level'] === 'SEVERE')
            // External resources (faker image hosts, js.stripe.com) are outside the app's control.
            ->reject(fn ($entry) => ! str_contains($entry['message'], parse_url(config('app.url'), PHP_URL_HOST)))
            ->reject(fn ($entry) => str_contains($entry['message'], 'Failed to load resource'))
            ->pluck('message');

        $this->assertEmpty($errors->all(), "Console errors:\n".$errors->implode("\n"));
    }

    public function test_home_page_shelf_adds_to_cart(): void
    {
        $this->browse(function (Browser $browser) {
            $browser->visit('/')
                ->script('window.localStorage.clear();');

            $browser->refresh()
                ->waitFor('#hero-shelf')
                ->assertSee('Shop by aisle')
                ->assertSee('Compare the range')
                ->click('#hero-shelf li:first-child button')
                ->waitForTextIn('[dusk=cart-count]', '1')
                ->assertPresent('#hero-shelf li:first-child [dusk=in-cart]')
                ->screenshot('home');

            $this->assertNoAppConsoleErrors($browser);
        });
    }

    public function test_search_opens_a_product(): void
    {
        $product = $this->product();

        $this->browse(function (Browser $browser) use ($product) {
            $browser->visit('/')
                ->waitFor('#site-search')
                ->type('#site-search', substr($product->name, 0, 6))
                ->waitFor('#search-results [role=option]')
                ->assertSeeIn('#search-results', $product->name)
                ->keys('#site-search', '{arrow_down}', '{enter}')
                ->waitUntil("window.location.hash === '#/product/{$product->slug}'")
                ->waitFor('#spec-heading');

            $this->assertNoAppConsoleErrors($browser);
        });
    }

    public function test_mobile_menu_opens_and_closes_with_escape(): void
    {
        $this->browse(function (Browser $browser) {
            $browser->resize(390, 844)
                ->visit('/')
                ->waitFor('[aria-controls=mobile-menu]')
                ->click('[aria-controls=mobile-menu]')
                ->waitFor('#mobile-menu')
                ->assertSeeIn('#mobile-menu', 'All laptops')
                ->keys('#mobile-menu a', '{escape}')
                ->waitUntilMissing('#mobile-menu')
                ->assertFocused('[aria-controls=mobile-menu]');

            $browser->resize(1440, 900);
        });
    }

    public function test_products_page_lists_products(): void
    {
        $product = $this->product();

        $this->browse(function (Browser $browser) use ($product) {
            $browser->visit('/#/products')
                ->waitForText($product->name)
                ->assertPresent('a[href="#/product/'.$product->slug.'"]')
                ->screenshot('products');

            $this->assertNoAppConsoleErrors($browser);
        });
    }

    public function test_product_can_be_added_to_cart_and_checked_out(): void
    {
        $product = $this->product();

        $this->browse(function (Browser $browser) use ($product) {
            $browser->visit('/')
                ->script('window.localStorage.clear();');

            $browser->refresh()
                ->visit('/#/product/'.$product->slug)
                ->waitForText('Add To Cart')
                ->assertSee($product->name)
                ->press('Add To Cart')
                ->press('Add To Cart')
                ->waitForTextIn('[dusk=cart-count]', '2')
                ->assertSee('2 in your cart')
                ->screenshot('product')
                ->click('[dusk=cart-link]');

            $browser
                ->waitForText('Cart summary')
                ->assertSee($product->name)
                ->type('input[name=firstName]', 'Ola')
                ->type('input[name=lastName]', 'Nordmann')
                ->type('input[name=address]', 'Karl Johans gate 1')
                ->type('input[name=zipcode]', '0154')
                ->type('input[name=city]', 'Oslo')
                ->type('input[name=state]', 'Oslo')
                ->type('input[name=email]', 'ola@example.com')
                ->press('Save details')
                ->waitForText('Ola Nordmann')
                ->assertSee('Stripe payment')
                ->assertSee('ola@example.com')
                ->assertPresent('#card-element')
                ->assertSee('Submit order')
                ->screenshot('checkout')
                ->press('Remove')
                ->waitForText('Cart is currently empty')
                ->assertSeeIn('[dusk=cart-count]', '0');

            $this->assertNoAppConsoleErrors($browser);
        });
    }
}
