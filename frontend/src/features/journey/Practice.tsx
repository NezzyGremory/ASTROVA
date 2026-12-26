"use client";
import { useMemo, useState, type ReactNode } from "react";
import { continueRound, examRound, matchRound, maskWords, missingRound, passMark, practiceStage, sequenceCorrect, sequenceRound, shuffle, type Ayah, type Stage } from "@/lib/exercises";
import { STAGES } from "@/content/stages";
import { Icon } from "./icons";

const Arabic = ({ children, className = "" }: { children: ReactNode; className?: string }) => <span className={`arabic ${className}`} dir="rtl" lang="ar">{children}</span>;

function Round({ title, hint, solved, onNext, nextLabel, feedback, children }: { title: string; hint: string; solved: boolean; onNext: () => void; nextLabel: string; feedback: string; children: ReactNode }) {
  return (
    <section className="practice-round" aria-labelledby="round-title">
      <h3 id="round-title">{title}</h3>
      <p className="muted-copy">{hint}</p>
      {children}
      <p aria-live="polite" className={`practice-feedback${solved ? " is-good" : ""}`}>{feedback}</p>
      {solved && <button className="primary-button" onClick={onNext} type="button">{nextLabel}</button>}
    </section>
  );
}

type RoundProps = { stage: Stage; onNext: () => void; nextLabel: string };

