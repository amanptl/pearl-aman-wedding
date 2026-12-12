import { html, raw, editAttrs, listAttrs, itemAttrs, imgTag, multiline, showField, isEdit } from "../lib/dom.js";

function person(pe, i) {
  const p = (f) => `people.${i}.${f}`;
  return html`
    <li class="person card" ${itemAttrs("people", i)}>
      <div class="person-photo">${imgTag(pe.photo, { path: p("photo"), sizes: "(min-width: 768px) 16rem, 60vw" })}</div>
      <div class="person-body stack stack--s">
        <h3 class="display display--m" ${editAttrs("text", p("name"), { placeholder: "Add a name" })}>${pe.name || ""}</h3>
        ${showField(pe.role) || showField(pe.side) ? html`<p class="eyebrow person-meta">${showField(pe.role) ? html`<span ${editAttrs("text", p("role"), { placeholder: "Add a role" })}>${pe.role || ""}</span>` : ""}${showField(pe.role) && showField(pe.side) ? html`<span aria-hidden="true"> &middot; </span>` : ""}${showField(pe.side) ? html`<span ${editAttrs("text", p("side"), { placeholder: "Add a side" })}>${pe.side || ""}</span>` : ""}</p>` : ""}
        ${showField(pe.bio) ? html`<p ${editAttrs("multiline", p("bio"), { placeholder: "Add a short bio" })}>${multiline(pe.bio || "")}</p>` : ""}
      </div>
    </li>`;
}

/** Paragraph list at `path` (CONTRACTS §5 paragraph list). */
const paraList = (paras, path) => html`<div class="stack" ${listAttrs(path)}>
  ${(paras || []).map((p, i) => html`<p ${editAttrs("multiline", `${path}.${i}`, { placeholder: "Write a paragraph" })} data-index="${i}">${multiline(p)}</p>`)}
</div>`;

/** A polaroid with a handwritten caption. `tilt` in degrees; `wide` for landscape photos. */
function polaroid(ph, path, { tilt = 0, tape = false, eager = false, extra = "" } = {}) {
  if (!ph?.photo?.src && !isEdit()) return "";
  return html`<figure class="polaroid ${tape ? "has-tape" : ""}" style="--tilt:${tilt}deg" ${raw(extra)}>
    ${imgTag(ph?.photo, { path: `${path}.photo`, eager, sizes: "(min-width: 768px) 26rem, 85vw" })}
    ${showField(ph?.caption) ? html`<figcaption ${editAttrs("text", `${path}.caption`, { placeholder: "Add a caption" })}>${ph?.caption || ""}</figcaption>` : ""}
  </figure>`;
}

function chapter(c, i) {
  const path = `story.chapters.${i}`;
  const photos = c.photos || [];
  const tilts = i % 2 ? [-3, 3] : [2, -2];
  return html`<section class="chapter ${i % 2 ? "is-flipped" : ""} ${photos.length ? "" : "no-photos"}" ${itemAttrs("story.chapters", i)}>
    ${photos.length || isEdit() ? html`<div class="chapter-photos" ${listAttrs(`${path}.photos`)}>
      ${photos.map((ph, j) => polaroid(ph, `${path}.photos.${j}`, { tilt: tilts[j % 2], tape: j === 0, extra: itemAttrs(`${path}.photos`, j) }))}
    </div>` : ""}
    <div class="chapter-text">
      ${showField(c.title) ? html`<h2 class="chapter-title" ${editAttrs("text", `${path}.title`, { placeholder: "Add a heading" })}>${c.title || ""}</h2>` : ""}
      ${paraList(c.paragraphs, `${path}.paragraphs`)}
    </div>
  </section>`;
}

export default {
  id: "story",
  navLabel: "Our Story",
  title: () => "Our Love Story",
  isEmpty: (ctx) => {
    const s = ctx.content.story || {};
    return !(s.paragraphs || []).length && !(s.chapters || []).length && !(ctx.content.people || []).length;
  },
  render(root, ctx) {
    const s = ctx.content.story || {};
    const m = s.message || {};
    const chapters = s.chapters || [];
    const closing = s.closing || {};
    const people = ctx.content.people || [];
    const hasHero = !!s.hero?.photo?.src || isEdit();
    const hasNote = showField(m.text);
    root.innerHTML = html`
      <div class="section section--paper page-head">
        <div class="container story">
          <header class="story-head">
            <h1 class="page-title">Our Love Story</h1>
            ${showField(s.lede) ? html`<p class="story-lede" ${editAttrs("text", "story.lede", { placeholder: "Add a subtitle" })}>${s.lede || ""}</p>` : ""}
          </header>
          <div class="story-hero ${hasHero ? "has-photo" : ""}">
            ${hasHero ? polaroid(s.hero, "story.hero", { tilt: -1.5, tape: true, eager: true }) : ""}
            <div class="story-intro">
              ${hasNote ? html`<div class="first-note">
                ${showField(m.date) ? html`<p class="first-note-date" ${editAttrs("text", "story.message.date", { placeholder: "Add a date" })}>${m.date || ""}</p>` : ""}
                <p class="first-note-bubble" ${editAttrs("text", "story.message.text", { placeholder: "Add the first message" })}>${m.text || ""}</p>
                ${showField(m.note) ? html`<p class="first-note-sig" ${editAttrs("text", "story.message.note", { placeholder: "Add a note" })}>${m.note || ""}</p>` : ""}
              </div>` : ""}
              <div class="story-text">${paraList(s.paragraphs, "story.paragraphs")}</div>
            </div>
          </div>
          ${chapters.length || isEdit() ? html`<div class="chapters" ${listAttrs("story.chapters")}>${chapters.map(chapter)}</div>` : ""}
          ${showField(closing.title) || (closing.paragraphs || []).length ? html`<section class="story-closing">
            ${showField(closing.title) ? html`<h2 class="story-closing-title" ${editAttrs("text", "story.closing.title", { placeholder: "Add a heading" })}>${closing.title || ""}</h2>` : ""}
            ${paraList(closing.paragraphs, "story.closing.paragraphs")}
          </section>` : ""}
        </div>
      </div>
      ${people.length ? html`
        <div class="section section--ivory families">
          <div class="container stack stack--l">
            <h2 class="display display--l center">Meet the families</h2>
            <ul class="people" ${listAttrs("people")}>${people.map((pe, i) => person(pe, i))}</ul>
          </div>
        </div>` : ""}`;
  },
};
