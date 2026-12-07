<script>
  /* eslint-disable @typescript-eslint/no-unused-vars -- generated imports, matched generously */
  import { Button, Empty, Icon, Label, Textarea } from "@/lib/ui";
  import { brand } from "@/lib/brand";
  import { useNavigate } from "@/lib/navigate";

  const navigate = useNavigate();

  const ink = brand.primaryColor;
  const mute = brand.neutralColor;
  const accent = brand.accentColor;
  const paper = brand.backgroundColor;
  const rule = "rgba(17,17,17,0.14)";
  const LIMIT = 4000;

  const SEED = [
    {
      id: 1,
      content:
        "Flat viewing questions\nThursday 11:30, Rua da Boavista 212.\n\n- When was the boiler last serviced?\n- Condo fee is 48 EUR a month. What does it actually cover?\n- Which windows face the street, and how loud is it after 22:00?\n- Is the basement storage included or rented separately?\n- Earliest move-in date they can hold without a deposit.\n\nTake the tape measure. Kitchen alcove has to fit a 60 cm fridge.",
      created_at: "2026-12-02T18:20:00",
      updated_at: "2026-12-07T09:42:00"
    },
    {
      id: 2,
      content:
        "Dad's birthday, 19 Jan\nWalking boots, size 44, he said Meindl.\nOr the cycling tour book he kept picking up in Porto.\nBudget around 120 EUR. Ask Marta what she is getting.",
      created_at: "2026-11-29T20:05:00",
      updated_at: "2026-12-06T21:08:00"
    },
    {
      id: 3,
      content:
        "Read next\nThe Wager, David Grann\nSmall Things Like These\nThe Hearing Trumpet (library copy, due 14 Jan)\nStill halfway through the Le Carre.",
      created_at: "2026-11-21T08:14:00",
      updated_at: "2026-12-05T07:55:00"
    },
    {
      id: 4,
      content:
        "Passport renewal\nBooked the counter slot for 16 Dec, 14:40.\nBring: old passport, residence card, 86 EUR card payment.\nPhotos taken at the shop on Rua Nova, they keep the file for 6 months.",
      created_at: "2026-11-18T12:30:00",
      updated_at: "2026-12-03T16:12:00"
    },
    {
      id: 5,
      content: "",
      created_at: "2026-12-02T22:47:00",
      updated_at: "2026-12-02T22:47:00"
    },
    {
      id: 6,
      content:
        "Sourdough timings\nFeed starter 08:00, it peaks around 13:00 in this kitchen.\nMix 09:00. Four folds, 30 min apart.\nFridge overnight, bake 230 C lid on for 20 min, 210 C lid off for 22 min.",
      created_at: "2026-10-30T09:02:00",
      updated_at: "2026-11-30T19:26:00"
    },
    {
      id: 7,
      content:
        "Bike service\nRear brake pads worn, back wheel needs truing.\nShop on Avenida quoted 55 EUR, three working days.\nChain was replaced in July, so skip that.",
      created_at: "2026-11-24T17:40:00",
      updated_at: "2026-11-28T10:03:00"
    }
  ];

  let notes = $state(SEED);
  let activeId = $state(1);
  let draft = $state(SEED[0].content);
  let phase = $state("loading");
  let saveState = $state("saved");
  let savedAt = $state("09:42");
  let confirmOpen = $state(false);
  let confirmShown = $state(false);
  let notice = $state(null);
  let focusWanted = $state(false);
  let timer;

  const active = $derived(notes.find((n) => n.id === activeId) || null);
  const title = $derived(titleOf(draft));
  const words = $derived(draft.trim() ? draft.trim().split(/\s+/).length : 0);
  const chars = $derived(draft.length);
  const meta = $derived(
    active
      ? [
          { label: "Created", value: fmt(active.created_at), cls: "" },
          { label: "Last edited", value: fmt(active.updated_at), cls: "border-l-2" },
          { label: "Words", value: String(words), cls: "border-t-2 sm:border-t-0 sm:border-l-2" },
          { label: "Characters", value: String(chars), cls: "border-l-2 border-t-2 sm:border-t-0" }
        ]
      : []
  );

  function titleOf(c) {
    const line = (c || "").split("\n").find((l) => l.trim());
    return line ? line.trim().slice(0, 64) : "Untitled note";
  }
  function fmt(iso) {
    const d = new Date(iso);
    const day = String(d.getDate()).padStart(2, "0");
    const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
    return day + " " + mon + " " + d.getFullYear() + ", " + clock(d);
  }
  function clock(d) {
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  $effect(() => {
    const t = setTimeout(() => (phase = "ready"), 450);
    return () => clearTimeout(t);
  });
  $effect(() => () => clearTimeout(timer));
  $effect(() => {
    if (confirmOpen && !confirmShown) requestAnimationFrame(() => (confirmShown = true));
  });
  $effect(() => {
    if (focusWanted && phase === "ready") {
      const el = document.getElementById("note-text");
      if (el) el.focus();
      focusWanted = false;
    }
  });

  function scheduleSave() {
    saveState = "saving";
    clearTimeout(timer);
    timer = setTimeout(commit, 700);
  }
  function commit() {
    clearTimeout(timer);
    if (!active) return;
    if (draft.length > LIMIT) {
      saveState = "error";
      return;
    }
    const now = new Date();
    const updated = { ...active, content: draft, updated_at: now.toISOString() };
    notes = [updated, ...notes.filter((n) => n.id !== activeId)];
    savedAt = clock(now);
    saveState = "saved";
  }
  function openNote(n) {
    if (saveState === "saving") commit();
    activeId = n.id;
    draft = n.content;
    savedAt = clock(new Date(n.updated_at));
    saveState = "saved";
    notice = null;
    closeConfirm();
  }
  function newNote() {
    if (saveState === "saving") commit();
    const now = new Date().toISOString();
    const n = { id: Date.now(), content: "", created_at: now, updated_at: now };
    notes = [n, ...notes];
    activeId = n.id;
    draft = "";
    savedAt = clock(new Date());
    saveState = "saved";
    notice = { tone: "plain", text: "New note open. Its first line becomes the title." };
    focusWanted = true;
    closeConfirm();
  }
  function closeConfirm() {
    confirmOpen = false;
    confirmShown = false;
  }
  function removeNote() {
    const gone = titleOf(active.content);
    const rest = notes.filter((n) => n.id !== activeId);
    notes = rest;
    closeConfirm();
    notice = { tone: "accent", text: 'Deleted "' + gone + '". There is no backup, so it cannot be brought back.' };
    if (rest.length) {
      activeId = rest[0].id;
      draft = rest[0].content;
      savedAt = clock(new Date(rest[0].updated_at));
      saveState = "saved";
    } else {
      activeId = null;
      draft = "";
    }
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === "Escape" && confirmOpen) closeConfirm();
  }}
