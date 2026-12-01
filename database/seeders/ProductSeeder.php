<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * @var array<string, string> Category name keyed by slug.
     */
    private const CATEGORIES = [
        'ultrabooks' => 'Ultrabooks',
        'creator' => 'Creator',
        'gaming' => 'Gaming',
        'business' => 'Business',
        'everyday' => 'Everyday',
    ];

    private const MEMORY_16GB_LPDDR5 = '16 GB LPDDR5';

    private const SSD_512GB = '512 GB NVMe SSD';

    private const SSD_1TB = '1 TB NVMe SSD';

    private const INTEGRATED_GRAPHICS = 'Integrated graphics';

    public function run(): void
    {
        $categories = collect(self::CATEGORIES)->map(
            fn (string $name, string $slug) => Category::updateOrCreate(['slug' => $slug], ['name' => $name])
        );

        foreach ($this->catalog() as $item) {
            $product = Product::updateOrCreate(['slug' => $item['slug']], [
                'name' => $item['name'],
                'description' => $item['description'],
                'price' => $item['price'],
                'imageUrl' => "/images/products/{$item['slug']}.jpg",
                'specs' => $item['specs'],
            ]);

            $product->categories()->sync([$categories[$item['category']]->id]);
        }
    }

    /**
     * @return list<array{slug: string, name: string, category: string, price: int, description: string, specs: array<string, string>}>
     */
    private function catalog(): array
    {
        return [
            ...$this->ultrabooks(),
            ...$this->creatorLaptops(),
            ...$this->gamingLaptops(),
            ...$this->businessLaptops(),
            ...$this->everydayLaptops(),
        ];
    }

    /**
     * @return list<array{slug: string, name: string, category: string, price: int, description: string, specs: array<string, string>}>
     */
    private function ultrabooks(): array
    {
        return [
            [
                'slug' => 'aurora-air-13',
                'name' => 'Aurora Air 13',
                'category' => 'ultrabooks',
                'price' => 12990,
                'description' => 'A thin aluminium 13-inch laptop built for carrying everywhere. The fanless design keeps it silent during writing, browsing and video calls, and two USB-C ports handle charging and displays.',
                'specs' => [
                    'display' => '13.3" IPS, 2560 x 1600, 400 nits',
                    'processor' => '8-core low-power processor',
                    'memory' => self::MEMORY_16GB_LPDDR5,
                    'storage' => self::SSD_512GB,
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '54 Wh, up to 15 hours',
                    'weight' => '1.15 kg',
                ],
            ],
            [
                'slug' => 'aurora-air-15',
                'name' => 'Aurora Air 15',
                'category' => 'ultrabooks',
                'price' => 15490,
                'description' => 'The larger Aurora Air adds a 15-inch screen and a full-size keyboard while staying slim enough for a daily commute. A quiet single-fan cooler gives it a little more headroom for longer workloads.',
                'specs' => [
                    'display' => '15.3" IPS, 2880 x 1864, 500 nits',
                    'processor' => '10-core low-power processor',
                    'memory' => self::MEMORY_16GB_LPDDR5,
                    'storage' => self::SSD_1TB,
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '66 Wh, up to 16 hours',
                    'weight' => '1.51 kg',
                ],
            ],
        ];
    }

    /**
     * @return list<array{slug: string, name: string, category: string, price: int, description: string, specs: array<string, string>}>
     */
    private function creatorLaptops(): array
    {
        return [
            [
                'slug' => 'kestrel-pro-14',
                'name' => 'Kestrel Pro 14',
                'category' => 'creator',
                'price' => 24990,
                'description' => 'A compact workstation for photo and video editing on the move. The 14-inch OLED panel covers the full DCI-P3 colour space, and a dedicated graphics chip accelerates exports and timeline playback.',
                'specs' => [
                    'display' => '14.5" OLED, 2880 x 1800, 120 Hz, 100% DCI-P3',
                    'processor' => '14-core performance processor',
                    'memory' => '32 GB LPDDR5X',
                    'storage' => self::SSD_1TB,
                    'graphics' => 'Dedicated GPU, 8 GB GDDR6',
                    'battery' => '75 Wh, up to 11 hours',
                    'weight' => '1.65 kg',
                ],
            ],
            [
                'slug' => 'kestrel-pro-16',
                'name' => 'Kestrel Pro 16',
                'category' => 'creator',
                'price' => 32990,
                'description' => 'The 16-inch Kestrel Pro gives colour-critical work more room, with a factory-calibrated mini-LED display and plenty of memory for large projects. An SD card reader and HDMI 2.1 make it easy to connect cameras and reference monitors.',
                'specs' => [
                    'display' => '16" mini-LED, 3456 x 2160, 120 Hz, 1000 nits peak',
                    'processor' => '16-core performance processor',
                    'memory' => '64 GB LPDDR5X',
                    'storage' => '2 TB NVMe SSD',
                    'graphics' => 'Dedicated GPU, 12 GB GDDR6',
                    'battery' => '99.9 Wh, up to 12 hours',
                    'weight' => '2.10 kg',
                ],
            ],
            [
                'slug' => 'studio-slate-13',
                'name' => 'Studio Slate 13',
                'category' => 'creator',
                'price' => 14990,
                'description' => 'A detachable tablet with a keyboard cover and a pressure-sensitive pen in the box. The 3:2 OLED screen suits illustration, handwritten notes and photo retouching.',
                'specs' => [
                    'display' => '13" OLED touchscreen, 2880 x 1920, 3:2',
                    'processor' => '8-core low-power processor',
                    'memory' => '16 GB LPDDR5X',
                    'storage' => self::SSD_512GB,
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '48 Wh, up to 10 hours',
                    'weight' => '0.88 kg (tablet only)',
                ],
            ],
        ];
    }

    /**
     * @return list<array{slug: string, name: string, category: string, price: int, description: string, specs: array<string, string>}>
     */
    private function gamingLaptops(): array
    {
        return [
            [
                'slug' => 'vanta-g7',
                'name' => 'Vanta G7',
                'category' => 'gaming',
                'price' => 21990,
                'description' => 'A 15-inch gaming laptop with a fast 165 Hz display and a dual-fan cooling system. A per-key RGB keyboard and a wide range of ports make it a solid desktop replacement for current titles.',
                'specs' => [
                    'display' => '15.6" IPS, 2560 x 1440, 165 Hz',
                    'processor' => '12-core performance processor',
                    'memory' => '16 GB DDR5',
                    'storage' => self::SSD_1TB,
                    'graphics' => 'Dedicated GPU, 8 GB GDDR6',
                    'battery' => '80 Wh, up to 6 hours',
                    'weight' => '2.30 kg',
                ],
            ],
            [
                'slug' => 'vanta-g9-ultra',
                'name' => 'Vanta G9 Ultra',
                'category' => 'gaming',
                'price' => 38990,
                'description' => 'The flagship Vanta pairs a high-end graphics chip with a 240 Hz 17-inch screen for high-refresh gaming. Vapour-chamber cooling and a mechanical keyboard are built in, and two internal M.2 slots allow easy storage upgrades.',
                'specs' => [
                    'display' => '17.3" IPS, 2560 x 1600, 240 Hz',
                    'processor' => '24-core performance processor',
                    'memory' => '32 GB DDR5',
                    'storage' => '2 TB NVMe SSD (2 x M.2 slots)',
                    'graphics' => 'Dedicated GPU, 16 GB GDDR7',
                    'battery' => '99 Wh, up to 5 hours',
                    'weight' => '3.20 kg',
                ],
            ],
        ];
    }

    /**
     * @return list<array{slug: string, name: string, category: string, price: int, description: string, specs: array<string, string>}>
     */
    private function businessLaptops(): array
    {
        return [
            [
                'slug' => 'ledger-x1',
                'name' => 'Ledger X1',
                'category' => 'business',
                'price' => 17490,
                'description' => 'A lightweight 14-inch business laptop with a fingerprint reader, IR camera and a privacy shutter. The spill-resistant keyboard and matte display are designed for long days of documents and meetings.',
                'specs' => [
                    'display' => '14" IPS anti-glare, 1920 x 1200, 400 nits',
                    'processor' => '10-core business processor',
                    'memory' => self::MEMORY_16GB_LPDDR5,
                    'storage' => self::SSD_512GB,
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '57 Wh, up to 14 hours',
                    'weight' => '1.12 kg',
                ],
            ],
            [
                'slug' => 'ledger-x5',
                'name' => 'Ledger X5',
                'category' => 'business',
                'price' => 22490,
                'description' => 'The Ledger X5 adds a sharper display, more memory and optional LTE connectivity to the business line. A Thunderbolt dock connection, smart-card reader and TPM 2.0 chip suit managed corporate fleets.',
                'specs' => [
                    'display' => '14" IPS anti-glare, 2880 x 1800, 500 nits',
                    'processor' => '14-core business processor',
                    'memory' => '32 GB LPDDR5X',
                    'storage' => self::SSD_1TB,
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '65 Wh, up to 15 hours',
                    'weight' => '1.25 kg',
                ],
            ],
            [
                'slug' => 'tundra-rugged-14',
                'name' => 'Tundra Rugged 14',
                'category' => 'business',
                'price' => 27990,
                'description' => 'A semi-rugged laptop for field work, with a magnesium chassis, sealed ports and a sunlight-readable display. A second, hot-swappable battery lets it keep running while one pack is replaced.',
                'specs' => [
                    'display' => '14" IPS touchscreen, 1920 x 1080, 1000 nits',
                    'processor' => '10-core business processor',
                    'memory' => '16 GB DDR5',
                    'storage' => self::SSD_512GB,
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '2 x 53 Wh hot-swappable, up to 20 hours',
                    'weight' => '2.40 kg',
                ],
            ],
        ];
    }

    /**
     * @return list<array{slug: string, name: string, category: string, price: int, description: string, specs: array<string, string>}>
     */
    private function everydayLaptops(): array
    {
        return [
            [
                'slug' => 'pebble-chromebook-14',
                'name' => 'Pebble Chromebook 14',
                'category' => 'everyday',
                'price' => 4990,
                'description' => 'An affordable Chromebook for browsing, streaming and schoolwork. It starts quickly, updates automatically and stores files in the cloud, with a comfortable keyboard and a full-HD screen.',
                'specs' => [
                    'display' => '14" IPS, 1920 x 1080',
                    'processor' => '4-core efficiency processor',
                    'memory' => '8 GB LPDDR4X',
                    'storage' => '128 GB eMMC',
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '47 Wh, up to 12 hours',
                    'weight' => '1.40 kg',
                ],
            ],
            [
                'slug' => 'pebble-flip-13',
                'name' => 'Pebble Flip 13',
                'category' => 'everyday',
                'price' => 7490,
                'description' => 'A 2-in-1 convertible with a 360-degree hinge, so it works as a laptop, tent or tablet. The touchscreen supports an active stylus for notes and sketches.',
                'specs' => [
                    'display' => '13.3" IPS touchscreen, 1920 x 1080',
                    'processor' => '6-core efficiency processor',
                    'memory' => '8 GB LPDDR5',
                    'storage' => '256 GB NVMe SSD',
                    'graphics' => self::INTEGRATED_GRAPHICS,
                    'battery' => '50 Wh, up to 11 hours',
                    'weight' => '1.30 kg',
                ],
            ],
        ];
    }
}
