import { useRef, useState } from "react";
import { Award, Printer, Check, Feather, BookOpen, Trash2 } from "lucide-react";
import { type Item, type Translate } from "./data";
export const initial = {
  seen: [] as number[],
  likes: [] as number[],
  notes: [] as string[],
  name: "",
  quiz: false,
};
export type Book = typeof initial;
const quiz = (items: Item[]) =>
  [
    [
      "Où M-PESA a-t-il été lancé ?|Where did M-PESA launch?",
      ["Ghana", "Kenya", "Canada"],
      1,
      16,
    ],
    [
      "Quel instrument voit dans l’infrarouge ?|Which instrument sees infrared light?",
      ["Webb", "AlphaFold", "M-PESA"],
      0,
      4,
    ],
    [
      "Quelle pièce est une fiction ?|Which piece is fictional?",
      [items[8].title, items[14].title, items[9].title],
      2,
      9,
    ],
  ] as const;
export default function Passport({
  items,
  book,
  save,
  t,
}: {
  items: Item[];
  book: Book;
  save: (b: Book) => void;
  t: Translate;
}) {
  const questions = quiz(items);
  const [answers, set] = useState<number[]>([]),
    [note, write] = useState("");
  const reset = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [missing, setMissing] = useState(false);
  const count = book.seen.length;
  const badges = [
    ["Explorateur|Explorer", count >= 1],
    ["Voyageur|Voyager", count >= 5],
    ["Expert|Expert", book.quiz],
    ["Conservateur|Curator", count === items.length],
  ] as const;
  return (
    <>
      <p>
        {count} / {items.length} {t("pièces visitées|pieces visited")}
      </p>
      <progress value={count} max={items.length} />
      <div className="row">
        {badges.map(([name, earned]) => (
          <span className={earned ? "gold" : ""} key={name}>
            <Award /> {t(name)} {earned ? "✓" : "○"}
          </span>
        ))}
      </div>
      <h2>{t("Ma collection|My collection")}</h2>
      {!book.likes.length && (
        <p>
          {t(
            "Ajoute des favoris avec le cœur sur chaque fiche.|Use the heart on each exhibit to save it here.",
          )}
        </p>
      )}
      <div className="row">
        {book.likes.map((i) => (
          <a className="btn" key={i} href={"#e" + i}>
            {t(items[i].title)}
          </a>
        ))}
      </div>
      <h2>Quiz</h2>
      {questions.map(([q, options, right, id], i) => (
        <fieldset key={q}>
          <legend>{t(q)}</legend>
          <div className="row">
            {options.map((v, j) => (
              <button
                key={v}
                aria-pressed={answers[i] === j}
                onClick={() => {
                  const next = [...answers];
                  next[i] = j;
                  set(next);
                  if (questions.every((q, k) => next[k] === q[2]))
                    save({ ...book, quiz: true });
                }}
              >
                {t(v)}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {answers[i] != null &&
              (answers[i] === right ? (
                <>
                  <Check /> {t("Exact|Correct")}
                </>
              ) : (
                <a href={"#e" + id}>
                  {t(
                    "Réessaie ou consulte la fiche|Try again or read the exhibit",
                  )}{" "}
                  →
                </a>
              ))}
          </div>
        </fieldset>
      ))}
      <h2>{t("Certificat de visite|Visitor certificate")}</h2>
      {count < 5 ? (
        <p>
          {t(
            "Visite cinq pièces différentes pour obtenir ton certificat.|Visit five different pieces to unlock your certificate.",
          )}
        </p>
      ) : (
        <>
          <label>
            {t("Prénom ou pseudo|Name or nickname")}{" "}
            <input
              maxLength={48}
              value={book.name}
              onChange={(e) => save({ ...book, name: e.target.value })}
            />
          </label>
          <div id="certificate">
            <Award size={48} />
            <h2>HUMANITY 2046</h2>
            <h3>{book.name || t("Visiteur|Visitor")}</h3>
            <p>
              {t("Certificat de visite|Visitor certificate")} · {count} /{" "}
              {items.length}
            </p>
          </div>
          <button onClick={() => window.print()}>
            <Printer /> {t("Imprimer / PDF|Print / PDF")}
          </button>
        </>
      )}
      <h2>{t("Livre d’or local|Local guestbook")}</h2>
      <p>
        {t(
          "Ces messages et ton passeport restent dans ce navigateur. Toute personne qui l’utilise peut les lire.|Notes and passport stay in this browser. Anyone using it can read them.",
        )}
      </p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!note.trim()) {
            setMissing(true);
            field.current?.focus();
            return;
          }
          save({ ...book, notes: [note.trim(), ...book.notes] });
          write("");
        }}
      >
        <label>
          {t("Quel avenir veux-tu construire ?|What future will you build?")}
          <textarea
            maxLength={600}
            ref={field}
            aria-invalid={missing}
            aria-describedby={missing ? "note-error" : undefined}
            required
            value={note}
            onChange={(e) => {
              write(e.target.value);
              if (e.target.value.trim()) setMissing(false);
            }}
          />
        </label>
        {missing && (
          <div id="note-error" role="alert">
            <span aria-hidden="true"><Feather /></span>
            <div>
              <strong>{t("Écris quelques mots avant de signer.|Write a few words before signing.")}</strong>
              <div>{t("Tu peux commencer par « En 2046, j’aimerais… »|Try starting with “In 2046, I hope…”")}</div>
            </div>
          </div>
        )}
        <button>{t("Signer|Sign")}</button>
      </form>
      {book.notes.map((n, i) => (
        <p key={i}>
          {n}{" "}
          <button
            onClick={() =>
              save({ ...book, notes: book.notes.filter((_, k) => k !== i) })
            }
          >
            {t("Effacer|Delete")}
          </button>
        </p>
      ))}
      <button className="mt-8" aria-haspopup="dialog" onClick={() => reset.current?.showModal()}>
        {t("Réinitialiser|Reset")}
      </button>
      <dialog ref={reset} className="reset-dialog" aria-labelledby="reset-title"
        aria-describedby="reset-description reset-warning">
        <div className="reset-emblem" aria-hidden="true"><BookOpen /></div>
        <h2 id="reset-title">{t("Réinitialiser ton passeport ?|Reset your passport?")}</h2>
        <p id="reset-description">{t(
          "Ta progression, tes favoris, tes badges, ton certificat et tous les messages du livre d’or seront effacés de ce navigateur.|Your progress, favourites, badges, certificate and all guestbook messages will be deleted from this browser."
        )}</p>
        <strong id="reset-warning">{t("Cette action est irréversible.|This cannot be undone.")}</strong>
        <div className="reset-actions">
          <button type="button" autoFocus onClick={() => reset.current?.close()}>
            {t("Annuler|Cancel")}
          </button>
          <button type="button" onClick={() => {
            reset.current?.close();
            setMissing(false);
            save(initial);
            set([]);
            write("");
          }}>
            <Trash2 aria-hidden="true" /> {t("Tout effacer|Delete all")}
          </button>
        </div>
      </dialog>
    </>
  );
}
