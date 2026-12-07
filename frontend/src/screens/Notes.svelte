<script>
  /* eslint-disable @typescript-eslint/no-unused-vars -- generated imports, matched generously */
  import { Empty, Select, Switch } from "@/lib/ui";
  import { brand } from "@/lib/brand";
  import { useNavigate } from "@/lib/navigate";

  const navigate = useNavigate();

  const SCREEN = "Notes";
  const mix = (colour, percent) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const NOW = "2026-12-07T23:59:00";

  const NOTES = [
    { id: "N-0141", content: "Groceries for Sunday\noat milk, chickpeas, two lemons, rye bread, the small jar of harissa", created_at: "2026-12-06T18:02:00", updated_at: "2026-12-07T09:14:00" },
    { id: "N-0140", content: "Call the dentist about the crown\nThursday morning if there is a slot. Mention the cold sensitivity on the left side.", created_at: "2026-12-05T11:20:00", updated_at: "2026-12-07T08:41:00" },
    { id: "N-0139", content: "", created_at: "2026-12-07T08:12:00", updated_at: "2026-12-07T08:12:00" },
    { id: "N-0138", content: "Bike service\nrear brake pads worn, chain stretched. Velo on Keizerstraat opens at eight.", created_at: "2026-12-04T07:55:00", updated_at: "2026-12-06T19:27:00" },
    { id: "N-0137", content: "Ideas for Mum's birthday\nceramics class in Leiden, the blue scarf from the Tuesday market, a weekend in Ghent", created_at: "2026-11-29T20:10:00", updated_at: "2026-12-05T21:03:00" },
    { id: "N-0136", content: "Reading: The Overstory\np. 212, the chestnut chapter. Copy out the passage about root systems talking.", created_at: "2026-11-28T22:34:00", updated_at: "2026-12-04T22:18:00" },
    { id: "N-0135", content: "Train to Utrecht\n17:42 direct, or 18:09 with a change at Amersfoort. Machine takes card only.", created_at: "2026-12-02T16:40:00", updated_at: "2026-12-03T17:09:00" },
    { id: "N-0134", content: "Running log\nTue 6.2 km easy, Thu 8 km along the dike, Sun long run if the wind drops", created_at: "2026-11-24T06:30:00", updated_at: "2026-12-01T07:12:00" },
    { id: "N-0133", content: "Plants while I am away\nmonstera every ten days, basil needs the kitchen window, leave the cactus alone", created_at: "2026-11-20T12:05:00", updated_at: "2026-11-27T13:44:00" },
    { id: "N-0132", content: "Films to watch\nClose, Aftersun, Drive My Car, La Chimera, Petite Maman", created_at: "2026-11-15T21:55:00", updated_at: "2026-11-22T20:36:00" },
    { id: "N-0131", content: "Letter to the landlord\nask about the radiator in the back room before signing the new term", created_at: "2026-11-10T09:18:00", updated_at: "2026-11-18T10:02:00" },
    { id: "N-0130", content: "Flat wifi\nrouter sits behind the bookshelf, the password is on the sticker underneath", created_at: "2026-10-30T19:45:00", updated_at: "2026-11-09T19:50:00" },
  ];
  const VIEWS = ["All", "Today", "Last 7 days", "Older"];
  const PAGE_SIZE = 8;

  let notes = $state(NOTES);
  let view = $state("All");
  let query = $state("");
  let picked = $state([]);
  let page = $state(1);
  let confirming = $state(false);
  let notice = $state("");
  let confirmBtn = $state(null);

  const rule = `2px solid ${brand.primaryColor}`;
  const hair = `1px solid ${mix(brand.primaryColor, 16)}`;

  const lines = (content) => content.split("\n").map((l) => l.trim()).filter(Boolean);
  const titleOf = (content) => (lines(content)[0] ? lines(content)[0].slice(0, 46) : "Untitled note");
  const previewOf = (content) => (lines(content).slice(1).join(" ").slice(0, 64) || (lines(content)[0] ? "First line only" : "No text yet"));
  const wordsOf = (content) => (content.trim() ? content.trim().split(/\s+/).length : 0);
  const day = (iso) => `${iso.slice(8, 10)} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
  const stamp = (iso) => `${day(iso)} ${iso.slice(11, 16)}`;
  const daysAgo = (iso) => Math.floor((Date.parse(NOW) - Date.parse(iso)) / 86400000);

  function inView(n) {
    if (view === "All") return true;
    const d = daysAgo(n.updated_at);
    if (view === "Today") return d === 0;
    if (view === "Last 7 days") return d <= 6;
    return d > 6;
  }
  const matches = (n) => n.content.toLowerCase().includes(query.trim().toLowerCase());

  const filtered = $derived(notes.filter((n) => inView(n) && matches(n)).sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)));
  const pageCount = $derived(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const safePage = $derived(Math.min(page, pageCount));
  const rows = $derived(filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE));

  const toggle = (id) => (picked = picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id]);

  function askDelete() {
    notice = "";
    confirming = true;
  }
  function cancelDelete() {
    confirming = false;
  }
  function removePicked() {
    const count = picked.length;
    notes = notes.filter((n) => !picked.includes(n.id));
    notice = `${count} note${count === 1 ? "" : "s"} deleted for good.`;
    picked = [];
    confirming = false;
    page = 1;
  }

  $effect(() => {
    if (confirming && confirmBtn) confirmBtn.focus();
  });
</script>

<div class="bg-white" style="color: {brand.primaryColor}; font-family: {brand.fontBody};">
  <div class="flex items-end justify-between pb-4" style="border-bottom: {rule}">
    <div>
      <p class="text-[11px] font-bold uppercase tracking-[0.18em]" style="color: {brand.neutralColor}">Stored on this device</p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight" style="font-family: {brand.fontHeading}">{SCREEN}</h1>
    </div>
    <button type="button" class="h-9 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white" style="background-color: {brand.primaryColor}; border-radius: {brand.radius}" onclick={() => navigate('note')}>+ New note</button>
  </div>

  <div class="flex flex-wrap items-center gap-4 py-4">
    <div role="group" aria-label="Edited when" class="flex" style="border: {rule}; border-radius: {brand.radius}">
      {#each VIEWS as v, i}
        <button type="button" aria-pressed={view === v} onclick={() => { view = v; page = 1; }} class="h-9 px-4 text-xs font-bold uppercase tracking-[0.14em]" style="border-left: {i ? rule : 'none'}; background-color: {view === v ? brand.primaryColor : '#fff'}; color: {view === v ? '#fff' : brand.primaryColor}">
          {v}
        </button>
      {/each}
    </div>
    <label for="notes-search" class="sr-only">Search note text</label>
    <input id="notes-search" value={query} oninput={(e) => { query = e.target.value; page = 1; }} placeholder="Search note text" class="h-9 w-72 bg-white px-3 text-sm" style="border: {rule}; border-radius: {brand.radius}" />
    <p class="ml-auto text-xs font-semibold tabular-nums">{picked.length ? `${picked.length} selected` : `${filtered.length} notes`}</p>
    <button type="button" disabled={!picked.length} onclick={askDelete} class="h-9 px-4 text-xs font-bold uppercase tracking-[0.14em] disabled:opacity-30" style="border: {rule}; border-radius: {brand.radius}">Delete</button>
  </div>

  {#if confirming}
    <div role="group" aria-label="Confirm permanent delete" onkeydown={(e) => { if (e.key === 'Escape') cancelDelete(); }} class="mb-4 flex flex-wrap items-center gap-3 px-3 py-3" style="border: {rule}; border-radius: {brand.radius}">
      <p class="text-sm font-semibold">
        Delete {picked.length} note{picked.length === 1 ? "" : "s"}? There is no backup, export or import, so this cannot be undone.
      </p>
      <span class="ml-auto flex gap-2">
        <button bind:this={confirmBtn} type="button" onclick={removePicked} class="h-9 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white" style="background-color: {brand.accentColor}; border-radius: {brand.radius}">Delete permanently</button>
        <button type="button" onclick={cancelDelete} class="h-9 px-4 text-xs font-bold uppercase tracking-[0.14em]" style="border: {rule}; border-radius: {brand.radius}">Keep notes</button>
      </span>
    </div>
  {:else if notice}
    <p role="status" class="mb-4 px-3 py-3 text-sm font-semibold" style="border: {rule}; border-radius: {brand.radius}">{notice}</p>
  {/if}

  <table class="w-full text-[13px]" style="border-top: {rule}">
    <thead>
      <tr class="text-left text-[11px] uppercase tracking-[0.14em]" style="border-bottom: {rule}; color: {brand.neutralColor}">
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
        <tr class="hover:bg-black/[0.03]" style="border-bottom: {hair}; background-color: {picked.includes(n.id) ? mix(brand.primaryColor, 6) : 'transparent'}">
          <td class="py-2"><input type="checkbox" aria-label="Select {titleOf(n.content)}" checked={picked.includes(n.id)} onchange={() => toggle(n.id)} style="accent-color: {brand.primaryColor}" /></td>
          <td class="py-2 tabular-nums" style="color: {brand.neutralColor}">{n.id}</td>
          <td class="py-2 font-semibold"><button type="button" class="text-left hover:underline" onclick={() => navigate('note')}>{titleOf(n.content)}</button></td>
          <td class="py-2" style="color: {brand.neutralColor}">{previewOf(n.content)}</td>
          <td class="py-2 text-[11px] font-bold uppercase tracking-wider" style="color: {n.content.trim() ? 'inherit' : brand.accentColor}">{n.content.trim() ? "Saved" : "Empty"}</td>
          <td class="py-2 tabular-nums">{wordsOf(n.content)}</td>
          <td class="py-2 tabular-nums">{day(n.created_at)}</td>
          <td class="py-2 text-right font-semibold tabular-nums">{stamp(n.updated_at)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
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
      <button type="button" disabled={safePage <= 1} onclick={() => (page = safePage - 1)} class="h-8 px-3 font-bold uppercase disabled:opacity-30" style="border: {rule}; border-radius: {brand.radius}" aria-label="Previous page of notes">Prev</button>
      <button type="button" disabled={safePage >= pageCount} onclick={() => (page = safePage + 1)} class="h-8 px-3 font-bold uppercase disabled:opacity-30" style="border: {rule}; border-radius: {brand.radius}" aria-label="Next page of notes">Next</button>
    </span>
  </div>
  <p class="pt-3 text-xs" style="color: {brand.neutralColor}">These notes live in this browser on this device only. There is no backup, export or import, so clearing browser data removes them.</p>
</div>
