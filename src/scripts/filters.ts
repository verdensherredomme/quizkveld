import { filterParams, searchKey, type Filters } from "../lib/filters.js";
import { DEFAULT_PLACE, quizCount } from "../lib/site.js";

const schedule = document.querySelector<HTMLElement>("[data-schedule]");
const form = schedule?.querySelector<HTMLFormElement>("[data-filters]");

if (schedule && form) {
  const place = form.querySelector<HTMLSelectElement>("[name=sted]");
  const weekday = form.querySelector<HTMLSelectElement>("[name=ukedag]");
  const category = form.querySelector<HTMLSelectElement>("[name=kategori]")!;
  const search = form.querySelector<HTMLInputElement>("[name=sok]")!;
  const defaultPlace = place?.dataset.filterDefault ?? "";
  const fixedPlace = form.dataset.place;
  const reset = schedule.querySelector<HTMLButtonElement>("[data-filter-reset]")!;
  const range = schedule.querySelector<HTMLElement>("[data-range]")!;
  const locationLabel = schedule.querySelector<HTMLElement>("[data-location]");
  const placeLink = schedule.querySelector<HTMLAnchorElement>("[data-place-link]");
  const count = schedule.querySelector<HTMLElement>("[data-total-count]")!;
  const dateNote = schedule.querySelector<HTMLElement>("[data-date-note]")!;
  const empty = schedule.querySelector<HTMLElement>("[data-empty]")!;
  const searchAll = empty.querySelector<HTMLAnchorElement>("[data-search-all]")!;
  const findPub = empty.querySelector<HTMLAnchorElement>("[data-find-pub]");
  const periodLinks = document.querySelectorAll<HTMLAnchorElement>("a[data-period], .site-title");
  const groups = schedule.querySelectorAll<HTMLElement>("[data-group]");
  const sections = schedule.querySelectorAll<HTMLElement>("[data-day], [data-irregular], [data-other]");
  const cards = Array.from(schedule.querySelectorAll<HTMLElement>("[data-quiz]"), (card) => ({
    card,
    categories: card.dataset.categories?.split(" ") ?? [],
    text: searchKey(Array.from(card.querySelectorAll("[data-search-text]"), (el) => el.textContent).join(" ")),
  }));

  function apply(updateUrl = true) {
    const filters: Filters = {
      sted: place?.value ?? "",
      ukedag: weekday?.value ?? "",
      kategori: category.value,
      sok: search.value.trim(),
    };
    const query = searchKey(filters.sok);
    for (const { card, categories, text } of cards) {
      card.hidden =
        (!!filters.sted && card.dataset.sted !== filters.sted) ||
        (!!filters.ukedag && card.dataset.weekday !== filters.ukedag) ||
        (!!filters.kategori && !categories.includes(filters.kategori)) ||
        !text.includes(query);
    }

    for (const group of groups) {
      group.hidden = !group.querySelector("[data-quiz]:not([hidden])");
      const heading = group.querySelector<HTMLElement>("[data-place-heading]");
      if (heading) heading.hidden = !!filters.sted;
    }

    // Only dated rows answer "what's on tonight?". The other lists have their own counts.
    let dated = 0;
    for (const section of sections) {
      const visible = section.querySelectorAll("[data-quiz]:not([hidden])").length;
      section.hidden = visible === 0;
      const subtotal = section.querySelector<HTMLElement>("[data-day-count]");
      if (subtotal) subtotal.textContent = quizCount(visible);
      if (section.hasAttribute("data-day")) dated += visible;
    }
    count.textContent = quizCount(dated);
    dateNote.hidden = dated === 0;
    empty.hidden = dated > 0;
    if (place && locationLabel && placeLink) {
      range.hidden = !!filters.sted;
      locationLabel.hidden = !filters.sted;
      placeLink.textContent = filters.sted;
      if (filters.sted) {
        placeLink.href = place.selectedOptions[0]!.dataset.url!;
        placeLink.search = filterParams({ ...filters, sted: "" }, "").toString();
      }
    }

    // A weekday narrows the week view, never a different, explicitly chosen day.
    const calendar = { ...filters, sted: fixedPlace ?? filters.sted };
    const week = filterParams(calendar, DEFAULT_PLACE).toString();
    const day = filterParams({ ...calendar, ukedag: "" }, DEFAULT_PLACE).toString();
    for (const link of periodLinks) {
      link.search = link.dataset.period === "denne-uka" ? week : day;
    }
    searchAll.hidden = !!defaultPlace && !filters.sted;
    searchAll.search = filterParams({ ...filters, sted: "" }, DEFAULT_PLACE).toString();
    if (findPub) findPub.search = filters.sok ? new URLSearchParams({ sok: filters.sok }).toString() : "";
    reset.hidden = !filters.ukedag && !filters.kategori && !filters.sok;
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.search = filterParams(filters, defaultPlace, url.search).toString();
      history.replaceState(history.state, "", url);
    }
  }

  const params = new URLSearchParams(window.location.search);
  for (const select of form.querySelectorAll("select")) {
    const requested = params.get(select.name);
    const option = Array.from(select.options).find((option) => option.value === requested);
    if (option) {
      // Keep a shared weekday or genre even if this place has no matches.
      option.hidden = false;
      select.value = option.value;
    }
  }
  search.value = params.get(search.name) ?? "";
  form.addEventListener("input", () => apply());
  form.addEventListener("submit", (event) => event.preventDefault());
  reset.addEventListener("click", () => {
    if (weekday) weekday.value = "";
    category.value = "";
    search.value = "";
    apply();
    (weekday ?? category).focus();
  });
  apply(false);
  form.hidden = false;
}
