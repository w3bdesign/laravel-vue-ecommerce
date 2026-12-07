<?php

namespace Tests\Browser;

use App\Models\Product;
use Laravel\Dusk\Browser;
use Tests\DuskTestCase;

class ShopTest extends DuskTestCase
{
    private const CART_COUNT = '[dusk=cart-count]';

    private const SITE_SEARCH = '#site-search';

    private const MENU_TOGGLE = '[aria-controls=mobile-menu]';

    private const MOBILE_MENU = '#mobile-menu';

    private const ADD_TO_CART = 'Add To Cart';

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
        $appUrl = config('app.url');
        $appHost = is_string($appUrl) ? parse_url($appUrl, PHP_URL_HOST) : null;
        $this->assertIsString($appHost, 'APP_URL must include a host.');

        $errors = [];

        foreach ($browser->driver->manage()->getLog('browser') as $entry) {
            if (! is_array($entry) || ($entry['level'] ?? null) !== 'SEVERE' || ! is_string($entry['message'] ?? null)) {
                continue;
            }

            $message = $entry['message'];

            // External resources (faker image hosts, js.stripe.com) are outside the app's control.
            if (str_contains($message, $appHost) && ! str_contains($message, 'Failed to load resource')) {
                $errors[] = $message;
            }
        }

        $this->assertEmpty($errors, "Console errors:\n".implode("\n", $errors));
    }

    public function test_home_carousel_opens_a_product(): void
    {
        $this->browse(function (Browser $browser) {
            $browser->visit('/')
                ->waitFor('#hero-carousel')
                ->assertSee('Shop by aisle')
                ->assertSee('Compare the range')
                ->click('[aria-label^="Show slide 2:"]')
                ->waitFor('[aria-label^="Show slide 2:"][aria-current=true]')
                ->click('[aria-label="Next laptop"]')
                ->waitFor('[aria-label^="Show slide 3:"][aria-current=true]')
                ->screenshot('home')
                ->click('#hero-carousel > article:nth-child(3) a')
                ->waitUntil("window.location.hash.startsWith('#/product/')")
                ->waitFor('#spec-heading')
                ->assertSee(self::ADD_TO_CART);

            $this->assertNoAppConsoleErrors($browser);
        });
    }

    public function test_search_opens_a_product(): void
    {
        $product = $this->product();

        $this->browse(function (Browser $browser) use ($product) {
            $browser->visit('/')
                ->waitFor(self::SITE_SEARCH)
                ->type(self::SITE_SEARCH, substr($product->name, 0, 6))
                ->waitFor('#search-results [role=option]')
                ->assertSeeIn('#search-results', $product->name)
                ->keys(self::SITE_SEARCH, '{arrow_down}', '{enter}')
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
                ->waitFor(self::MENU_TOGGLE)
                ->click(self::MENU_TOGGLE)
                ->waitFor(self::MOBILE_MENU)
                ->assertSeeIn(self::MOBILE_MENU, 'All laptops')
                ->keys(self::MOBILE_MENU.' a', '{escape}')
                ->waitUntilMissing(self::MOBILE_MENU)
                ->assertFocused(self::MENU_TOGGLE);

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
                ->waitForText(self::ADD_TO_CART)
                ->assertSee($product->name)
                ->press(self::ADD_TO_CART)
                ->press(self::ADD_TO_CART)
                ->waitForTextIn(self::CART_COUNT, '2')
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
                ->assertSeeIn(self::CART_COUNT, '0');

            $this->assertNoAppConsoleErrors($browser);
        });
    }
}
