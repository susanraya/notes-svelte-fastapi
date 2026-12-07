<script module lang="ts">
  import type { Component } from "svelte";

  import Notes from "./screens/Notes.svelte";
  import Note from "./screens/Note.svelte";

  // Screens marked bare (shown before sign-in, or hidden from the menu) render on their own.
  export const routes: Array<{ path: string; component: Component; bare?: boolean }> = [
    { path: "/notes", component: Notes },
    { path: "/note", component: Note },
  ];
  // Where an unknown path lands.
  export const fallback = "/notes";
</script>

<script lang="ts">
  import { go, location, matches } from "./lib/router.svelte";

  const current = $derived(routes.find((route) => matches(route.path, location.path)));

  $effect(() => {
    if (!current) go(fallback, true);
  });

  function linkClass(path: string): string {
    const active = path === "/" ? location.path === "/" : location.path.startsWith(path);
    return [
      "flex items-center gap-2 rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
      active ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
    ].join(" ");
  }

  function follow(event: MouseEvent, path: string): void {
    event.preventDefault();
    go(path);
  }
</script>

{#if current?.bare}
  <current.component />
{:else if current}
  <div class="flex min-h-screen flex-col lg:flex-row">
    <aside
      class="w-full shrink-0 border-b p-3 lg:w-56 lg:border-b-0 lg:border-r lg:p-4"
      style="background-color: var(--brand-surface); border-color: var(--brand-border)"
    >
      <p
        class="mb-2 px-3 text-sm font-semibold lg:mb-4"
        style="font-family: var(--brand-font-heading)"
      >
        notes svelte fastapi
      </p>
      <nav aria-label="App menu" class="flex flex-row gap-1 overflow-x-auto lg:flex-col">
        <a
          href="/notes"
          class={linkClass("/notes") + " min-h-[44px] shrink-0"}
          onclick={(event) => follow(event, "/notes")}
        >
          Notes
        </a>
        <a
          href="/note"
          class={linkClass("/note") + " min-h-[44px] shrink-0"}
          onclick={(event) => follow(event, "/note")}
        >
          Note
        </a>
      </nav>
    </aside>
    <main class="flex-1 overflow-auto">
      <current.component />
    </main>
  </div>
{/if}
