"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { parseCommand, SUGGESTIONS, type CommandResult } from "@/lib/commands";
import { RUN_COMMAND_EVENT } from "@/lib/site";
import { Button, Icon } from "./ui";

type View =
  | { kind: "result"; result: CommandResult | null }
  | { kind: "thinking" }
  | { kind: "done"; title: string; text: string; tick?: boolean };

type Recognition = {
  lang: string;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onstart: (() => void) | null;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FIRST = SUGGESTIONS[0];

export default function CommandConsole() {
  const [cmd, setCmd] = useState(FIRST);
  const [view, setView] = useState<View>({ kind: "result", result: parseCommand(FIRST) });
  const [live, setLive] = useState(false);
  const [note, setNote] = useState("Tap the mic to speak");
  const job = useRef(0);
  const rec = useRef<Recognition | null>(null);
  const acting = useRef(false);

  const think = useCallback(async (next: () => void) => {
    const id = ++job.current;
    setView({ kind: "thinking" });
    await wait(calm() ? 50 : 850);
    if (id === job.current) next();
  }, []);

  const go = useCallback(
    (text: string) => {
      setCmd(text);
      think(() => setView({ kind: "result", result: parseCommand(text) }));
    },
    [think],
  );

  useEffect(() => {
    const onRun = (e: Event) => go((e as CustomEvent<string>).detail);
    window.addEventListener(RUN_COMMAND_EVENT, onRun);
    return () => window.removeEventListener(RUN_COMMAND_EVENT, onRun);
  }, [go]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (cmd.trim()) go(cmd);
  };

  async function playExample() {
    if (acting.current) return;
    acting.current = true;
    setLive(true);
    setNote("Playing an example");
    const text = SUGGESTIONS.find((s) => s !== cmd) ?? FIRST;
    for (let k = 1; k <= text.length; k++) {
      setCmd(text.slice(0, k));
      await wait(calm() ? 0 : 42);
    }
    setLive(false);
    setNote("Tap the mic to speak");
    acting.current = false;
    go(text);
  }

  function mic() {
    if (rec.current) return rec.current.stop();
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) return playExample();
    let text = "";
    let failed = "";
    const r = new SR();
    rec.current = r;
    r.lang = "en-US";
    r.interimResults = true;
    r.onstart = () => {
      setLive(true);
      setNote("Listening. Say “Send 2 SOL to Alex”");
    };
    r.onresult = (e) => {
      text = Array.from(e.results, (x) => x[0].transcript).join("");
      setCmd(text);
    };
    r.onerror = (e) => (failed = e.error);
    r.onend = () => {
      rec.current = null;
      setLive(false);
      setNote("Tap the mic to speak");
      if (text) go(text);
      else if (failed && failed !== "aborted" && failed !== "no-speech") playExample();
    };
    try {
      r.start();
    } catch {
      rec.current = null;
      playExample();
    }
  }

  return (
    <div className="console">
      <form className="ask" onSubmit={submit}>
        <label className="sr-only" htmlFor="cmd">
          Command
        </label>
        <input id="cmd" autoComplete="off" maxLength={80} value={cmd} placeholder={FIRST} onChange={(e) => setCmd(e.target.value)} />
        <div className="ask-controls">
          <button type="button" className={`mic${live ? " mic-live" : ""}`} aria-label="Speak a command" onClick={mic}>
            <Icon name="mic" size={20} />
          </button>
          <small role="status">{note}</small>
          <Button type="submit" small>
            Run command
          </Button>
        </div>
      </form>

      <div className="chips">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="chip" aria-pressed={s === cmd} onClick={() => go(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="result" aria-live="polite">
        {view.kind === "thinking" && (
          <div className="thinking">
            <span className="sr-only">Working</span>
            {Array.from({ length: 7 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        )}
        {view.kind === "done" && (
          <div className="done">
            {view.tick && (
              <span className="tick">
                <Icon name="check" size={26} />
              </span>
            )}
            <h3>{view.title}</h3>
            <p>{view.text}</p>
          </div>
        )}
        {view.kind === "result" && !view.result && (
          <div className="done">
            <h3>I didn&apos;t catch that</h3>
            <p>I can send, swap, buy, check your balance or read the market. Try “Send 2 SOL to Alex”.</p>
          </div>
        )}
        {view.kind === "result" && view.result && (
          <>
            <div className="result-top">
              <h3>{view.result.title}</h3>
              <span className="safe-tag">
                <Icon name="shield" size={16} />
                {view.result.tag}
              </span>
            </div>
            <dl>
              {view.result.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {view.result.action && (
              <div className="row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const [title, text] = (view as { result: CommandResult }).result.done!;
                    think(() => setView({ kind: "done", title, text, tick: true }));
                  }}
                >
                  {view.result.action}
                  <Icon name="fingerprint" size={17} />
                </button>
                <Button variant="secondary" small onClick={() => setView({ kind: "done", title: "Canceled", text: "Nothing was sent." })}>
                  Cancel
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
