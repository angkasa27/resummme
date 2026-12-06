type Classes = Readonly<Record<string, string>>;
type Colors = { accent: string; secondary?: string; fontFamilyId: string };

const REST = { x: 1100, y: 620 };

class Stopped extends Error {}

/**
 * Plays the hero scene on the markup `EditorScene` renders, in a loop: rename,
 * add a job and let AI rewrite it, reorder, change colours and template, then
 * put everything back by hand so the last frame is the first. Coordinates are in
 * the frame's own 1440×936 space. Returns a stop function.
 */
export function playEditorScene(
  stage: HTMLElement,
  c: Classes,
  presets: { haze: Colors; peach: Colors },
) {
  const $ = (name: string) => {
    const el = stage.querySelector<HTMLElement>(`[data-scene="${name}"]`);
    if (!el) throw new Error(`editor scene: missing ${name}`);
    return el;
  };
  const frame = $("frame");
  const cursor = $("cursor");
  const paper = $("paper");
  // The hero tilts an ancestor on scroll; measuring through it would skew targets.
  const tilt = stage.closest<HTMLElement>("[data-tilt]");

  let stopped = false;
  let visible = true;
  let scale = 1;

  const resize = new ResizeObserver(([entry]) => {
    scale = entry.contentRect.width / 1440;
    frame.style.setProperty("--s", String(scale));
  });
  resize.observe(stage);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  seen.observe(stage);

  // The clock only runs while the scene is on screen; rAF also stops in a hidden tab.
  const wait = (ms: number) =>
    new Promise<void>((done, fail) => {
      let left = ms;
      let last = performance.now();
      const tick = (now: number) => {
        if (stopped) return fail(new Stopped());
        if (visible) left -= now - last;
        last = now;
        if (left <= 0) done();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

  let at = REST;
  function point(el: Element, dx = 0, dy = 0) {
    const held = tilt?.style.transform;
    if (tilt) tilt.style.transform = "none";
    const r = el.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    if (tilt) tilt.style.transform = held ?? "";
    const k = f.width / 1440;
    return {
      x: (r.left - f.left + r.width / 2) / k + dx,
      y: (r.top - f.top + r.height / 2) / k + dy,
    };
  }
  async function moveTo(p: { x: number; y: number }, ms?: number) {
    const time = ms ?? Math.min(900, Math.max(350, Math.hypot(p.x - at.x, p.y - at.y) * 0.9));
    cursor.style.transition = `transform ${time}ms cubic-bezier(.45,0,.2,1)`;
    cursor.style.transform = `translate(${p.x}px, ${p.y}px)`;
    at = p;
    await wait(time + 80);
  }
  const move = (el: Element, dx?: number, dy?: number) => moveTo(point(el, dx, dy));
  async function click(el: Element, dx?: number, dy?: number) {
    await move(el, dx, dy);
    cursor.classList.add(c.down);
    el.classList.add(c.press);
    await wait(160);
    cursor.classList.remove(c.down);
    el.classList.remove(c.press);
    await wait(140);
  }

  const views = ["v-list", "v-profile", "v-work", "v-design"].map($);
  const show = (name: string) => views.forEach((v) => v.classList.toggle(c.on, v.dataset.scene === name));
  const rail = (name: string) => ["rail-edit", "rail-design"].forEach((r) => $(r).classList.toggle(c.on, r === name));
  const focus = (field?: HTMLElement) => {
    stage.querySelectorAll(`.${c.focus}`).forEach((f) => f.classList.remove(c.focus));
    field?.classList.add(c.focus);
  };
  const valueOf = (field: HTMLElement) => field.querySelector<HTMLElement>(`.${c.val}`)!;

  // One keystroke updates the input and the page in the same frame, like the real preview.
  async function type(field: HTMLElement, text: string, onChange: (v: string) => void, { speed = 70, replace = false } = {}) {
    const val = valueOf(field);
    field.classList.add(c.typing);
    let v = replace ? "" : (val.textContent ?? "");
    for (const ch of text) {
      v += ch;
      val.classList.remove(c.sel);
      val.textContent = v;
      onChange(v);
      await wait(speed * (0.6 + Math.random() * 0.8) + (ch === " " ? 60 : 0));
    }
    field.classList.remove(c.typing);
  }

  // FLIP: slide elements from where they were to where a DOM change put them.
  async function flip(els: HTMLElement[], change: () => void) {
    const before = els.map((e) => e.getBoundingClientRect().top);
    change();
    els.forEach((e, i) => {
      const dy = (before[i] - e.getBoundingClientRect().top) / scale;
      if (dy) e.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
    await wait(520);
  }

  async function morph(change: () => void) {
    await paper.animate([{ opacity: 1 }, { opacity: 0, translate: "0 6px" }], { duration: 180, fill: "forwards" }).finished;
    change();
    await paper.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 280, easing: "ease-out", fill: "forwards" }).finished;
  }

  async function drag(row: HTMLElement, over: HTMLElement) {
    const pitch = (over.getBoundingClientRect().top - row.getBoundingClientRect().top) / scale;
    await move(row.querySelector('[data-scene="grip"]')!);
    cursor.classList.add(c.down);
    row.classList.add(c.lift);
    await wait(200);
    for (const [el, dy] of [[row, pitch], [over, -pitch]] as const) {
      el.style.transition = "translate .55s cubic-bezier(.45,0,.2,1), box-shadow .2s, scale .2s";
      el.style.translate = `0 ${dy}px`;
    }
    await moveTo({ x: at.x, y: at.y + pitch }, 550);
    cursor.classList.remove(c.down);
    for (const el of [row, over]) {
      el.style.transition = "none";
      el.style.translate = "";
    }
    if (pitch < 0) over.before(row);
    else over.after(row);
    requestAnimationFrame(() => row.classList.remove(c.lift));
    const a = $(`p-${row.dataset.section}`);
    const b = $(`p-${over.dataset.section}`);
    await flip([...$("lbody").children] as HTMLElement[], () => (pitch < 0 ? b.before(a) : b.after(a)));
  }

  async function scrollGallery(top: number, ms: number) {
    const gallery = $("gallery");
    const from = gallery.scrollTop;
    const t0 = performance.now();
    await new Promise<void>((done) => {
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / ms);
        const eased = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        gallery.scrollTop = from + (top - from) * eased;
        if (k < 1 && !stopped) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
  }

  function colors(p: Colors) {
    paper.style.setProperty("--resume-accent", p.accent);
    paper.style.setProperty("--resume-secondary", p.secondary ?? p.accent);
    paper.style.setProperty("--paper-font", p.fontFamilyId === "dm-sans" ? "var(--font-dm-sans), sans-serif" : "");
  }

  async function rename(to: string) {
    await click($("row-profile"));
    show("v-profile");
    $("p-head").classList.add(c.pick);
    const name = $("f-name");
    await click(name, 40);
    focus(name);
    await wait(250);
    valueOf(name).classList.add(c.sel);
    await wait(450);
    await type(name, to, (v) => ($("p-name").textContent = v), { replace: true, speed: 85 });
    await wait(700);
    await click($("back-profile"));
    focus();
    show("v-list");
    $("p-head").classList.remove(c.pick);
    await wait(500);
  }

  const original = $("p-name").textContent ?? "";
  const work = $("row-workExperience");
  const skills = $("row-skills");
  const count = $("count-workExperience");
  const fields = ["f-role", "f-company", "f-start", "f-end"].map($);

  async function scene() {
    await wait(1400);

    // 1. Rename: the header follows every keystroke.
    await rename("Raka Pratama");
    $("undo").classList.add(c.on);

    // 2. Add a job, then let AI rewrite its bullet.
    await click(work);
    show("v-work");
    $("p-workExperience").classList.add(c.pick);
    await wait(400);
    await click($("add-exp"));
    $("card-1").classList.add(c.shut);
    $("card-2").classList.add(c.in);
    count.textContent = "2 items";
    await wait(500);
    const [role, company, start, end] = fields;
    await click(role, -40);
    focus(role);
    $("p-job").classList.remove(c.new);
    await type(role, "Frontend Engineer", (v) => ($("pj-role").textContent = v));
    await click(company, -80);
    focus(company);
    await type(company, "Kopi Kita Co.", (v) => {
      $("pj-company").textContent = v;
      $("c2-title").textContent = v;
      $("c2-title").classList.remove(c.muted);
    });
    await click(start, -20);
    focus(start);
    await type(start, "Jan 2020", (v) => ($("pj-date").textContent = v), { speed: 60 });
    await click(end, -20);
    focus(end);
    await type(end, "Feb 2022", (v) => ($("pj-date").textContent = `Jan 2020 - ${v}`), { speed: 60 });
    await click($("f-desc"), -60, -10);
    focus();
    const li = document.createElement("li");
    const pageLi = document.createElement("li");
    $("f-desc").append(li);
    $("pj-desc").append(pageLi);
    for (const ch of "Made the ordering website for our coffee shops.") {
      li.textContent += ch;
      pageLi.textContent = li.textContent;
      await wait(26 + Math.random() * 30);
    }
    await wait(500);
    await click($("ai"));
    li.classList.add(c.thinking);
    pageLi.classList.add(c.thinking);
    await wait(1300);
    li.classList.remove(c.thinking);
    pageLi.classList.remove(c.thinking);
    li.textContent = "";
    for (const word of "Built a mobile-first ordering web app for 40 outlets across Java, lifting online orders by 32% in six months.".split(" ")) {
      li.textContent += (li.textContent ? " " : "") + word;
      pageLi.textContent = li.textContent;
      await wait(55 + Math.random() * 40);
    }
    await wait(1200);
    await click($("back-work"));
    show("v-list");
    $("p-workExperience").classList.remove(c.pick);
    await wait(500);

    // 3. Reorder: drag Skills above Work Experience, the page follows on drop.
    await drag(skills, work);
    await wait(900);

    // 4. Design: preset colours, browse the gallery, try Crest, undo it, back to Haze.
    await click($("rail-design"));
    rail("rail-design");
    show("v-design");
    await wait(600);
    await click($("sw-aurora-peach"));
    colors(presets.peach);
    $("sw-aurora-haze").classList.remove(c.on);
    $("sw-aurora-peach").classList.add(c.on);
    $("thumb-peach").classList.remove(c.hidden);
    await wait(1300);
    const gallery = $("gallery");
    const crest = $("tpl-crest");
    const aurora = $("tpl-aurora");
    await move(gallery, 20, 140);
    await scrollGallery(1900, 1800);
    await wait(500);
    await scrollGallery(crest.offsetTop - gallery.offsetTop - 120, 900);
    await wait(300);
    await click(crest.firstElementChild!);
    await morph(() => {
      paper.classList.add(c.crest);
      aurora.classList.remove(c.on);
      crest.classList.add(c.on);
    });
    await wait(2200);
    await click($("undo"));
    $("redo").classList.add(c.on);
    await morph(() => {
      paper.classList.remove(c.crest);
      crest.classList.remove(c.on);
      aurora.classList.add(c.on);
    });
    await wait(900);
    await scrollGallery(0, 800);
    await click($("sw-aurora-haze"));
    colors(presets.haze);
    $("sw-aurora-peach").classList.remove(c.on);
    $("sw-aurora-haze").classList.add(c.on);
    $("thumb-peach").classList.add(c.hidden);
    $("redo").classList.remove(c.on);
    await wait(1200);

    // 5. Put things back by hand: drag Skills down, delete the job, restore the name.
    await click($("rail-edit"));
    rail("rail-edit");
    show("v-list");
    await wait(500);
    await drag(skills, work);
    await wait(600);
    await click(work);
    show("v-work");
    $("p-workExperience").classList.add(c.pick);
    await wait(400);
    await click($("del-job"));
    $("card-2").classList.remove(c.in);
    $("card-1").classList.remove(c.shut);
    $("p-job").classList.add(c.new);
    count.textContent = "1 item";
    await wait(900);
    await click($("back-work"));
    show("v-list");
    $("p-workExperience").classList.remove(c.pick);
    await wait(400);
    await rename(original);
    $("undo").classList.remove(c.on);
    await moveTo(REST, 900);

    // Clear what the opening frame can't see.
    fields.forEach((f) => (valueOf(f).textContent = ""));
    $("f-desc").replaceChildren();
    $("pj-desc").replaceChildren();
    for (const name of ["pj-role", "pj-company", "pj-date"]) $(name).textContent = "";
    $("c2-title").textContent = "New experience";
    $("c2-title").classList.add(c.muted);
  }

  (async () => {
    try {
      for (;;) await scene();
    } catch (error) {
      if (!(error instanceof Stopped)) throw error;
    }
  })();

  return () => {
    stopped = true;
    resize.disconnect();
    seen.disconnect();
  };
}