/>

<div class="min-h-full" style="background:{paper}; color:{ink}; font-family:{brand.fontBody}">
  <header class="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6" style="border-bottom:2px solid {ink}">
    <Button
      onclick={() => navigate("notes")}
      class="inline-flex min-h-[44px] items-center gap-2 px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style="background:transparent; color:{ink}; border:2px solid {ink}; border-radius:{brand.radius}; outline-color:{accent}"
    >
      <Icon name="ArrowLeft" class="h-4 w-4" aria-hidden="true" />
      All notes
    </Button>
    <Button
      onclick={newNote}
      class="inline-flex min-h-[44px] items-center gap-2 px-4 text-sm font-semibold tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      style="background:{ink}; color:{paper}; border:2px solid {ink}; border-radius:{brand.radius}; outline-color:{accent}"
    >
      <Icon name="Plus" class="h-4 w-4" aria-hidden="true" />
      New note
    </Button>
  </header>

  <div class="lg:grid lg:grid-cols-[264px_1fr]">
    <aside class="hidden lg:block" style="border-right:2px solid {ink}">
      <h2 class="px-4 pt-5 text-[11px] font-semibold uppercase tracking-[0.16em]" style="color:{mute}">
        On this device ({notes.length})
      </h2>
      <ul class="mt-4">
        {#each notes.slice(0, 8) as n (n.id)}
          <li>
            <button
              onclick={() => openNote(n)}
              aria-current={n.id === activeId ? "true" : undefined}
              class="flex min-h-[44px] w-full flex-col gap-1 px-4 py-3 text-left transition-colors duration-150 hover:bg-black/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
              style="border-top:1px solid {rule}; outline-color:{accent}; background:{n.id === activeId ? ink : 'transparent'}; color:{n.id === activeId ? paper : ink}"
            >
              <span class="flex items-baseline justify-between gap-2">
                <span class="truncate text-sm font-medium">{titleOf(n.content)}</span>
                {#if n.id === activeId}
                  <span class="shrink-0 text-[10px] uppercase tracking-[0.14em]">Open</span>
                {/if}
              </span>
              <span class="text-xs" style="font-variant-numeric: tabular-nums; color:{n.id === activeId ? 'rgba(255,255,255,0.78)' : mute}">
                {fmt(n.updated_at)}
              </span>
            </button>
          </li>
        {/each}
      </ul>
    </aside>

    <main class="px-4 py-6 sm:px-6 lg:px-8">
      {#if phase === "loading"}
        <div class="max-w-3xl" aria-busy="true">
          <p class="text-sm" style="color:{mute}">Opening the note from this browser.</p>
          <div class="mt-4 h-9 w-2/3 animate-pulse motion-reduce:animate-none" style="background:rgba(17,17,17,0.10)"></div>
          <div class="mt-6 h-16 animate-pulse motion-reduce:animate-none" style="background:rgba(17,17,17,0.06); border:2px solid {rule}"></div>
          <div class="mt-4 h-[46vh] animate-pulse motion-reduce:animate-none" style="background:rgba(17,17,17,0.06); border:2px solid {rule}"></div>
        </div>
      {:else if !active}
        <h1 class="text-3xl font-bold tracking-tight" style="font-family:{brand.fontHeading}">Note</h1>
        <div class="mt-8 max-w-xl" style="border:2px solid {ink}">
          <Empty
            title="Nothing open, and nothing stored"
            description="Your notes live in this browser on this device only. Start one and it saves itself as you type."
          >
            {#snippet action()}
              <Button
                onclick={newNote}
                class="inline-flex min-h-[44px] items-center gap-2 px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style="background:{ink}; color:{paper}; border:2px solid {ink}; border-radius:{brand.radius}; outline-color:{accent}"
              >
                <Icon name="Plus" class="h-4 w-4" aria-hidden="true" />
                Write a note
              </Button>
            {/snippet}
          </Empty>
        </div>
      {:else}
        <div class="max-w-3xl">
          {#if notice}
            <div
              role="status"
              class="mb-5 flex items-start justify-between gap-3 px-3 py-2 text-sm"
              style="border:2px solid {notice.tone === 'accent' ? accent : ink}; color:{notice.tone === 'accent' ? accent : ink}"
            >
              <span>{notice.text}</span>
              <button
                onclick={() => (notice = null)}
                aria-label="Dismiss this message"
                class="-m-1 flex h-11 w-11 shrink-0 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style="outline-color:{accent}"
              >
                <Icon name="X" class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          {/if}

          <p class="text-[11px] font-semibold uppercase tracking-[0.16em]" style="color:{mute}">Title from first line</p>
          <h1 class="mt-1 text-3xl font-bold leading-tight tracking-tight sm:text-[38px]" style="font-family:{brand.fontHeading}">
            {title}
          </h1>

          <dl class="mt-5 grid grid-cols-2 sm:grid-cols-4" style="border:2px solid {ink}">
            {#each meta as cell}
              <div class={"px-3 py-2 " + cell.cls} style="border-color:{ink}">
                <dt class="text-[10px] font-semibold uppercase tracking-[0.14em]" style="color:{mute}">{cell.label}</dt>
                <dd class="mt-1 text-sm font-medium" style="font-variant-numeric: tabular-nums">{cell.value}</dd>
              </div>
            {/each}
          </dl>

          {#if saveState === "error"}
            <div role="alert" class="mt-5 flex flex-wrap items-start gap-3 px-3 py-3 text-sm" style="border:2px solid {accent}; color:{accent}">
              <Icon name="AlertCircle" class="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p class="flex-1" style="font-variant-numeric: tabular-nums">
                Not saved. This browser keeps a note up to {LIMIT} characters and this one is {chars}. Your text is still on screen.
                Shorten it by {chars - LIMIT} characters, then it saves again.
              </p>
              <Button
                onclick={commit}
                class="min-h-[44px] px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style="background:{accent}; color:{paper}; border:2px solid {accent}; border-radius:{brand.radius}; outline-color:{ink}"
              >
                Try saving again
              </Button>
            </div>
          {/if}

          <section class="mt-5" style="border:2px solid {ink}">
            <div class="flex items-center justify-between gap-3 px-3 py-2" style="border-bottom:2px solid {ink}">
              <Label for="note-text" class="text-[11px] font-semibold uppercase tracking-[0.16em]" style="color:{mute}">
                Note text, plain text only
              </Label>
              <p class="flex items-center gap-2 text-xs font-medium" style="font-variant-numeric: tabular-nums" role="status" aria-live="polite">
                {#if saveState === "saving"}
                  <span class="h-2 w-2 animate-pulse motion-reduce:animate-none" style="background:{ink}" aria-hidden="true"></span>
                  Saving
                {:else if saveState === "error"}
                  <Icon name="AlertCircle" class="h-4 w-4" aria-hidden="true" />
                  <span style="color:{accent}">Not saved</span>
                {:else}
                  <Icon name="Check" class="h-4 w-4" aria-hidden="true" />
                  Saved {savedAt}
                {/if}
              </p>
            </div>
            <Textarea
              id="note-text"
              bind:value={draft}
              oninput={scheduleSave}
              placeholder="Start typing. The first line becomes the title of this note."
              class="block min-h-[46vh] w-full resize-y bg-transparent p-4 text-[15px] leading-7 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
              style="border:0; border-radius:0; color:{ink}; outline-color:{accent}; font-family:{brand.fontBody}"
            ></Textarea>
          </section>

          {#if confirmOpen}
            <div
              role="alertdialog"
              aria-label="Confirm deleting this note"
              class="mt-4 flex flex-wrap items-center justify-between gap-3 px-3 py-3 transition-all duration-150 motion-reduce:transition-none {confirmShown ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'}"
              style="border:2px solid {accent}"
            >
              <p class="text-sm" style="color:{accent}">
                Delete "{title}" from this browser? There is no backup, so it is gone for good.
              </p>
              <span class="flex gap-2">
                <Button
                  onclick={closeConfirm}
                  class="min-h-[44px] px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style="background:transparent; color:{ink}; border:2px solid {ink}; border-radius:{brand.radius}; outline-color:{accent}"
                >
                  Keep the note
                </Button>
                <Button
                  onclick={removeNote}
                  class="min-h-[44px] px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style="background:{accent}; color:{paper}; border:2px solid {accent}; border-radius:{brand.radius}; outline-color:{ink}"
                >
                  Delete permanently
                </Button>
              </span>
            </div>
          {:else}
            <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p class="max-w-md text-xs leading-5" style="color:{mute}">
                Kept in this browser on this device. Nothing is sent to a server, and there is no account to sign in to.
              </p>
              <Button
                onclick={() => (confirmOpen = true)}
                class="inline-flex min-h-[44px] items-center gap-2 px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style="background:transparent; color:{ink}; border:2px solid {rule}; border-radius:{brand.radius}; outline-color:{accent}"
              >
                <Icon name="Trash" class="h-4 w-4" aria-hidden="true" />
                Delete note
              </Button>
            </div>
          {/if}
        </div>
      {/if}
    </main>
  </div>
</div>