function Choices({ options, onPick, picked, solved, from }: { options: Array<{ text: string; correct: boolean }>; onPick: (index: number) => void; picked: number[]; solved: boolean; from?: string }) {
  return (
    <ul className="choice-list" aria-label={from}>
      {options.map((option, i) => {
        const wrong = picked.includes(i) && !option.correct;
        return (
          <li key={i}>
            <button aria-pressed={picked.includes(i)} className={`choice${solved && option.correct ? " is-right" : ""}${wrong ? " is-wrong" : ""}`} disabled={solved || wrong} onClick={() => onPick(i)} type="button">
              <Arabic>{option.text}</Arabic>
              {solved && option.correct && <Icon name="check" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function ContinueRound({ stage, onNext, nextLabel }: RoundProps) {
  const round = useMemo(() => continueRound(stage, STAGES), [stage]);
  const [picked, setPicked] = useState<number[]>([]);
  const solved = picked.some((i) => round.options[i].correct);
  const feedback = solved ? "Benar! Itu kelanjutannya." : picked.length ? "Belum tepat. Dengarkan lagi bacaannya, lalu coba pilihan lain." : "";
  return (
    <Round feedback={feedback} hint="Baca ayat di bawah. Pilih ayat yang datang setelahnya." nextLabel={nextLabel} onNext={onNext} solved={solved} title="Lanjutkan ayatnya">
      <div className="prompt-ayah"><small>Ayat {round.prompt.n}</small><Arabic className="arabic-lg">{round.prompt.ar}</Arabic></div>
      <Choices from="Pilihan kelanjutan ayat" onPick={(i) => setPicked([...picked, i])} options={round.options} picked={picked} solved={solved} />
    </Round>
  );
}

function SequenceRound({ stage, onNext, nextLabel }: RoundProps) {
  const [pool, setPool] = useState<Ayah[]>(() => sequenceRound(stage));
  const [picked, setPicked] = useState<Ayah[]>([]);
  const [checked, setChecked] = useState<"idle" | "ok" | "no">("idle");
  const solved = checked === "ok";
  const feedback = solved ? "Urutannya benar!" : checked === "no" ? "Urutannya belum tepat. Ketuk ayat untuk mengembalikannya, lalu susun lagi." : "";
  const take = (a: Ayah) => { setPool(pool.filter((x) => x !== a)); setPicked([...picked, a]); setChecked("idle"); };
  const back = (a: Ayah) => { setPicked(picked.filter((x) => x !== a)); setPool([...pool, a]); setChecked("idle"); };
  return (
    <Round feedback={feedback} hint="Ketuk ayat sesuai urutan dari yang pertama." nextLabel={nextLabel} onNext={onNext} solved={solved} title="Susun urutan ayat">
      <p className="list-label">Urutanmu</p>
      <ol className="sequence-list" aria-label="Urutan yang kamu susun">
        {picked.length === 0 && <li className="sequence-empty">Belum ada ayat dipilih</li>}
        {picked.map((a, i) => <li key={a.n}><button disabled={solved} onClick={() => back(a)} type="button"><b>{i + 1}</b><Arabic>{a.ar}</Arabic></button></li>)}
      </ol>
      <p className="list-label">Pilih dari sini</p>
      <ul className="sequence-list" aria-label="Ayat yang tersedia">
        {pool.map((a) => <li key={a.n}><button onClick={() => take(a)} type="button"><Arabic>{a.ar}</Arabic></button></li>)}
      </ul>
      {!solved && <button className="secondary-button" disabled={pool.length > 0} onClick={() => setChecked(sequenceCorrect(stage, picked) ? "ok" : "no")} type="button">Periksa urutan</button>}
    </Round>
  );
}

function MissingRound({ stage, onNext, nextLabel }: RoundProps) {
  const round = useMemo(() => missingRound(stage, STAGES), [stage]);
  const [picked, setPicked] = useState<number[]>([]);
  const solved = picked.some((i) => round.options[i].correct);
  const feedback = solved ? "Benar! Ayat itu melengkapi surahnya." : picked.length ? "Belum tepat. Coba pilihan lain." : "";
  return (
    <Round feedback={feedback} hint={`Ayat ${stage.ayahs[round.hidden].n} hilang. Pilih ayat yang cocok.`} nextLabel={nextLabel} onNext={onNext} solved={solved} title="Ayat yang hilang">
      <ol className="missing-list">
        {stage.ayahs.map((a, i) => (
          <li className={i === round.hidden && !solved ? "is-gap" : ""} key={a.n}>
            <b>{a.n}</b>
            {i === round.hidden && !solved ? <span className="gap-box">Ayat ini hilang</span> : <Arabic>{a.ar}</Arabic>}
          </li>
        ))}
      </ol>
      <Choices from="Pilihan ayat yang hilang" onPick={(i) => setPicked([...picked, i])} options={round.options} picked={picked} solved={solved} />
    </Round>
  );
}

function ProgressiveRound({ stage, onNext }: RoundProps) {
  const [level, setLevel] = useState(0);
  const [shown, setShown] = useState<string[]>([]);
  const change = (value: number) => { setLevel(value); setShown([]); };
  const done = level === 3;
  return (
    <Round feedback={done ? "Coba ucapkan ayatnya dari ingatanmu. Ketuk kata tertutup bila perlu bantuan." : ""} hint="Kata-kata ditutup bertahap. Bacalah dari ingatan; ketuk kata tertutup untuk mengintip." nextLabel="Aku sudah ingat" onNext={onNext} solved={done} title="Hafalan bertahap">
      <p className="level-label">Tingkat {level} dari 3</p>
      <ol className="missing-list">
        {stage.ayahs.map((a) => (
          <li key={a.n}>
            <b>{a.n}</b>
            <Arabic>
              {maskWords(a.ar, level).map((w, i, all) => {
                const key = `${a.n}-${i}`;
                const closed = w.hidden && !shown.includes(key);
                return (
                  <span key={key}>
                    {closed ? <button aria-label="Kata tertutup, ketuk untuk melihat" className="word-hidden" onClick={() => setShown([...shown, key])} type="button"><span style={{ width: `${Math.max(1.2, w.word.length * 0.38)}em` }} /></button> : w.word}
                    {i < all.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </Arabic>
          </li>
        ))}
      </ol>
      <div className="button-row">
        <button className="secondary-button" disabled={level === 0} onClick={() => change(level - 1)} type="button">Buka kata</button>
        {level < 3 && <button className="primary-button" onClick={() => change(level + 1)} type="button">Tutup lebih banyak</button>}
      </div>
    </Round>
  );
}

function MatchRound({ stage, onNext, nextLabel }: RoundProps) {
  const pairs = useMemo(() => matchRound(stage), [stage]);
  const right = useMemo(() => shuffle(pairs), [pairs]);
  const [left, setLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [miss, setMiss] = useState(false);
  const solved = matched.length === pairs.length;
  const pickRight = (n: number) => {
    if (left === null) return;
    if (left === n) { setMatched([...matched, n]); setMiss(false); } else setMiss(true);
    setLeft(null);
  };
  return (
    <Round feedback={solved ? "Semua pasangan cocok!" : miss ? "Belum cocok. Coba lagi." : ""} hint="Pilih ayat, lalu pilih artinya." nextLabel={nextLabel} onNext={onNext} solved={solved} title="Cocokkan ayat dan artinya">
      <div className="match-grid">
        <ul aria-label="Ayat">
          {pairs.map((a) => <li key={a.n}><button aria-pressed={left === a.n} className={matched.includes(a.n) ? "is-matched" : left === a.n ? "is-picked" : ""} disabled={matched.includes(a.n)} onClick={() => { setLeft(a.n); setMiss(false); }} type="button"><Arabic>{a.ar}</Arabic></button></li>)}
        </ul>
        <ul aria-label="Arti">
          {right.map((a) => <li key={a.n}><button className={matched.includes(a.n) ? "is-matched" : ""} disabled={matched.includes(a.n) || left === null} onClick={() => pickRight(a.n)} type="button">{a.id}</button></li>)}
        </ul>
      </div>
    </Round>
  );
}

function Exam({ stage, onDone, busy, error, onReread }: { stage: Stage; onDone: () => void; busy: boolean; error: string; onReread: () => void }) {
  const [run, setRun] = useState(0);
  const questions = useMemo(() => examRound(stage, STAGES), [stage, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const need = passMark(questions.length);
  const retry = () => { setRun(run + 1); setAt(0); setPicked(null); setScore(0); };
  if (at >= questions.length) {
    const passed = score >= need;
    return (
      <section className="practice-round exam-result" aria-labelledby="round-title">
        <h3 id="round-title">{passed ? "Lulus ujian singkat!" : "Belum lulus, ayo coba lagi"}</h3>
        <p className="exam-score"><strong>{score}</strong> dari {questions.length} benar · butuh {need}</p>
        {passed
          ? <button className="primary-button" disabled={busy} onClick={onDone} type="button">{busy ? "Menyimpan…" : "Selesaikan tahap"}</button>
          : <div className="button-row"><button className="primary-button" onClick={retry} type="button">Ulangi ujian</button><button className="secondary-button" onClick={onReread} type="button">Kembali membaca</button></div>}
        {error && <p className="error-message" role="alert">{error}</p>}
      </section>
    );
  }
  const q = questions[at];
  const answered = picked !== null;
  const choose = (i: number) => { setPicked(i); if (q.options[i].correct) setScore(score + 1); };
  return (
    <section className="practice-round" aria-labelledby="round-title">
      <h3 id="round-title">Ujian singkat: lengkapi surah</h3>
      <p className="muted-copy">Soal {at + 1} dari {questions.length} · ayat {q.n}. {q.kind === "tail" ? "Pilih lanjutan ayat yang hilang." : "Pilih kata yang hilang."}</p>
      <p className="prompt-ayah exam-ayah">
        <Arabic className="arabic-lg">
          {q.parts.map((p, i) => <span key={i}>{p.gap ? <span className="gap-box">{answered ? q.answer : "…"}</span> : p.text}{" "}</span>)}
        </Arabic>
      </p>
      <Choices from="Pilihan jawaban" onPick={choose} options={q.options} picked={picked === null ? [] : [picked]} solved={answered} />
      <p aria-live="polite" className={`practice-feedback${answered && q.options[picked].correct ? " is-good" : ""}`}>{answered ? (q.options[picked].correct ? "Benar!" : "Belum tepat. Jawaban yang benar ditandai.") : ""}</p>
      {answered && <button className="primary-button" onClick={() => { setAt(at + 1); setPicked(null); }} type="button">{at + 1 === questions.length ? "Lihat hasil" : "Soal berikutnya"}</button>}
    </section>
  );
}

const ROUNDS = [ContinueRound, SequenceRound, MissingRound, ProgressiveRound, MatchRound];

export function Practice({ stage, onDone, busy, error, onReread }: { stage: Stage; onDone: () => void; busy: boolean; error: string; onReread: () => void }) {
  const [index, setIndex] = useState(0);
  const part = useMemo(() => practiceStage(stage), [stage]);
  const exam = index === ROUNDS.length;
  const Current = ROUNDS[index];
  return (
    <div className="practice">
      <ol className="practice-steps" aria-label="Langkah latihan">{[...ROUNDS, Exam].map((_, i) => <li aria-current={i === index ? "step" : undefined} className={i < index ? "is-done" : i === index ? "is-now" : ""} key={i}><span className="visually-hidden">{i < index ? "Selesai: " : i === index ? "Sekarang: " : ""}{i === ROUNDS.length ? "Ujian singkat" : `Latihan ${i + 1}`}</span></li>)}</ol>
      {part !== stage && <p className="muted-copy">Latihan memakai ayat {part.ayahs[0].n}–{part.ayahs[part.ayahs.length - 1].n}; ujian mencakup seluruh surah.</p>}
      {exam
        ? <Exam busy={busy} error={error} onDone={onDone} onReread={onReread} stage={stage} />
        : <Current key={index} nextLabel={index === ROUNDS.length - 1 ? "Ke ujian singkat" : "Lanjut"} onNext={() => setIndex(index + 1)} stage={part} />}
    </div>
  );
}
