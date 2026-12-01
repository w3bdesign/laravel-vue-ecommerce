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

    public function test_home_page_renders_carousel(): void
    {
        $this->browse(function (Browser $browser) {
            $browser->visit('/')
                ->waitFor('.swiper')
                ->assertPresent('.swiper-button-next')
                ->screenshot('home');

            $this->assertNoAppConsoleErrors($browser);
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

            $browser->visit('/#/product/'.$product->slug)
                ->waitForText('Add To Cart')
                ->assertSee($product->name)
                ->press('Add To Cart')
                ->press('Add To Cart')
                // The cart is rendered in both the mobile menu and the desktop header; use the visible one.
                ->waitUntil("[...document.querySelectorAll('[dusk=cart-count]')].some(el => el.offsetParent !== null && el.textContent.trim() === '2')")
                ->screenshot('product')
                ->script("[...document.querySelectorAll('[dusk=cart-link]')].find(el => el.offsetParent !== null).click();");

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
                ->waitForText('Stripe payment')
                ->assertSee('Ola Nordmann')
                ->assertSee('ola@example.com')
                ->assertPresent('#card-element')
                ->screenshot('checkout');

            $this->assertNoAppConsoleErrors($browser);
        });
    }
}
