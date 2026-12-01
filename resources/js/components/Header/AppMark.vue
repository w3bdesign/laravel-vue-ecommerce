<template>
    <router-link
        to="/"
        class="group inline-flex items-center gap-2.5 no-underline"
        aria-label="Hyllekant, home"
    >
        <svg viewBox="0 0 32 40" class="h-9 w-auto shrink-0" aria-hidden="true">
            <path d="M3 4h26v28l-13 6-13-6z" fill="var(--color-signal)" />
            <circle cx="16" cy="11" r="3" fill="var(--color-rail)" />
            <path
                d="M8 21h16M8 26h10"
                stroke="#fff"
                stroke-width="2.5"
                stroke-linecap="square"
            />
        </svg>
        <span
            class="font-expanded text-xl leading-none font-black tracking-tight text-white sm:text-2xl"
            >Hyllekant</span
        >
    </router-link>
</template>
