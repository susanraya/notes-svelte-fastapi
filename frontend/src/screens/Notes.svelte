<script>
  /* eslint-disable @typescript-eslint/no-unused-vars -- generated imports, matched generously */
  import { Empty, Select, Switch } from "@/lib/ui";
  import { brand } from "@/lib/brand";
  import { useNavigate } from "@/lib/navigate";
  import { createNote, deleteNote, listNotes, setLastOpenedId } from "@/lib/notes/storage";
  import { previewOf, titleOf } from "@/lib/notes";

  const navigate = useNavigate();

  const SCREEN = "Notes";
  const mix = (colour, percent) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

  const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const VIEWS = ["All", "Today", "Last 7 days", "Older"];
  const PAGE_SIZE = 8;

  let notes = $state(listNotes());
  let view = $state("All");
  let query = $state("");
  let picked = $state([]);
  let page = $state(1);
  let confirming = $state(false);
  let notice = $state("");
  let confirmBtn = $state(null);

  const rule = `2px solid ${brand.primaryColor}`;
  const hair = `1px solid ${mix(brand.primaryColor, 16)}`;

  const wordsOf = (content) => (content.trim() ? content.trim().split(/\s+/).length : 0);
  const day = (iso) => `${iso.slice(8, 10)} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
  const stamp = (iso) => `${day(iso)} ${iso.slice(11, 16)}`;
  const daysAgo = (iso) => Math.floor((Date.now() - Date.parse(iso)) / 86400000);

  function inView(n) {
    if (view === "All") return true;
    const d = daysAgo(n.updated_at);
    if (view === "Today") return d === 0;
    if (view === "Last 7 days") return d <= 6;
    return d > 6;
  }
  const matches = (n) => n.content.toLowerCase().includes(query.trim().toLowerCase());

  const filtered = $derived(
    notes
      .filter((n) => inView(n) && matches(n))
      .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)),
  );
  const pageCount = $derived(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const safePage = $derived(Math.min(page, pageCount));
  const rows = $derived(filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE));

  const toggle = (id) =>
    (picked = picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id]);

  function openNote(n) {
    setLastOpenedId(n.id);
    navigate("note");
  }
  function addNote() {
    const n = createNote();
    notes = listNotes();
    openNote(n);
  }

  function askDelete() {
    notice = "";
    confirming = true;
  }
  function cancelDelete() {
    confirming = false;
  }
  function removePicked() {
    const count = picked.length;
    picked.forEach((id) => deleteNote(id));
    notes = listNotes();
    notice = `${count} note${count === 1 ? "" : "s"} deleted for good.`;
    picked = [];
    confirming = false;
    page = 1;
  }

  $effect(() => {
    if (confirming && confirmBtn) confirmBtn.focus();
  });
</script>

<div
  class="bg-white px-3 sm:px-6 lg:px-8"
  style="color: {brand.primaryColor}; font-family: {brand.fontBody};"
>
  <div
    class="flex flex-col gap-3 pb-4 sm:flex-row sm:items-end sm:justify-between"
    style="border-bottom: {rule}"
  >
    <div>
      <p
        class="text-[11px] font-bold uppercase tracking-[0.18em]"
        style="color: {brand.neutralColor}"
      >
        Stored on this device
      </p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight" style="font-family: {brand.fontHeading}">
        {SCREEN}
      </h1>
    </div>
    <button
      type="button"
      class="h-11 min-h-[44px] px-4 text-xs font-bold uppercase tracking-[0.14em] text-white sm:h-9"
      style="background-color: {brand.primaryColor}; border-radius: {brand.radius}"
      onclick={addNote}>+ New note</button
    >
  </div>

  <div class="flex flex-col gap-4 py-4 sm:flex-row sm:flex-wrap sm:items-center">
    <div
      role="group"
      aria-label="Edited when"
      class="flex overflow-x-auto"
      style="border: {rule}; border-radius: {brand.radius}"
    >
      {#each VIEWS as v, i (v)}
        <button
          type="button"
          aria-pressed={view === v}
          onclick={() => {
            view = v;
            page = 1;
          }}
          class="h-11 min-h-[44px] shrink-0 px-4 text-xs font-bold uppercase tracking-[0.14em] sm:h-9"
          style="border-left: {i ? rule : 'none'}; background-color: {view === v
            ? brand.primaryColor
            : '#fff'}; color: {view === v ? '#fff' : brand.primaryColor}"
        >
          {v}
        </button>
      {/each}
    </div>
    <label for="notes-search" class="sr-only">Search note text</label>
    <input
      id="notes-search"
      value={query}
      oninput={(e) => {
        query = e.target.value;
        page = 1;
      }}
      placeholder="Search note text"
      class="h-11 w-full min-h-[44px] bg-white px-3 text-sm sm:h-9 sm:w-72"
      style="border: {rule}; border-radius: {brand.radius}"
    />
    <p class="text-xs font-semibold tabular-nums sm:ml-auto">
      {picked.length ? `${picked.length} selected` : `${filtered.length} notes`}
    </p>
    <button
      type="button"
      disabled={!picked.length}
      onclick={askDelete}
      class="h-11 min-h-[44px] self-start px-4 text-xs font-bold uppercase tracking-[0.14em] disabled:opacity-30 sm:h-9 sm:self-auto"
      style="border: {rule}; border-radius: {brand.radius}">Delete</button
    >
  </div>

  {#if confirming}
    <div
      role="group"
      aria-label="Confirm permanent delete"
      onkeydown={(e) => {
        if (e.key === "Escape") cancelDelete();
      }}
      class="mb-4 flex flex-wrap items-center gap-3 px-3 py-3"
      style="border: {rule}; border-radius: {brand.radius}"
    >
      <p class="text-sm font-semibold">
        Delete {picked.length} note{picked.length === 1 ? "" : "s"}? There is no backup, export or
        import, so this cannot be undone.
      </p>
      <span class="flex flex-wrap gap-2 sm:ml-auto">
        <button
          bind:this={confirmBtn}
          type="button"
          onclick={removePicked}
          class="h-11 min-h-[44px] px-4 text-xs font-bold uppercase tracking-[0.14em] text-white sm:h-9"
          style="background-color: {brand.accentColor}; border-radius: {brand.radius}"
          >Delete permanently</button
        >
        <button
          type="button"
          onclick={cancelDelete}
          class="h-11 min-h-[44px] px-4 text-xs font-bold uppercase tracking-[0.14em] sm:h-9"
          style="border: {rule}; border-radius: {brand.radius}">Keep notes</button
        >
      </span>
    </div>
  {:else if notice}
    <p
      role="status"
      class="mb-4 px-3 py-3 text-sm font-semibold"
      style="border: {rule}; border-radius: {brand.radius}"
    >
      {notice}
    </p>
  {/if}

  <div class="-mx-3 overflow-x-auto px-3 sm:mx-0 sm:px-0">
    <table class="w-full min-w-[640px] text-[13px]" style="border-top: {rule}">
      <thead>
        <tr
          class="text-left text-[11px] uppercase tracking-[0.14em]"
          style="border-bottom: {rule}; color: {brand.neutralColor}"
        >
          <th scope="col" class="w-8 py-2"><span class="sr-only">Select</span></th>
          <th scope="col" class="py-2 font-bold">ID</th>
          <th scope="col" class="py-2 font-bold">Title</th>
          <th scope="col" class="py-2 font-bold">Preview</th>
          <th scope="col" class="py-2 font-bold">Status</th>
          <th scope="col" class="py-2 font-bold">Words</th>
          <th scope="col" class="py-2 font-bold">Created</th>
          <th scope="col" class="py-2 text-right font-bold">Edited</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as n (n.id)}
          <tr
            class="hover:bg-black/[0.03]"
            style="border-bottom: {hair}; background-color: {picked.includes(n.id)
              ? mix(brand.primaryColor, 6)
              : 'transparent'}"
          >
            <td class="py-2"
              ><input
                type="checkbox"
                aria-label="Select {titleOf(n.content)}"
                checked={picked.includes(n.id)}
                onchange={() => toggle(n.id)}
                style="accent-color: {brand.primaryColor}"
              /></td
            >
            <td class="py-2 tabular-nums" style="color: {brand.neutralColor}">{n.id}</td>
            <td class="py-2 font-semibold"
              ><button type="button" class="text-left hover:underline" onclick={() => openNote(n)}
                >{titleOf(n.content)}</button
              ></td
            >
            <td class="py-2" style="color: {brand.neutralColor}">{previewOf(n.content)}</td>
            <td
              class="py-2 text-[11px] font-bold uppercase tracking-wider"
              style="color: {n.content.trim() ? 'inherit' : brand.accentColor}"
              >{n.content.trim() ? "Saved" : "Empty"}</td
            >
            <td class="py-2 tabular-nums">{wordsOf(n.content)}</td>
            <td class="py-2 tabular-nums">{day(n.created_at)}</td>
            <td class="py-2 text-right font-semibold tabular-nums">{stamp(n.updated_at)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if rows.length === 0}
    <p class="py-10 text-center text-sm font-semibold" style="border-bottom: {hair}">
      {#if notes.length === 0}
        No notes on this device yet. Press New note and start typing, it saves itself.
      {:else if query.trim()}
        Nothing matches "{query.trim()}". Clear the search to see all {notes.length} notes.
      {:else}
        Nothing was edited in that stretch. Switch back to All.
      {/if}
    </p>
  {/if}
  <div class="flex items-center justify-between pt-3 text-xs font-semibold tabular-nums">
    <span>Page {safePage} of {pageCount}</span>
    <span class="flex gap-2">
      <button
        type="button"
        disabled={safePage <= 1}
        onclick={() => (page = safePage - 1)}
        class="h-11 min-h-[44px] px-3 font-bold uppercase disabled:opacity-30 sm:h-8"
        style="border: {rule}; border-radius: {brand.radius}"
        aria-label="Previous page of notes">Prev</button
      >
      <button
        type="button"
        disabled={safePage >= pageCount}
        onclick={() => (page = safePage + 1)}
        class="h-11 min-h-[44px] px-3 font-bold uppercase disabled:opacity-30 sm:h-8"
        style="border: {rule}; border-radius: {brand.radius}"
        aria-label="Next page of notes">Next</button
      >
    </span>
  </div>
  <p class="pt-3 text-xs" style="color: {brand.neutralColor}">
    These notes live in this browser on this device only. There is no backup, export or import, so
    clearing browser data removes them.
  </p>
</div>
