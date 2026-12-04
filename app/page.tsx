"use client";
import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Orbit,
  Heart,
  Clock3,
  Globe2,
  BookOpen,
  Landmark,
  X,
  Sparkles,
  Menu,
  Feather,
  Check,
  ArrowLeft,
} from "lucide-react";
import Globe from "./Globe";
import Passport, { initial, type Book } from "./Passport";
import {
  loadMuseum,
  useResults,
  type MuseumData,
  era,
  type Item,
} from "./data";
const links = ["hall", "time", "atlas", "book"];
const names = [
  "Musée|Museum",
  "Chronologie|Timeline",
  "Atlas",
  "Passeport|Passport",
];
const icons = [Landmark, Clock3, Globe2, BookOpen];
const accents = [
  "#ab90ff",
  "#ffae8d",
  "#f5c76b",
  "#00e5ff",
  "#a2b7ff",
  "#ffba73",
  "#70e2c7",
  "#ff9eab",
  "#edc27b",
];
const continents = [
  "Europe",
  "Amérique du Sud|South America",
  "Afrique|Africa",
  "Amérique du Nord|North America",
  "Océanie|Oceania",
  "Asie|Asia",
];
const art = (e: Item) => "/" + (e.future ? "vision" : "") + e.room + ".webp";
export default function Museum() {
  const [data, set] = useState<MuseumData | null>(null);
  const [error, fail] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    loadMuseum(controller.signal)
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, []);
  if (!data)
    return (
      <main className="p-8">
        <h1>HUMANITY 2046</h1>
        {error ? (
          <div role="alert">
            Catalogue indisponible / Collection unavailable{" "}
            <button onClick={() => location.reload()}>Réessayer / Retry</button>
          </div>
        ) : (
          <p role="status">Chargement du musée… / Loading museum…</p>
        )}
      </main>
    );
  return <Visit data={data} />;
}

function Visit({ data }: { data: MuseumData }) {
  const { items, tours } = data;
  const rooms = items.filter((e) => !e.future);
  const interests = tours.map((t) => t.name);
  const [view, V] = useState("home"),
    [fr, F] = useState(true),
    [light, L] = useState(true),
    [menu, M] = useState(false);
  const [book, B] = useState(initial),
    [loaded, S] = useState(false),
    [storage, W] = useState(true);
  const [year, Y] = useState<number | null>(null),
    [category, C] = useState(-1),
    [period, P] = useState(-1);
  const [interest, I] = useState(0),
    [guided, G] = useState(false);
  const guide = useRef<HTMLDialogElement>(null);
  const t = (s: string) => s.split("|")[fr ? 0 : 1] ?? s;
  const piece = /^e\d+$/.test(view) ? items[+view.slice(1)] : undefined;
  const gallery = /^r\d+$/.test(view) ? rooms[+view.slice(1)] : undefined;
  const path = tours[interest].steps;
  const step = piece && guided ? path.indexOf(piece.id) : -1;
  useEffect(() => {
    L(matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      const data = JSON.parse(localStorage.getItem("humanity1") || "null");
      if (data) {
        const b = data.book;
        const ids = (x: unknown) =>
          Array.isArray(x) && x.every((i) => Number.isInteger(i) && items[i]);
        if (
          b &&
          ids(b.seen) &&
          ids(b.likes) &&
          typeof b.name === "string" &&
          Array.isArray(b.notes) &&
          b.notes.every((x: unknown) => typeof x === "string")
        )
          B(b);
        F(data.fr !== false);
        L(
          !!data.light ||
            matchMedia("(prefers-reduced-motion: reduce)").matches,
        );
      }
    } catch {
      W(false);
    }
    S(true);
    function load() {
      V(location.hash.slice(1) || "home");
      M(false);
      guide.current?.close();
    }
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  useEffect(() => {
    document.documentElement.lang = fr ? "fr" : "en";
    if (loaded)
      try {
        localStorage.setItem("humanity1", JSON.stringify({ book, fr, light }));
      } catch {
        W(false);
      }
  }, [book, fr, light, loaded]);
  useEffect(() => {
    if (piece)
      B((b) =>
        b.seen.includes(piece.id) ? b : { ...b, seen: [...b.seen, piece.id] },
      );
    document.querySelector("main")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [view, piece]);
  const open = (e: Item) => {
    guide.current?.close();
    location.hash = "e" + e.id;
  };
  const [continent, R] = useState(-1);
  const [term, Q] = useState("");
  const explorer = view === "time" || view === "atlas";
  const params = new URLSearchParams();
  if (explorer) {
    params.set("sort", "year");
    if (category >= 0) params.set("room", String(category));
    if (period >= 0) params.set("period", String(period));
    if (term.trim()) params.set("q", term.trim());
    if (view === "atlas" && continent >= 0)
      params.set("continent", String(continent));
  } else if (gallery) params.set("room", String(gallery.room));
  else if (view === "future") params.set("period", "1");
  else if (view === "special") params.set("continent", "2");
  const base = useResults(data, params.toString() || null);
  const dated = useResults(
    data,
    view === "time" && year !== null ? params + "&year=" + year : null,
  );
  const places = base.rows;
  const years = [...new Set(base.rows.map((e) => e.year))];
  const selected = year === null ? base.rows : dated.rows;
  const pending = base.loading || dated.loading;
  function cards(list: Item[], hall = false) {
    return (
      <div className="cards">
        {list.map((e) => (
          <a
            key={e.id}
            style={{ "--accent": accents[e.room] } as React.CSSProperties}
            className={"tile " + (e.future ? "vision" : "")}
            href={hall ? "#r" + e.room : "#e" + e.id}
          >
            <img loading="lazy" src={art(e)} alt="" />
            <div>
              <small>
                {hall
                  ? t("Salle|Room") + " 0" + (e.room + 1)
                  : e.year + " · " + t(era(e))}{" "}
                {!hall && book.seen.includes(e.id) && <Check />}
              </small>
              <h3>
                {t(hall ? e.category : e.title)} <ArrowUpRight />
              </h3>
            </div>
          </a>
        ))}
      </div>
    );
  }
  const filters = (
    <div className="row">
      <input
        type="search"
        aria-label={t("Recherche|Search")}
        placeholder={t("Rechercher…|Search…")}
        maxLength={120}
        value={term}
        onChange={(e) => {
          Q(e.target.value);
          Y(null);
        }}
      />
      <select
        aria-label={t("Salle|Room")}
        value={category}
        onChange={(e) => {
          C(+e.target.value);
          Y(null);
        }}
      >
        <option value={-1}>{t("Toutes les salles|All rooms")}</option>
        {rooms.map((r) => (
          <option key={r.id} value={r.room}>
            {t(r.category)}
          </option>
        ))}
      </select>
      <select
        aria-label={t("Période|Period")}
        value={period}
        onChange={(e) => {
          P(+e.target.value);
          Y(null);
        }}
      >
        <option value={-1}>2006 – 2046</option>
        <option value={0}>{t(era(items[0]))}</option>
        <option value={1}>{t(era(items[1]))}</option>
      </select>
    </div>
  );
  const future = view === "future",
    special = view === "special";
  const heading = gallery
    ? t(gallery.category)
    : future
      ? t("Galerie du futur|Future gallery")
      : special
        ? t("Afrique en mouvement|Africa in motion")
        : t(names[links.indexOf(view)] || names[0]);
  return (
    <MotionConfig reducedMotion={light ? "always" : "user"}>
      <div
        className={light ? "lite" : ""}
        onPointerMove={(e) => {
          if (!light)
            e.currentTarget.style.setProperty(
              "--shift",
              (e.clientX / window.innerWidth) * 18 - 9 + "px",
            );
        }}
      >
        <div className="space" aria-hidden="true" />
        <header>
          <a className="brand" href="#home">
            <Orbit size={34} /> HUMANITY <span>2046</span>
          </a>
          <nav className={menu ? "show" : ""}>
            {links.map((v, i) => {
              const Icon = icons[i];
              return (
                <a
                  key={v}
                  onClick={() => M(false)}
                  aria-current={view === v ? "page" : undefined}
                  href={"#" + v}
                >
                  <Icon /> {t(names[i])}
                </a>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <button
              className="compact"
              aria-label={t("Mode léger|Lightweight mode")}
              title={t("Mode léger|Lightweight mode")}
              aria-pressed={light}
              onClick={() => L(!light)}
            >
              <Feather />
            </button>
            <button
              className="compact"
              aria-label={fr ? "Switch to English" : "Passer en français"}
              onClick={() => F(!fr)}
            >
              {fr ? "EN" : "FR"}
            </button>
            <button
              className="mobile compact"
              aria-expanded={menu}
              aria-label="Menu"
              onClick={() => M(!menu)}
            >
              <Menu />
            </button>
          </div>
        </header>
        {(data.staticMode || base.failed || dated.failed) && (
          <div className="text-center" role="status">
            {t(
              "API indisponible · Catalogue local|API unavailable · Local collection",
            )}
          </div>
        )}
        {pending && (
          <div
            style={{
              position: "fixed",
              top: "5rem",
              right: "4%",
              zIndex: 5,
              background: "#080f24",
            }}
            role="status"
          >
            {t("Chargement…|Loading…")}
          </div>
        )}
        <motion.main
          key={view}
          tabIndex={-1}
          initial={light ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          {view === "home" ? (
            <>
              <div className="hero">
                <div className="intro">
                  <small>
                    ✦ &nbsp;{" "}
                    {t(
                      "Musée des réussites de l’humanité|The Museum of Human Achievement",
                    )}
                  </small>
                  <h1>
                    {t("Bienvenue en|Welcome to")}
                    <strong>2046</strong>
                  </h1>
                  <h2>
                    {t(
                      "L’humanité a fait du chemin.|Humanity has come a long way.",
                    )}
                  </h2>
                  <p>
                    {t(
                      "Découvre les réussites extraordinaires qui ont façonné notre monde.|Discover the extraordinary achievements that shaped our world.",
                    )}
                  </p>
                  <div className="row">
                    <a className="primary btn" href="#hall">
                      {t("Entrer dans le musée|Enter the Museum")}{" "}
                      <ArrowRight />
                    </a>
                    <a className="btn" href="#time">
                      <Clock3 />{" "}
                      {t("Voyager dans le temps|Start the Time Journey")}
                    </a>
                  </div>
                </div>
                <Globe
                  t={t}
                  open={open}
                  light={light}
                  pins={[items[6], items[10], items[16], items[14]]}
                />
              </div>
              <div className="slogan">
                <span>2006 ─── ✦ ─── 2046</span>
                {t(
                  "40 ans de progrès. Une humanité. Des possibilités infinies.|40 Years of Progress. One Humanity. Infinite Possibilities.",
                )}
              </div>
            </>
          ) : piece ? (
            <article
              style={{ "--accent": accents[piece.room] } as React.CSSProperties}
            >
              <a href={"#r" + piece.room}>
                <ArrowLeft /> {t(piece.category)}
              </a>
              <div className="split">
                <figure className={piece.future ? "vision" : ""}>
                  <img
                    src={piece.id === 4 ? "/webb.webp" : art(piece)}
                    alt={
                      piece.id === 4
                        ? t(
                            "Étoiles brillantes au-dessus de crêtes de poussière orangée.|Bright stars above ridges of orange dust.",
                          )
                        : ""
                    }
                  />
                  <figcaption>
                    {piece.id === 4
                      ? "Cosmic Cliffs · NASA, ESA, CSA, STScI"
                      : t("Illustration artistique générée|Generated artwork")}
                  </figcaption>
                </figure>
                <div>
                  <small>
                    {piece.year} · {t(era(piece))}
                  </small>
                  <h1>{t(piece.title)}</h1>
                  <p>{t(piece.text)}</p>
                  <h3>
                    {t(piece.metric)} · {t(piece.city)}
                  </h3>
                  <div className="row">
                    {piece.source && (
                      <a
                        className="btn"
                        href={piece.source}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t(
                          piece.room === 2
                            ? "Images NASA|NASA images"
                            : piece.room === 7
                              ? "Film UNESCO|UNESCO film"
                              : "Source",
                        )}{" "}
                        <ArrowUpRight />
                      </a>
                    )}
                    <button
                      aria-pressed={book.likes.includes(piece.id)}
                      onClick={() =>
                        B({
                          ...book,
                          likes: book.likes.includes(piece.id)
                            ? book.likes.filter((i) => i !== piece.id)
                            : [...book.likes, piece.id],
                        })
                      }
                    >
                      <Heart /> {t("Favori|Favourite")}
                    </button>
                  </div>
                </div>
              </div>
              {step >= 0 && (
                <a
                  className="btn primary"
                  href={
                    step + 1 < path.length ? "#e" + path[step + 1] : "#book"
                  }
                >
                  NOVA · {step + 1}/{path.length} ·{" "}
                  {t(
                    step + 1 < path.length
                      ? "Continuer|Continue"
                      : "Terminer|Finish",
                  )}{" "}
                  →
                </a>
              )}
              <h2>{t("Poursuivre la visite|Continue exploring")}</h2>
              {cards([
                items[piece.id ^ 1],
                items[(piece.id + 2) % items.length],
              ])}
            </article>
          ) : (
            <article>
              <small>
                HUMANITY 2046 /{" "}
                {gallery ? "0" + (gallery.room + 1) : "2006 — 2046"}
              </small>
              <h1>{heading}</h1>
              {view === "book" ? (
                <>
                  {!storage && (
                    <p>{t("Sauvegarde indisponible|Storage unavailable")}</p>
                  )}
                  <Passport items={items} book={book} save={B} t={t} />
                </>
              ) : view === "time" ? (
                <>
                  {filters}
                  <div className="timeline">
                    <output key={year}>{year ?? "2006 — 2046"}</output>
                    <input
                      aria-label={t("Année|Year")}
                      type="range"
                      min="2006"
                      max="2046"
                      value={year ?? 2006}
                      onChange={(e) => Y(+e.target.value)}
                    />
                    <div className="row">
                      <button
                        onClick={() => Y(null)}
                        aria-pressed={year === null}
                      >
                        {t("Tout|All")}
                      </button>
                      {years.map((y) => (
                        <button
                          key={y}
                          onClick={() => Y(y)}
                          aria-pressed={year === y}
                        >
                          {y}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p aria-live="polite">
                    {selected.length} {t("pièces|pieces")}{" "}
                    {!pending &&
                      selected.length === 0 &&
                      t(
                        "· Change les filtres ou l’année.|· Change filters or year.",
                      )}
                  </p>
                  {cards(selected)}
                </>
              ) : view === "atlas" ? (
                <>
                  {filters}
                  <select
                    className="mt-4"
                    aria-label="Continent"
                    value={continent}
                    onChange={(e) => R(+e.target.value)}
                  >
                    <option value={-1}>
                      {t("Tous les continents|All continents")}
                    </option>
                    {continents.map((v, i) => (
                      <option key={v} value={i}>
                        {t(v)}
                      </option>
                    ))}
                  </select>
                  <p>
                    {t(
                      "Les lieux sont des repères pour des histoires parfois mondiales. Fais tourner le globe ou choisis un lieu.|Locations anchor stories that often span the world. Rotate the globe or choose a place.",
                    )}
                  </p>
                  <div className="split">
                    <Globe
                      atlas
                      center={
                        category < 0 && continent < 0
                          ? 19
                          : (places[0]?.lon ?? 19)
                      }
                      light={light}
                      open={open}
                      pins={places}
                      t={t}
                    />
                    <div className="places">
                      {!pending && !places.length && (
                        <button
                          onClick={() => {
                            Q("");
                            R(-1);
                            C(-1);
                            P(-1);
                            Y(null);
                          }}
                        >
                          {t(
                            "Aucun résultat · Effacer les filtres|No results · Clear filters",
                          )}
                        </button>
                      )}
                      {places.map((e) => (
                        <a key={e.id} href={"#e" + e.id}>
                          {t(e.city)} · {e.year} <small>{t(era(e))}</small>
                          <br />
                          {t(e.title)} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                </>
              ) : gallery || future || special ? (
                <>
                  <a href="#hall">← {t("Toutes les salles|All rooms")}</a>
                  <p>
                    {t(
                      special
                        ? "Sélection temporaire · Nuit de l’Info 2026|Temporary selection · Nuit de l’Info 2026"
                        : future
                          ? "Neuf avenirs imaginés depuis 2026.|Nine futures imagined from 2026."
                          : "Une découverte, un avenir possible.|One discovery, one possible future.",
                    )}
                  </p>
                  {cards(base.rows)}
                </>
              ) : (
                <>
                  <div className="row">
                    <a className="btn primary" href="#future">
                      10 · {t("Galerie du futur|Future gallery")} ↗
                    </a>
                    <a className="btn" href="#special">
                      {t(
                        "Temporaire · Afrique en mouvement|Temporary · Africa in motion",
                      )}{" "}
                      ↗
                    </a>
                  </div>
                  <h2>{t("Collection permanente|Permanent collection")}</h2>
                  {cards(rooms, true)}
                </>
              )}
            </article>
          )}
        </motion.main>
        <button className="nova" onClick={() => guide.current?.showModal()}>
          <span /> NOVA <Sparkles />
        </button>
        <dialog ref={guide}>
          <button
            className="float-right compact"
            aria-label={t("Fermer|Close")}
            onClick={() => guide.current?.close()}
          >
            <X />
          </button>
          <small>NOVA</small>
          <h2>{t("Bienvenue, voyageur.|Welcome, traveller.")}</h2>
          <p>
            {t(
              "Je suis un guide à réponses prédéfinies. Choisis un intérêt pour une visite guidée.|I’m a scripted guide. Pick an interest for a guided tour.",
            )}
          </p>
          <div className="row">
            {interests.map((v, i) => (
              <button
                key={v}
                aria-pressed={interest === i}
                onClick={() => {
                  I(i);
                  G(false);
                }}
              >
                {t(v)}
              </button>
            ))}
          </div>
          <p>{path.map((i) => t(items[i].title)).join(" → ")}</p>
          <button
            className="primary"
            onClick={() => {
              G(true);
              open(items[path[0]]);
            }}
          >
            {t("Commencer|Start")} →
          </button>
          {guided && (
            <button onClick={() => G(false)}>
              {t("Quitter le parcours|End tour")}
            </button>
          )}
          <details>
            <summary>
              {t("Que raconte cette pièce ?|What is this piece about?")}
            </summary>
            <p>{t((piece ?? items[path[0]]).text)}</p>
          </details>
          <details>
            <summary>
              {t(
                "Comment reconnaître une fiction ?|How do I recognise fiction?",
              )}
            </summary>
            <p>
              {t(
                "Après 2026, chaque scénario porte la mention « Futur imaginé ». Les faits antérieurs ont une source.|After 2026, every scenario is marked “Imagined future”. Historical pieces link to sources.",
              )}
            </p>
          </details>
        </dialog>
      </div>
    </MotionConfig>
  );
}
