"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { CSSProperties, Ref } from "react";
import {
  CONTACTS,
  DEFAULT_PIN,
  PARTNERS,
  RECOVERY_WORDS,
  SEND_FEE,
  SOL_PRICE,
  START_ACTIVITY,
  SUGGESTIONS,
  interpret,
  money,
  sendTx,
  solFmt,
  swapTx,
} from "./data";
import type { Activity, Contact, Reply, Tx } from "./data";
import {
  AppBar,
  Avatar,
  Btn,
  Chip,
  Composer,
  DetailRows,
  Group,
  Ic,
  IconBtn,
  Keypad,
  Label,
  MiniOrb,
  Orb,
  PinDots,
  Row,
  Sheet,
  StepDots,
  Switch,
} from "./kit";

/* ============================================================
   Types
   ============================================================ */

type Route =
  | { name: "welcome" }
  | { name: "signUp" }
  | { name: "signIn" }
  | { name: "gmail"; mode: AuthMode }
  | { name: "consent"; mode: AuthMode }
  | { name: "backupFound" }
  | { name: "restorePhrase" }
  | { name: "tryit" }
  | { name: "safety" }
  | { name: "username" }
  | { name: "createPin" }
  | { name: "mic" }
  | { name: "home" }
  | { name: "listening" }
  | { name: "chat"; focus?: boolean }
  | { name: "sendPeople" }
  | { name: "amount"; contactId: string; initial?: string }
  | { name: "swap"; amount?: number }
  | { name: "receive" }
  | { name: "wallet" }
  | { name: "asset"; id: "usd" | "sol" }
  | { name: "activity" }
  | { name: "payment"; id: string }
  | { name: "settings" }
  | { name: "profile" }
  | { name: "phrase" }
  | { name: "changePin" }
  | { name: "discover" }
  | { name: "partner"; id: string };

type AuthMode = "signup" | "signin";
type GoogleAccount = { name: string; email: string };

/** The sample Google account offered in the account picker. */
const SAMPLE_GOOGLE: GoogleAccount = { name: "Web3 Master", email: "web3master@gmail.com" };
const DEMO_BACKUP_PASSWORD = "orova123";

type SheetState =
  | { type: "google"; mode: AuthMode }
  | { type: "addMoney" }
  | { type: "review"; tx: Tx }
  | { type: "pin"; tx: Tx; chatId?: string }
  | { type: "done"; tx: Tx }
  | { type: "logout" };

type Msg =
  | { id: string; role: "user"; text: string; spoken?: boolean }
  | { id: string; role: "orova"; text: string }
  | { id: string; role: "thinking" }
  | { id: string; role: "tx"; tx: Tx; status: "review" | "done" | "cancelled" }
  | { id: string; role: "choose"; amount: number; options: Contact[]; picked?: string };

type Wallet = { dollars: number; sol: number; activity: Activity[] };

const START_WALLET: Wallet = { dollars: 180, sol: 0.46, activity: START_ACTIVITY };
const START_PREFS = { speak: true, heyOrova: false, face: true, alerts: true, backup: false };

export type DemoHandle = { restart: () => void; skipToHome: () => void; run: (command: string) => void };

/* ============================================================
   App state
   ============================================================ */

type AppCtx = ReturnType<typeof useAppState>;
const Ctx = createContext<AppCtx | null>(null);
const useApp = () => useContext(Ctx)!;

function useAppState() {
  const [stack, setStack] = useState<Route[]>([{ name: "welcome" }]);
  const [dir, setDir] = useState(1);
  const [wallet, setWallet] = useState<Wallet>(START_WALLET);
  const [pin, setPin] = useState(DEFAULT_PIN);
  const [pinCreated, setPinCreated] = useState(false);
  const [username, setUsername] = useState("web3master");
  const [google, setGoogle] = useState<GoogleAccount | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [prefs, setPrefs] = useState(START_PREFS);
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [toastMsg, setToastMsg] = useState<{ id: number; text: string } | null>(null);
  const [chat, setChat] = useState<Msg[]>([]);
  const [listenCount, setListenCount] = useState(0);

  const walletRef = useRef(wallet);
  walletRef.current = wallet;
  const gen = useRef(0); // bumps on restart so pending timers from an old session do nothing
  const ids = useRef(0);
  const nid = () => `m${++ids.current}`;

  const route = stack[stack.length - 1];
  const go = (r: Route) => {
    setDir(1);
    setStack((s) => [...s, r]);
  };
  const back = () => {
    setDir(-1);
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  };
  const replace = (r: Route) => {
    setDir(1);
    setStack((s) => [...s.slice(0, -1), r]);
  };
  const reset = (...rs: Route[]) => {
    setDir(rs.length > 1 ? 1 : -1);
    setStack(rs);
  };

  const toast = useCallback((text: string) => setToastMsg({ id: Date.now(), text }), []);
  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const total = wallet.dollars + wallet.sol * SOL_PRICE;

  /** Applies an approved transaction to the sample wallet. */
  const commit = (tx: Tx) => {
    const fee = tx.fee ?? 0;
    const id = `t${Date.now()}`;
    setWallet((w) => {
      let entry: Activity;
      if (tx.kind === "topup") {
        entry = { id, title: tx.activity, when: "Just now", dir: "in", value: `+${money(tx.usd)}`, positive: true, detail: [...(tx.rows ?? []), ["Status", "Received"]] };
        return { ...w, dollars: w.dollars + tx.usd, activity: [entry, ...w.activity] };
      }
      if (tx.kind === "swap") {
        const sol = tx.sol ?? 0;
        entry = {
          id,
          title: tx.activity,
          when: "Just now",
          dir: "swap",
          value: sol >= 0 ? solFmt(sol) : `+${money(-tx.usd)}`,
          positive: sol < 0,
          detail: [
            ["You gave", sol >= 0 ? money(tx.usd) : solFmt(-sol)],
            ["You got", sol >= 0 ? solFmt(sol) : money(-tx.usd)],
            ["Fee", money(fee)],
            ["Status", "Complete"],
          ],
        };
        return { ...w, dollars: w.dollars - tx.usd - fee, sol: w.sol + sol, activity: [entry, ...w.activity] };
      }
      entry = { id, title: tx.activity, when: "Just now", dir: "out", value: `−${money(tx.usd)}`, detail: [...(tx.rows ?? []), ["Fee", money(fee)], ["Status", "Sent"]] };
      return { ...w, dollars: w.dollars - tx.usd - fee, activity: [entry, ...w.activity] };
    });
  };

  /** Checks the sample balance, then opens the review sheet. */
  const review = (tx: Tx) => {
    const w = walletRef.current;
    if (tx.kind === "swap" && (tx.sol ?? 0) < 0 && -(tx.sol ?? 0) > w.sol + 1e-9) return toast(`You only have ${solFmt(w.sol)}`);
    if (tx.kind !== "topup" && tx.usd > 0 && tx.usd + (tx.fee ?? 0) > w.dollars + 1e-9) return toast("Not enough dollars. Add money first.");
    setSheet({ type: "review", tx });
  };

  /* ---------- Assistant ---------- */

  const replyMsgs = (r: Reply): Msg[] => {
    if (r.type === "text") return [{ id: nid(), role: "orova", text: r.text }];
    if (r.type === "tx") return [{ id: nid(), role: "orova", text: r.text }, { id: nid(), role: "tx", tx: r.tx, status: "review" }];
    return [{ id: nid(), role: "orova", text: r.text }, { id: nid(), role: "choose", amount: r.amount, options: r.options }];
  };

  const think = (user: Msg, produce: () => Msg[]) => {
    const g = gen.current;
    const tid = nid();
    setChat((c) => [...c.filter((m) => m.role !== "thinking"), user, { id: tid, role: "thinking" }]);
    setTimeout(() => {
      if (g !== gen.current) return;
      const out = produce();
      setChat((c) => [...c.filter((m) => m.id !== tid), ...out]);
    }, 850 + Math.random() * 400);
  };

  const ask = (text: string, spoken = false) => {
    if (!text.trim()) return;
    think({ id: nid(), role: "user", text: text.trim(), spoken }, () =>
      replyMsgs(interpret(text, walletRef.current.dollars, walletRef.current.sol)),
    );
  };

  const pick = (msgId: string, c: Contact, amount: number) => {
    setChat((all) => all.map((m) => (m.id === msgId && m.role === "choose" ? { ...m, picked: c.id } : m)));
    think({ id: nid(), role: "user", text: c.name }, () =>
      replyMsgs({ type: "tx", text: `You want to send ${money(amount)} to ${c.name}. Is that right?`, tx: sendTx(c, amount) }),
    );
  };

  const setTxStatus = (id: string, status: "done" | "cancelled") =>
    setChat((all) => all.map((m) => (m.id === id && m.role === "tx" ? { ...m, status } : m)));

  const say = (text: string, delay = 450) => {
    const g = gen.current;
    setTimeout(() => g === gen.current && setChat((c) => [...c, { id: nid(), role: "orova", text }]), delay);
  };

  const openChat = (command?: string, opts: { spoken?: boolean; focus?: boolean } = {}) => {
    setChat([]);
    go({ name: "chat", focus: opts.focus });
    if (command) ask(command, opts.spoken);
  };

  /** Ends a voice session: returns to the chat it came from, or starts one. */
  const finishListening = (command: string) => {
    const prev = stack[stack.length - 2];
    if (prev?.name === "chat") {
      back();
    } else {
      setChat([]);
      replace({ name: "chat" });
    }
    ask(command, true);
  };

  const onPinOk = (tx: Tx, chatId?: string) => {
    commit(tx);
    if (chatId) {
      setSheet(null);
      setTxStatus(chatId, "done");
      say(tx.kind === "send" ? `Done. ${tx.to} has it.` : `Done. ${tx.done.body}`);
    } else {
      setSheet({ type: "done", tx });
    }
  };

  const restart = () => {
    gen.current++;
    setStack([{ name: "welcome" }]);
    setDir(-1);
    setWallet(START_WALLET);
    setPin(DEFAULT_PIN);
    setPinCreated(false);
    setUsername("web3master");
    setGoogle(null);
    setMicOn(true);
    setHidden(false);
    setPrefs(START_PREFS);
    setSheet(null);
    setChat([]);
    setToastMsg(null);
  };

  return {
    stack, route, dir, go, back, replace, reset,
    wallet, total, commit, review,
    pin, setPin, pinCreated, setPinCreated, username, setUsername, google, setGoogle,
    micOn, setMicOn, hidden, setHidden, prefs, setPrefs,
    sheet, setSheet, toastMsg, toast,
    chat, ask, pick, setTxStatus, say, openChat, finishListening, onPinOk,
    listenCount, setListenCount, restart,
  };
}

/* ============================================================
   Root
   ============================================================ */

export default function OrovaDemo({ handle, height = 844 }: { handle?: Ref<DemoHandle>; height?: number }) {
  const app = useAppState();

  useImperativeHandle(handle, () => ({
    restart: app.restart,
    skipToHome: () => {
      app.setSheet(null);
      app.reset({ name: "home" });
    },
    run: (command: string) => {
      app.setSheet(null);
      app.reset({ name: "home" });
      app.openChat(command, { spoken: true });
    },
  }));

  const { route, dir } = app;
  const key = `${app.stack.length}-${route.name}-${"id" in route ? route.id : ""}${"contactId" in route ? route.contactId : ""}`;

  return (
    <Ctx.Provider value={app}>
      <div className="oa-app" style={{ height } as CSSProperties}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={key}
            className="oa-page"
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d > 0 ? 70 : -70, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d > 0 ? -50 : 50, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <Screen route={route} />
          </motion.div>
        </AnimatePresence>
        <Sheets />
        <AnimatePresence>
          {app.toastMsg && (
            <motion.div
              key={app.toastMsg.id}
              className="oa-toast"
              role="status"
              initial={{ y: -30, opacity: 0, x: "-50%" }}
              animate={{ y: 0, opacity: 1, x: "-50%" }}
              exit={{ y: -30, opacity: 0, x: "-50%" }}
            >
              {app.toastMsg.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case "welcome": return <Welcome />;
    case "signUp": return <AuthStart mode="signup" />;
    case "signIn": return <AuthStart mode="signin" />;
    case "gmail": return <GmailSignIn mode={route.mode} />;
    case "consent": return <GoogleConsent mode={route.mode} />;
    case "backupFound": return <BackupFound />;
    case "restorePhrase": return <RestorePhrase />;
    case "tryit": return <TryIt />;
    case "safety": return <Safety />;
    case "username": return <Username />;
    case "createPin": return <CreatePin />;
    case "mic": return <MicScreen />;
    case "home": return <Home />;
    case "listening": return <Listening />;
    case "chat": return <Chat focus={route.focus} />;
    case "sendPeople": return <SendPeople />;
    case "amount": return <Amount contactId={route.contactId} initial={route.initial} />;
    case "swap": return <Swap initial={route.amount} />;
    case "receive": return <Receive />;
    case "wallet": return <WalletScreen />;
    case "asset": return <Asset id={route.id} />;
    case "activity": return <ActivityScreen />;
    case "payment": return <Payment id={route.id} />;
    case "settings": return <Settings />;
    case "profile": return <Profile />;
    case "phrase": return <Phrase />;
    case "changePin": return <ChangePin />;
    case "discover": return <Discover />;
    case "partner": return <PartnerScreen id={route.id} />;
  }
}

/* ============================================================
   Onboarding
   ============================================================ */

const VOICE_EXAMPLES = ["Send $5 to Ada", "Swap $20 to Solana", "How much do I have?"];

function Welcome() {
  const app = useApp();
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % VOICE_EXAMPLES.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="oa-screen">
      <div className="oa-header">
        <div className="oa-appbar">
          <span className="oa-spacer" />
          <StepDots step={0} />
          <button type="button" className="oa-skip" onClick={() => app.go({ name: "signUp" })}>
            Skip
          </button>
        </div>
      </div>
      <main className="oa-main oa-center oa-gap12">
        <Orb size={230} hero live />
        <div className="oa-voice-line">
          <AnimatePresence mode="wait">
            <motion.p key={i} className="oa-voice" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              “{VOICE_EXAMPLES[i]}”
            </motion.p>
          </AnimatePresence>
        </div>
        <h1 className="oa-display oa-w300">Say it.{"\n"}Orova does it.</h1>
        <p className="oa-muted oa-w290">Send, swap and pay with your voice. No crypto experience needed.</p>
      </main>
      <footer className="oa-footer">
        <Btn onClick={() => app.go({ name: "tryit" })}>Get started</Btn>
        <Btn variant="ghost" onClick={() => app.go({ name: "signIn" })}>
          I already have a wallet
        </Btn>
      </footer>
    </div>
  );
}

function TryIt() {
  const app = useApp();
  const [phase, setPhase] = useState<"idle" | "listening" | "done">("idle");
  const heard = useTypewriter("Send $5 to Ada", phase !== "idle", 500);
  useEffect(() => {
    if (phase !== "listening") return;
    const t = setTimeout(() => setPhase("done"), 2300);
    return () => clearTimeout(t);
  }, [phase]);
  return (
    <div className="oa-screen">
      <div className="oa-header">
        <div className="oa-appbar">
          <IconBtn icon="back" label="Back" onClick={app.back} />
          <StepDots step={1} />
          <button type="button" className="oa-skip" onClick={() => app.go({ name: "signUp" })}>
            Skip
          </button>
        </div>
      </div>
      <main className="oa-main oa-center oa-gap16">
        <h1 className="oa-display">{phase === "done" ? "That’s it!" : phase === "listening" ? "Listening…" : "Try it now"}</h1>
        <p className="oa-muted oa-center-text oa-w290">
          {phase === "done" ? (
            "Orova repeats it back and waits for your PIN before anything moves."
          ) : (
            <>
              Tap the orb and say{"\n"}“Send $5 to Ada”
            </>
          )}
        </p>
        <Orb size={230} hero live={phase === "listening"} onClick={() => phase === "idle" && setPhase("listening")} label="Tap to practise" />
        <p className={phase === "idle" ? "oa-small oa-muted" : "oa-voice"}>{phase === "idle" ? "Practice only. No money moves." : `“${heard}”`}</p>
      </main>
      <footer className="oa-footer">
        {phase === "done" ? (
          <Btn onClick={() => app.go({ name: "safety" })}>Continue</Btn>
        ) : (
          <Btn variant="secondary" onClick={() => app.go({ name: "safety" })}>
            Skip practice
          </Btn>
        )}
      </footer>
    </div>
  );
}

function Safety() {
  const app = useApp();
  const points: [string, string, string][] = [
    ["chat", "It repeats your request", "Catch a wrong name or amount first."],
    ["lock", "You approve with your PIN", "Your voice alone can’t spend money."],
    ["key", "You hold the keys", "Orova can’t move money without you."],
  ];
  return (
    <div className="oa-screen">
      <div className="oa-header">
        <div className="oa-appbar">
          <IconBtn icon="back" label="Back" onClick={app.back} />
          <StepDots step={2} />
          <button type="button" className="oa-skip" onClick={() => app.go({ name: "signUp" })}>
            Skip
          </button>
        </div>
      </div>
      <main className="oa-main oa-pad oa-vcenter oa-gap24">
        <h1 className="oa-display oa-left">Nothing moves{"\n"}without your yes</h1>
        <div className="oa-points">
          {points.map(([icon, t, s], i) => (
            <motion.div key={t} className="oa-point" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.12 }}>
              <Avatar>
                <Ic name={icon} />
              </Avatar>
              <span className="oa-row-text">
                <span className="oa-row-title">{t}</span>
                <span className="oa-row-sub">{s}</span>
              </span>
            </motion.div>
          ))}
        </div>
      </main>
      <footer className="oa-footer">
        <Btn onClick={() => app.go({ name: "signUp" })}>Create my wallet</Btn>
      </footer>
    </div>
  );
}

/* ---------- Google sign up / sign in (simulated: nothing leaves the page) ---------- */

function GoogleButton({ onClick, label = "Continue with Google" }: { onClick: () => void; label?: string }) {
  return (
    <motion.button type="button" className="oa-google-btn" onClick={onClick} whileTap={{ scale: 0.97 }}>
      <Ic name="google" />
      {label}
    </motion.button>
  );
}

function AuthStart({ mode }: { mode: AuthMode }) {
  const app = useApp();
  const signup = mode === "signup";
  return (
    <div className="oa-screen">
      <AppBar onBack={app.back} />
      <main className="oa-main oa-pad oa-center oa-gap16">
        <span className="oa-orb oa-orb-app is-live" style={{ width: 190, height: 190 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo/orb-signup.svg" alt="" draggable={false} />
        </span>
        <span className="oa-sp8" />
        <h1 className="oa-display oa-w340">{signup ? "Create your account" : "Welcome back"}</h1>
        <p className="oa-muted oa-w280">{signup ? "Use your Google account to get started in seconds." : "Sign in with Google to open your wallet."}</p>
      </main>
      <footer className="oa-footer">
        <GoogleButton onClick={() => app.setSheet({ type: "google", mode })} />
        <Btn variant="ghost" onClick={() => app.go({ name: signup ? "username" : "restorePhrase" })}>
          {signup ? "Continue without Google" : "Use my recovery phrase"}
        </Btn>
        <p className="oa-small oa-muted oa-center-text">By continuing, you agree to the Terms and Privacy Policy.</p>
      </footer>
    </div>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "G";

/** A Google-style sign-in page for "Use another account". It only asks for an email. */
function GmailSignIn({ mode }: { mode: AuthMode }) {
  const app = useApp();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const next = () => {
    const v = email.trim().toLowerCase();
    const full = v.includes("@") ? v : `${v}@gmail.com`;
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(full)) return setError("Enter a valid email or phone number");
    const local = full.split("@")[0].replace(/[._\d]+/g, " ").trim() || "Google user";
    app.setGoogle({ name: local.replace(/\b\w/g, (c) => c.toUpperCase()), email: full });
    app.replace({ name: "consent", mode });
  };
  return (
    <div className="oa-screen oa-g">
      <main className="oa-main oa-g-main">
        <div className="oa-g-brand">
          <Ic name="google" size={24} />
          <span>Sign in with Google</span>
        </div>
        <h1 className="oa-g-title">Sign in</h1>
        <p className="oa-g-sub">to continue to Orova</p>
        <label className={`oa-g-field${error ? " is-error" : ""}`}>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && next()}
            placeholder=" "
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
          />
          <span>Email or phone</span>
        </label>
        {error ? <p className="oa-g-error">{error}</p> : <button type="button" className="oa-g-link" onClick={() => setEmail("ada.obi@gmail.com")}>Use a sample: ada.obi@gmail.com</button>}
        <p className="oa-g-note">This is a demo. No real Google sign-in happens, and nothing you type leaves this page.</p>
      </main>
      <footer className="oa-g-footer">
        <button type="button" className="oa-g-text" onClick={app.back}>
          Cancel
        </button>
        <button type="button" className="oa-g-primary" onClick={next}>
          Next
        </button>
      </footer>
    </div>
  );
}

function Spinner() {
  return <span className="oa-spinner" aria-hidden="true" />;
}

/** Google's consent step for sign up; sign in goes straight to "Signing in…". */
function GoogleConsent({ mode }: { mode: AuthMode }) {
  const app = useApp();
  const acc = app.google ?? SAMPLE_GOOGLE;
  const [busy, setBusy] = useState(mode === "signin");
  const proceed = useRef(() => {});
  proceed.current = () => {
    if (mode === "signin") {
      app.replace({ name: "backupFound" });
    } else {
      app.replace({ name: "username" });
      app.toast(`Signed in as ${acc.email}`);
    }
  };
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => proceed.current(), 1300);
    return () => clearTimeout(t);
  }, [busy]);

  return (
    <div className="oa-screen oa-g">
      <main className="oa-main oa-g-main">
        <div className="oa-g-brand">
          <Ic name="google" size={24} />
          <span>Sign in with Google</span>
        </div>
        <div className="oa-g-chip">
          <span className="oa-g-avatar">{initials(acc.name)}</span>
          <span>{acc.email}</span>
        </div>
        {busy ? (
          <div className="oa-g-busy">
            <Spinner />
            <p>Signing you in…</p>
          </div>
        ) : (
          <>
            <h1 className="oa-g-title oa-g-title-sm">Orova wants to access your Google Account</h1>
            <ul className="oa-g-scopes">
              <li>See your name and profile picture</li>
              <li>See your email address</li>
              <li>Save your wallet backup in Google Drive. Orova only sees files it creates.</li>
            </ul>
            <p className="oa-g-note">Make sure you trust Orova. You can remove its access any time in your Google Account. This is a demo, so nothing is shared.</p>
          </>
        )}
      </main>
      {!busy && (
        <footer className="oa-g-footer">
          <button type="button" className="oa-g-text" onClick={app.back}>
            Cancel
          </button>
          <button type="button" className="oa-g-primary" onClick={() => setBusy(true)}>
            Continue
          </button>
        </footer>
      )}
    </div>
  );
}

function BackupFound() {
  const app = useApp();
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const restore = () => {
    if (pw !== DEMO_BACKUP_PASSWORD) return setError("That password doesn’t open this backup.");
    setBusy(true);
    setTimeout(() => {
      app.setPrefs((p) => ({ ...p, backup: true }));
      app.reset({ name: "home" });
      app.toast("Wallet restored. Welcome back!");
    }, 1100);
  };
  return (
    <div className="oa-screen">
      <AppBar onBack={app.back} />
      <main className="oa-main oa-pad oa-vcenter oa-gap10">
        <span className="oa-drive">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo/icons/google-drive.svg" alt="" width={40} height={36.923} />
        </span>
        <span className="oa-sp8" />
        <h1 className="oa-display oa-left oa-nowrap">We found your wallet</h1>
        <p className="oa-muted">
          There’s a backup in your Google Drive{app.google ? ` (${app.google.email})` : ""}. Enter your backup password to open it.
        </p>
        <span className="oa-sp8" />
        <label className="oa-field oa-field-tight">
          <span className="oa-small oa-muted">Backup password</span>
          <input
            type="password"
            className={error ? "is-error" : undefined}
            placeholder="Your backup password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && restore()}
            autoComplete="off"
          />
          <span className={`oa-small ${error ? "oa-error" : "oa-muted"}`}>{error || `Demo password: ${DEMO_BACKUP_PASSWORD}`}</span>
        </label>
      </main>
      <footer className="oa-footer">
        <Btn onClick={restore} disabled={busy}>
          {busy ? "Restoring…" : "Restore wallet"}
        </Btn>
        <Btn variant="ghost" onClick={() => app.go({ name: "restorePhrase" })}>
          Use my recovery phrase
        </Btn>
      </footer>
    </div>
  );
}

function RestorePhrase() {
  const app = useApp();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const words = text.trim().split(/\s+/).filter(Boolean);
  const restore = () => {
    if (words.length !== 12) return setError(`That’s ${words.length} word${words.length === 1 ? "" : "s"}. You need all 12.`);
    app.reset({ name: "home" });
    app.toast("Wallet restored. Welcome back!");
  };
  return (
    <div className="oa-screen">
      <AppBar onBack={app.back} />
      <main className="oa-main oa-pad oa-vcenter oa-gap8">
        <h1 className="oa-display oa-left">Enter your 12 words</h1>
        <p className="oa-muted">Type them in order, with a space between each word.</p>
        <label className="oa-field oa-field-tight">
          <textarea
            className={error ? "is-error" : undefined}
            value={text}
            rows={4}
            placeholder="word1 word2 word3 …"
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <span className={`oa-small ${error ? "oa-error" : "oa-muted"}`}>{error || `${words.length} of 12 words`}</span>
        </label>
        <div>
          <Chip onClick={() => setText(RECOVERY_WORDS.join(" "))}>Use sample words</Chip>
        </div>
      </main>
      <footer className="oa-footer">
        <Btn onClick={restore}>Restore wallet</Btn>
      </footer>
    </div>
  );
}

const TAKEN = ["orova", "admin", "tunde", "ada", "adaobi", "nkechi", "kolastores"];

function Username() {
  const app = useApp();
  const [value, setValue] = useState(() =>
    app.google ? app.google.email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 15) : app.username,
  );
  const [error, setError] = useState("");
  const submit = () => {
    const v = value.trim().replace(/^@/, "").toLowerCase();
    if (v.length < 3) return setError("Use at least 3 characters.");
    if (!/^[a-z0-9_]+$/.test(v)) return setError("Use letters, numbers and _ only.");
    if (TAKEN.includes(v)) return setError("That name is taken. Try another.");
    app.setUsername(v);
    app.go({ name: "createPin" });
  };
  return (
    <div className="oa-screen">
      <AppBar onBack={app.back} />
      <main className="oa-main oa-pad oa-vcenter oa-gap8">
        <h1 className="oa-display oa-left">Pick your name</h1>
        <p className="oa-muted">Friends use it to pay you, so you never have to share a long address.</p>
        <label className="oa-field">
          <span className="oa-small oa-muted">Username</span>
          <input
            className={error ? "is-error" : undefined}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={15}
          />
          <span className="oa-small oa-error">{error || " "}</span>
        </label>
      </main>
      <footer className="oa-footer">
        <Btn onClick={submit}>Continue</Btn>
      </footer>
    </div>
  );
}

/** Four-digit PIN entry used for creating and changing the PIN. */
function PinEntry({
  title,
  sub,
  error,
  onDone,
}: {
  title: string;
  sub: string;
  error?: string;
  onDone: (pin: string) => void;
}) {
  const [digits, setDigits] = useState("");
  useEffect(() => setDigits(""), [title, error]);
  const onKey = (k: string) => {
    if (k === "del") return setDigits((d) => d.slice(0, -1));
    if (digits.length >= 4) return;
    const next = digits + k;
    setDigits(next);
    if (next.length === 4) setTimeout(() => onDone(next), 180);
  };
  return (
    <main className="oa-main oa-center oa-gap12 oa-pinpage">
      <h1 className="oa-display">{title}</h1>
      <p className={`oa-small ${error ? "oa-error" : "oa-muted"}`}>{error || sub}</p>
      <div className="oa-pinwrap">
        <PinDots count={digits.length} error={!!error && digits.length === 0} />
      </div>
      <Keypad onKey={onKey} />
    </main>
  );
}

function CreatePin() {
  const app = useApp();
  const [first, setFirst] = useState<string | null>(null);
  const [error, setError] = useState("");
  return (
    <div className="oa-screen">
      <AppBar onBack={first ? () => (setFirst(null), setError("")) : app.back} />
      <PinEntry
        title={first ? "Confirm your PIN" : "Create a PIN"}
        sub={first ? "Enter it once more." : "You’ll use it to approve every payment."}
        error={error}
        onDone={(p) => {
          if (!first) {
            setFirst(p);
            setError("");
          } else if (p === first) {
            app.setPin(p);
            app.setPinCreated(true);
            app.go({ name: "mic" });
          } else {
            setFirst(null);
            setError("Those didn’t match. Create it again.");
          }
        }}
      />
    </div>
  );
}

function MicScreen() {
  const app = useApp();
  const finish = (on: boolean) => {
    app.setMicOn(on);
    app.reset({ name: "home" });
    app.toast(on ? `You’re all set, @${app.username}` : "Mic is off. You can type instead.");
  };
  return (
    <div className="oa-screen">
      <AppBar onBack={app.back} />
      <main className="oa-main oa-center oa-gap16">
        <Orb size={200} hero live />
        <h1 className="oa-display oa-mt12">Let Orova hear you</h1>
        <p className="oa-muted oa-center-text oa-w300">The microphone turns on only when you tap the orb. You can always type instead.</p>
      </main>
      <footer className="oa-footer">
        <Btn onClick={() => finish(true)}>Allow microphone</Btn>
        <Btn variant="ghost" onClick={() => finish(false)}>
          Not now
        </Btn>
      </footer>
    </div>
  );
}

/* ============================================================
   Home
   ============================================================ */

function ProfilePill() {
  const app = useApp();
  return (
    <button type="button" className="oa-profile" onClick={() => app.go({ name: "profile" })}>
      <span className="oa-photo">{app.username.slice(0, 2).toUpperCase()}</span>
      <span>@{app.username}</span>
    </button>
  );
}

function QuickActions({ cashOut }: { cashOut?: boolean }) {
  const app = useApp();
  const items: [string, string, () => void][] = [
    ["send", "Send", () => app.go({ name: "sendPeople" })],
    ["receive", "Receive", () => app.go({ name: "receive" })],
    ["swap", "Swap", () => app.go({ name: "swap" })],
    cashOut
      ? ["bank", "Cash out", () => app.go({ name: "partner", id: "paj" })]
      : ["add", "Add", () => app.setSheet({ type: "addMoney" })],
  ];
  return (
    <div className="oa-quick">
      {items.map(([icon, label, fn]) => (
        <motion.button key={label} type="button" className="oa-quick-item" onClick={fn} whileTap={{ scale: 0.92 }}>
          <span className="oa-tile">
            <Ic name={icon} />
          </span>
          <span className="oa-small oa-muted">{label}</span>
        </motion.button>
      ))}
    </div>
  );
}

function Home() {
  const app = useApp();
  const talk = () => {
    if (!app.micOn) {
      app.toast("Your mic is off. Type it instead.");
      return app.openChat(undefined, { focus: true });
    }
    app.go({ name: "listening" });
  };
  return (
    <div className="oa-screen">
      <header className="oa-header">
        <div className="oa-appbar">
          <ProfilePill />
          <IconBtn icon="settings" label="Settings" onClick={() => app.go({ name: "settings" })} />
        </div>
      </header>
      <main className="oa-main oa-home">
        <div className="oa-balance">
          <button type="button" className="oa-showhide" onClick={() => app.setHidden(!app.hidden)} aria-pressed={app.hidden}>
            <span className="oa-small oa-muted">Total balance</span>
            <Ic name="eye" size={18} />
          </button>
          <button type="button" className="oa-balance-num" onClick={() => app.go({ name: "wallet" })} aria-label="Open wallet">
            {app.hidden ? <span className="oa-dots">••••</span> : <CountUp value={app.total} />}
          </button>
          <QuickActions />
        </div>

        <section className="oa-discover">
          <div className="oa-discover-head">
            <span className="oa-strong">Discover</span>
            <button type="button" className="oa-small oa-accent" onClick={() => app.go({ name: "discover" })}>
              See all
            </button>
          </div>
          <div className="oa-hscroll">
            {PARTNERS.map((p) => (
              <motion.button key={p.id} type="button" className="oa-dcard" onClick={() => app.go({ name: "partner", id: p.id })} whileTap={{ scale: 0.96 }}>
                <Logo src={p.logo} />
                <span className="oa-row-text">
                  <span className="oa-row-title">{p.name}</span>
                  <span className="oa-row-sub">{p.tagline}</span>
                </span>
              </motion.button>
            ))}
          </div>
        </section>

        <div className="oa-speak">
          <Orb size={150} onClick={talk} live />
          <p className="oa-heading">{app.micOn ? "Tap and tell me" : "Tap to type to me"}</p>
        </div>
      </main>
      <footer className="oa-footer oa-footer-full">
        <div className="oa-hscroll oa-chips">
          {SUGGESTIONS.slice(0, 3).map((s) => (
            <Chip key={s} onClick={() => app.openChat(s)}>
              {s}
            </Chip>
          ))}
        </div>
        <div className="oa-dock">
          <button type="button" className="oa-composer is-fake" onClick={() => app.openChat(undefined, { focus: true })}>
            Or type it here
          </button>
        </div>
      </footer>
    </div>
  );
}

function Logo({ src, size = 40 }: { src: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="oa-logo" src={src} alt="" width={size} height={size} />;
}

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const e = 1 - Math.pow(1 - t, 3);
      setShown(a + (value - a) * e);
      if (t < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{money(shown)}</>;
}

/* ============================================================
   Voice and chat
   ============================================================ */

const LISTEN_SAMPLES = ["Send $5 to Tunde", "Swap $20 to Solana", "How much do I have?", "Send $2 to Ada"];

function useTypewriter(text: string, on: boolean, delay = 0) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return setN(0);
    let i = 0;
    let iv: ReturnType<typeof setInterval>;
    const t = setTimeout(() => {
      iv = setInterval(() => {
        i++;
        setN(i);
        if (i >= text.length) clearInterval(iv);
      }, 55);
    }, delay);
    return () => {
      clearTimeout(t);
      clearInterval(iv);
    };
  }, [text, on, delay]);
  return text.slice(0, n);
}

function Listening() {
  const app = useApp();
  const [phrase] = useState(() => LISTEN_SAMPLES[app.listenCount % LISTEN_SAMPLES.length]);
  const heard = useTypewriter(phrase, true, 1500);
  const done = heard.length === phrase.length;
  const finish = useRef(app.finishListening);
  finish.current = app.finishListening;

  useEffect(() => {
    app.setListenCount((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => finish.current(phrase), 700);
    return () => clearTimeout(t);
  }, [done, phrase]);

  return (
    <div className="oa-screen oa-listening">
      <header className="oa-header">
        <div className="oa-appbar">
          <span className="oa-spacer" />
          <p className="oa-muted">{heard ? "Heard you" : "Listening"}</p>
          <IconBtn icon="close" label="Stop listening" onClick={app.back} />
        </div>
      </header>
      <main className="oa-main oa-center oa-gap28">
        <button type="button" className="oa-voice-orb" aria-label="Done speaking" onClick={() => finish.current(phrase)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo/voice.svg" alt="" draggable={false} />
        </button>
        <p className="oa-title oa-center-text oa-w310">{heard ? <span className="oa-heard">“{heard}”</span> : "Go ahead, I’m listening"}</p>
      </main>
      <footer className="oa-footer oa-footer-full">
        <p className="oa-small oa-muted oa-center-text">No microphone? Tap a phrase</p>
        <div className="oa-hscroll oa-chips">
          {["Send $5 to Tunde", "Swap $20 to Solana", "How much do I have?"].map((s) => (
            <Chip key={s} onClick={() => finish.current(s)}>
              {s}
            </Chip>
          ))}
        </div>
        <div className="oa-dock">
          <Btn
            variant="secondary"
            onClick={() => {
              const prev = app.stack[app.stack.length - 2];
              if (prev?.name === "chat") app.back();
              else app.replace({ name: "chat", focus: true });
            }}
          >
            Type instead
          </Btn>
        </div>
      </footer>
    </div>
  );
}

function Chat({ focus }: { focus?: boolean }) {
  const app = useApp();
  const [text, setText] = useState("");
  const thread = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = thread.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [app.chat]);

  const send = () => {
    app.ask(text);
    setText("");
  };

  const edit = (tx: Tx) => {
    if (tx.kind === "send") {
      const c = CONTACTS.find((x) => x.name === tx.to);
      if (c) app.go({ name: "amount", contactId: c.id, initial: String(tx.usd) });
    } else {
      app.go({ name: "swap", amount: tx.usd });
    }
  };

  return (
    <div className="oa-screen">
      <header className="oa-header">
        <div className="oa-appbar">
          <IconBtn icon="back" label="Back" onClick={app.back} />
          <span className="oa-pill">{app.hidden ? "••••" : money(app.total)}</span>
          <IconBtn icon="add" label="Add money" onClick={() => app.setSheet({ type: "addMoney" })} />
        </div>
      </header>
      <main className="oa-main oa-thread" ref={thread}>
        <div className="oa-thread-inner">
          {app.chat.length === 0 && (
            <motion.div className="oa-chat-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <MiniOrb size={58} />
              <p className="oa-heading">What can I do for you?</p>
              <p className="oa-small oa-muted oa-center-text">Type a request, or try one of these.</p>
              <div className="oa-chip-wrap">
                {SUGGESTIONS.map((s) => (
                  <Chip key={s} onClick={() => app.ask(s)}>
                    {s}
                  </Chip>
                ))}
              </div>
            </motion.div>
          )}
          <AnimatePresence initial={false}>
            {app.chat.map((m) => (
              <motion.div
                key={m.id}
                layout="position"
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className={m.role === "user" ? "oa-msg-right" : undefined}
              >
                <Message m={m} onEdit={edit} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>
      <footer className="oa-footer oa-footer-full">
        <div className="oa-dock oa-dock-chat">
          <Composer value={text} onChange={setText} onSubmit={send} placeholder="Reply or ask anything" autoFocus={focus} />
          <motion.button
            type="button"
            className="oa-dock-orb"
            aria-label="Talk to Orova"
            whileTap={{ scale: 0.9 }}
            onClick={() => (app.micOn ? app.go({ name: "listening" }) : app.toast("Your mic is off. Turn it on in Settings."))}
          >
            <MiniOrb size={58} />
          </motion.button>
        </div>
      </footer>
    </div>
  );
}

function Message({ m, onEdit }: { m: Msg; onEdit: (tx: Tx) => void }) {
  const app = useApp();
  if (m.role === "user")
    return (
      <div className="oa-bubble">
        {m.spoken && (
          <span className="oa-yousaid">
            <Ic name="mic-small" size={14} /> You said
          </span>
        )}
        <span>{m.text}</span>
      </div>
    );
  if (m.role === "orova")
    return (
      <div className="oa-orova">
        <MiniOrb />
        <p>{m.text}</p>
      </div>
    );
  if (m.role === "thinking")
    return (
      <div className="oa-orova">
        <MiniOrb />
        <span className="oa-typing" aria-label="Orova is thinking">
          <i />
          <i />
          <i />
        </span>
      </div>
    );
  if (m.role === "choose")
    return (
      <div className="oa-choose">
        {m.options.map((c) => (
          <Chip key={c.id} active={m.picked === c.id} onClick={() => !m.picked && app.pick(m.id, c, m.amount)}>
            {c.name}
          </Chip>
        ))}
      </div>
    );
  const { tx, status } = m;
  return (
    <div className={`oa-txcard${status === "cancelled" ? " is-cancelled" : ""}`}>
      <span className={`oa-small ${status === "done" ? "oa-positive" : "oa-muted"}`}>
        {status === "done" ? (tx.kind === "send" ? "Sent" : "Swapped") : status === "cancelled" ? "Cancelled" : tx.label}
      </span>
      <span className="oa-amount">{money(Math.abs(tx.usd))}</span>
      <DetailRows rows={[...(tx.rows ?? []), ["Fee", money(tx.fee ?? 0)]]} />
      {status === "review" && (
        <>
          <div className="oa-actions">
            <Btn
              variant="secondary"
              onClick={() => {
                app.setTxStatus(m.id, "cancelled");
                app.say("Okay, I cancelled it. Nothing was sent.", 250);
              }}
            >
              Cancel
            </Btn>
            <Btn onClick={() => app.setSheet({ type: "pin", tx, chatId: m.id })}>Approve</Btn>
          </div>
          <Btn variant="ghost" onClick={() => onEdit(tx)}>
            Edit details
          </Btn>
        </>
      )}
    </div>
  );
}

/* ============================================================
   Send, swap, receive
   ============================================================ */

function SendPeople() {
  const app = useApp();
  return (
    <div className="oa-screen">
      <AppBar title="Send" onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <Row
          lead={
            <Avatar>
              <Ic name="mic" />
            </Avatar>
          }
          title="Say who and how much"
          sub="“Send $5 to Tunde”"
          onClick={() => (app.micOn ? app.go({ name: "listening" }) : app.openChat(undefined, { focus: true }))}
        />
        <Label>People</Label>
        <Group>
          {CONTACTS.map((c) => (
            <Row key={c.id} lead={<Avatar>{c.initials}</Avatar>} title={c.name} sub={c.handle} chevron onClick={() => app.go({ name: "amount", contactId: c.id })} />
          ))}
        </Group>
      </main>
    </div>
  );
}

function Amount({ contactId, initial }: { contactId: string; initial?: string }) {
  const app = useApp();
  const c = CONTACTS.find((x) => x.id === contactId)!;
  const [v, setV] = useState(initial ?? "");
  const amount = parseFloat(v || "0");
  const over = amount + SEND_FEE > app.wallet.dollars;
  const onKey = (k: string) => {
    if (k === "del") return setV((s) => s.slice(0, -1));
    setV((s) => {
      if (k === "." && s.includes(".")) return s;
      if (s.includes(".") && s.split(".")[1].length >= 2) return s;
      if (s.replace(".", "").length >= 6) return s;
      if (s === "0" && k !== ".") return k;
      return (s === "" && k === "." ? "0" : s) + k;
    });
  };
  return (
    <div className="oa-screen">
      <AppBar title={`Send to ${c.name}`} onBack={app.back} />
      <main className="oa-main oa-center oa-amount-page">
        <motion.p key={v} className="oa-balance-text" initial={{ scale: 0.96 }} animate={{ scale: 1 }} transition={{ duration: 0.15 }}>
          ${v || "0"}
        </motion.p>
        <p className={`oa-small ${over && amount > 0 ? "oa-error" : "oa-muted"}`}>
          {over && amount > 0 ? "That’s more than you have" : `You have ${money(app.wallet.dollars)} in dollars`}
        </p>
        <div className="oa-chip-row">
          {[1, 5, 10, 20].map((n) => (
            <Chip key={n} onClick={() => setV(String(n))}>
              ${n}
            </Chip>
          ))}
        </div>
        <Keypad onKey={onKey} decimal />
      </main>
      <footer className="oa-footer">
        <Btn disabled={!amount || over} onClick={() => app.review(sendTx(c, amount))}>
          Review
        </Btn>
      </footer>
    </div>
  );
}

function Swap({ initial }: { initial?: number }) {
  const app = useApp();
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [v, setV] = useState(String(initial ?? 20));
  const amount = parseFloat(v) || 0;
  const solOut = amount / SOL_PRICE;
  const over = mode === "buy" ? amount + SEND_FEE > app.wallet.dollars : solOut > app.wallet.sol + 1e-9;

  const tx: Tx =
    mode === "buy"
      ? swapTx(amount)
      : {
          kind: "swap",
          usd: -amount,
          sol: -solOut,
          label: "Swap",
          rows: [["You give", solFmt(solOut)], ["You get about", money(amount - SEND_FEE)]],
          fee: SEND_FEE,
          activity: "Sold Solana",
          done: { title: "Swap complete", body: `${money(amount - SEND_FEE)} is in your wallet.` },
        };

  const give = (
    <motion.div layout className="oa-card">
      <span className="oa-small oa-muted">{mode === "buy" ? "You give, in dollars" : "You give, in Solana (worth)"}</span>
      <label className="oa-swap-input">
        <span>$</span>
        <input inputMode="decimal" value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, "").slice(0, 7))} aria-label="Amount in dollars" />
      </label>
      <span className={`oa-small ${over ? "oa-error" : "oa-muted"}`}>
        {over ? "That’s more than you have" : mode === "buy" ? `You have ${money(app.wallet.dollars)}` : `You have ${solFmt(app.wallet.sol)}`}
      </span>
    </motion.div>
  );
  const get = (
    <motion.div layout className="oa-card">
      <span className="oa-small oa-muted">You get about</span>
      <span className="oa-display oa-left">{mode === "buy" ? solFmt(solOut) : money(Math.max(0, amount - SEND_FEE))}</span>
      <span className="oa-small oa-muted">{mode === "buy" ? "Solana" : "US dollars"}</span>
    </motion.div>
  );
  return (
    <div className="oa-screen">
      <AppBar title="Swap" onBack={app.back} />
      <main className="oa-main oa-pad oa-vcenter oa-gap12 oa-items-center">
        {give}
        <motion.button
          type="button"
          className="oa-switchdir"
          aria-label="Switch direction"
          onClick={() => setMode((m) => (m === "buy" ? "sell" : "buy"))}
          whileTap={{ scale: 0.9 }}
          animate={{ rotate: mode === "buy" ? 0 : 180 }}
        >
          <Ic name="swap-white" />
        </motion.button>
        {get}
        <div className="oa-chip-row oa-pt8">
          {[10, 20, 50].map((n) => (
            <Chip key={n} active={amount === n} onClick={() => setV(String(n))}>
              ${n}
            </Chip>
          ))}
        </div>
      </main>
      <footer className="oa-footer">
        <Btn disabled={!amount || over} onClick={() => app.review(tx)}>
          Review
        </Btn>
      </footer>
    </div>
  );
}

function Receive() {
  const app = useApp();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(`@${app.username}`).catch(() => {});
    setCopied(true);
    app.toast(`Copied @${app.username}`);
  };
  return (
    <div className="oa-screen">
      <AppBar title="Receive" onBack={app.back} />
      <main className="oa-main oa-pad oa-center oa-gap12">
        <motion.div className="oa-qr" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/demo/qr-sample.svg" alt="Sample QR code" width={200} height={200} />
        </motion.div>
        <span className="oa-sp8" />
        <p className="oa-title">@{app.username}</p>
        <p className="oa-muted oa-center-text oa-w260">Share your name and friends can pay you. This is a sample code.</p>
      </main>
      <footer className="oa-footer">
        <Btn onClick={copy}>{copied ? "Copied!" : "Copy my name"}</Btn>
      </footer>
    </div>
  );
}

/* ============================================================
   Wallet and activity
   ============================================================ */

const DIR_ICON = { in: "in-accent", out: "out-accent", swap: "swap-accent" } as const;

function ActivityRow({ a }: { a: Activity }) {
  const app = useApp();
  return (
    <Row
      lead={
        <Avatar>
          <Ic name={DIR_ICON[a.dir]} />
        </Avatar>
      }
      title={a.title}
      sub={a.when}
      value={a.value}
      positive={a.positive}
      onClick={() => app.go({ name: "payment", id: a.id })}
    />
  );
}

function WalletScreen() {
  const app = useApp();
  const { dollars, sol, activity } = app.wallet;
  return (
    <div className="oa-screen">
      <AppBar title="Wallet" onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <div className="oa-balance oa-py16">
          <span className="oa-small oa-muted">Total balance</span>
          <span className="oa-balance-text">{money(app.total)}</span>
          <QuickActions cashOut />
        </div>
        <Label>Your money</Label>
        <Group>
          <Row lead={<Avatar>$</Avatar>} title="US dollars" sub="USDC · always about $1" value={money(dollars)} onClick={() => app.go({ name: "asset", id: "usd" })} />
          <Row
            lead={<Avatar>S</Avatar>}
            title="Solana"
            sub={`1 SOL is about ${money(SOL_PRICE)}`}
            value={money(sol * SOL_PRICE)}
            valueSub={solFmt(sol)}
            onClick={() => app.go({ name: "asset", id: "sol" })}
          />
        </Group>
        <Label>Recent</Label>
        <Group>
          {activity.slice(0, 2).map((a) => (
            <ActivityRow key={a.id} a={a} />
          ))}
          <Row
            lead={
              <Avatar>
                <Ic name="clock-accent" />
              </Avatar>
            }
            title="See all activity"
            chevron
            onClick={() => app.go({ name: "activity" })}
          />
        </Group>
      </main>
    </div>
  );
}

function Asset({ id }: { id: "usd" | "sol" }) {
  const app = useApp();
  const { dollars, sol } = app.wallet;
  const isUsd = id === "usd";
  return (
    <div className="oa-screen">
      <AppBar title={isUsd ? "US dollars" : "Solana"} onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <div className="oa-balance oa-py16">
          <Avatar size={64}>{isUsd ? "$" : "S"}</Avatar>
          <span className="oa-balance-text oa-mt12">{isUsd ? money(dollars) : money(sol * SOL_PRICE)}</span>
          <span className="oa-small oa-muted">{isUsd ? `${dollars.toFixed(2)} USDC` : solFmt(sol)}</span>
        </div>
        <Label>About</Label>
        <Group>
          {(isUsd
            ? [
                ["What it is", "USDC, a digital dollar"],
                ["Worth", "Always about $1"],
                ["Network", "Solana"],
              ]
            : [
                ["Price", `${money(SOL_PRICE)} per SOL`],
                ["Today", "+2.4%"],
                ["You hold", solFmt(sol)],
              ]
          ).map(([k, v]) => (
            <Row key={k} title={k} value={v} />
          ))}
        </Group>
      </main>
      <footer className="oa-footer oa-footer-row">
        {isUsd ? (
          <Btn variant="secondary" onClick={() => app.go({ name: "sendPeople" })}>
            Send
          </Btn>
        ) : null}
        <Btn onClick={() => app.go({ name: "swap" })}>Swap</Btn>
      </footer>
    </div>
  );
}

function ActivityScreen() {
  const app = useApp();
  const list = app.wallet.activity;
  return (
    <div className="oa-screen">
      <AppBar title="Activity" onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        {list.length ? (
          <Group>
            {list.map((a) => (
              <ActivityRow key={a.id} a={a} />
            ))}
          </Group>
        ) : (
          <p className="oa-muted oa-center-text oa-mt12">No activity yet.</p>
        )}
      </main>
    </div>
  );
}

function Payment({ id }: { id: string }) {
  const app = useApp();
  const a = app.wallet.activity.find((x) => x.id === id);
  if (!a) return null;
  return (
    <div className="oa-screen">
      <AppBar title="Details" onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <div className="oa-balance oa-py16">
          <Avatar size={64}>
            <Ic name={DIR_ICON[a.dir]} size={28} />
          </Avatar>
          <span className="oa-strong oa-mt12">{a.title}</span>
          <span className={`oa-balance-text${a.positive ? " oa-positive" : ""}`}>{a.value}</span>
          <span className="oa-small oa-muted">{a.when}</span>
        </div>
        <Group>
          {a.detail.map(([k, v]) => (
            <Row key={k} title={k} value={v} />
          ))}
        </Group>
      </main>
      <footer className="oa-footer">
        <Btn variant="ghost" onClick={() => app.toast("Receipt copied")}>
          Share receipt
        </Btn>
      </footer>
    </div>
  );
}

/* ============================================================
   Settings and profile
   ============================================================ */

function Settings() {
  const app = useApp();
  const { prefs, setPrefs } = app;
  const toggle = (k: keyof typeof prefs) => (v: boolean) => setPrefs({ ...prefs, [k]: v });
  return (
    <div className="oa-screen">
      <AppBar title="Settings" onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <Group>
          <Row lead={<Avatar>{app.username.slice(0, 2).toUpperCase()}</Avatar>} title={`@${app.username}`} sub="Your Orova name" chevron onClick={() => app.go({ name: "profile" })} />
        </Group>
        <Label>Voice</Label>
        <Group>
          <Row lead={<Avatar><Ic name="chat" /></Avatar>} title="Speak replies" sub="Reads answers aloud" trailing={<Switch label="Speak replies" on={prefs.speak} onChange={toggle("speak")} />} onClick={() => toggle("speak")(!prefs.speak)} />
          <Row lead={<Avatar><Ic name="mic" /></Avatar>} title="Hey Orova" sub="Hands-free while the app is open" trailing={<Switch label="Hey Orova" on={prefs.heyOrova} onChange={toggle("heyOrova")} />} onClick={() => toggle("heyOrova")(!prefs.heyOrova)} />
          <Row
            lead={<Avatar><Ic name="mic" /></Avatar>}
            title="Microphone"
            sub={app.micOn ? "On" : "Off"}
            chevron
            onClick={() => {
              app.setMicOn(!app.micOn);
              app.toast(app.micOn ? "Microphone turned off" : "Microphone turned on");
            }}
          />
        </Group>
        <Label>Security</Label>
        <Group>
          <Row lead={<Avatar><Ic name="lock" /></Avatar>} title="Change PIN" chevron onClick={() => app.go({ name: "changePin" })} />
          <Row lead={<Avatar><Ic name="person" /></Avatar>} title="Face unlock" sub="Open the app with your face" trailing={<Switch label="Face unlock" on={prefs.face} onChange={toggle("face")} />} onClick={() => toggle("face")(!prefs.face)} />
          <Row lead={<Avatar><Ic name="key" /></Avatar>} title="Recovery phrase" sub="If you lose this phone" chevron onClick={() => app.go({ name: "phrase" })} />
          <Row
            lead={<Avatar><Ic name="cloud" /></Avatar>}
            title="Wallet backup"
            sub={prefs.backup ? "Backed up to Google Drive" : "Google Drive is off"}
            chevron
            onClick={() => {
              setPrefs({ ...prefs, backup: !prefs.backup });
              app.toast(prefs.backup ? "Backup turned off" : "Backed up to Google Drive");
            }}
          />
        </Group>
        <Label>General</Label>
        <Group>
          <Row lead={<Avatar><Ic name="clock-accent" /></Avatar>} title="Payment alerts" sub="When money comes in or goes out" trailing={<Switch label="Payment alerts" on={prefs.alerts} onChange={toggle("alerts")} />} onClick={() => toggle("alerts")(!prefs.alerts)} />
          <Row lead={<Avatar><Ic name="person" /></Avatar>} title="People" chevron onClick={() => app.go({ name: "sendPeople" })} />
          <Row lead={<Avatar><Ic name="apps" /></Avatar>} title="Connected apps" sub="PAJ Cash, Airbills and more" chevron onClick={() => app.go({ name: "discover" })} />
          <Row lead={<Avatar><Ic name="help" /></Avatar>} title="Help" chevron onClick={() => app.openChat("What can you do?")} />
        </Group>
      </main>
    </div>
  );
}

function Profile() {
  const app = useApp();
  const [phone, setPhone] = useState(false);
  const [email, setEmail] = useState(false);
  return (
    <div className="oa-screen">
      <AppBar title="Profile" onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <div className="oa-balance oa-py16">
          <span className="oa-photo oa-photo-lg">{app.username.slice(0, 2).toUpperCase()}</span>
          <span className="oa-title oa-mt12">@{app.username}</span>
          <span className="oa-small oa-muted">Joined December 2026</span>
        </div>
        <Group>
          <Row
            lead={<Avatar><Ic name="chat" /></Avatar>}
            title="Mobile number"
            sub={phone ? "+234 803 ••• 2211 · verified" : "Add a number"}
            chevron
            onClick={() => {
              setPhone(true);
              app.toast("Number added");
            }}
          />
          <Row
            lead={<Avatar><Ic name="cloud" /></Avatar>}
            title="Backup email"
            sub={app.google ? `${app.google.email} · Google` : email ? "w•••@gmail.com · verified" : "Add an email"}
            chevron
            onClick={() => {
              setEmail(true);
              app.toast("Email added");
            }}
          />
          <Row lead={<Avatar><Ic name="receive" /></Avatar>} title="Share profile" sub="Your name and QR code" chevron onClick={() => app.go({ name: "receive" })} />
        </Group>
        <Group>
          <Row title="Log out" danger onClick={() => app.setSheet({ type: "logout" })} />
        </Group>
      </main>
    </div>
  );
}

function Phrase() {
  const app = useApp();
  const [shown, setShown] = useState(false);
  return (
    <div className="oa-screen">
      <AppBar title="Recovery phrase" onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <p className="oa-muted">Write these 12 words down and keep them somewhere safe. Anyone with them can move your money.</p>
        <div className={`oa-words${shown ? "" : " is-hidden"}`}>
          {RECOVERY_WORDS.map((w, i) => (
            <span key={w}>
              <em>{i + 1}</em>
              {w}
            </span>
          ))}
        </div>
        <p className="oa-small oa-muted oa-center-text">Sample words for this demo. Not a real wallet.</p>
      </main>
      <footer className="oa-footer">
        <Btn variant="secondary" onClick={() => setShown(!shown)}>
          {shown ? "Hide words" : "Show words"}
        </Btn>
      </footer>
    </div>
  );
}

function ChangePin() {
  const app = useApp();
  const [step, setStep] = useState<"current" | "new" | "confirm">("current");
  const [next, setNext] = useState("");
  const [error, setError] = useState("");
  const copy = {
    current: ["Enter your PIN", app.pinCreated ? "The one you use now." : `Demo PIN: ${DEFAULT_PIN}`],
    new: ["New PIN", "Choose 4 new digits."],
    confirm: ["Confirm new PIN", "Enter it once more."],
  }[step];
  return (
    <div className="oa-screen">
      <AppBar onBack={app.back} />
      <PinEntry
        title={copy[0]}
        sub={copy[1]}
        error={error}
        onDone={(p) => {
          if (step === "current") {
            if (p !== app.pin) return setError("That PIN isn’t right. Try again.");
            setError("");
            setStep("new");
          } else if (step === "new") {
            setNext(p);
            setError("");
            setStep("confirm");
          } else if (p === next) {
            app.setPin(p);
            app.setPinCreated(true);
            app.back();
            app.toast("PIN changed");
          } else {
            setStep("new");
            setError("Those didn’t match. Choose again.");
          }
        }}
      />
    </div>
  );
}

/* ============================================================
   Discover and partners
   ============================================================ */

const TABS = ["All", "Money", "Bills", "Food", "Trading"] as const;

function Discover() {
  const app = useApp();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const list = useMemo(
    () =>
      PARTNERS.filter((p) => (tab === "All" || p.category === tab) && (p.name + p.card).toLowerCase().includes(q.toLowerCase().trim())),
    [tab, q],
  );
  return (
    <div className="oa-screen">
      <AppBar title="Discover" onBack={app.back} />
      <main className="oa-main oa-scroll oa-list oa-discover-page">
        <div className="oa-pad">
          <input className="oa-search" placeholder="Search apps" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search apps" />
        </div>
        <div className="oa-hscroll oa-chips">
          {TABS.map((t) => (
            <Chip key={t} active={tab === t} onClick={() => setTab(t)}>
              {t}
            </Chip>
          ))}
        </div>
        <div className="oa-pad oa-list">
          {tab === "All" && !q && (
            <motion.button type="button" className="oa-feature" onClick={() => app.go({ name: "partner", id: "paj" })} whileTap={{ scale: 0.98 }}>
              <Logo src="/demo/logos/paj-cash.png" size={48} />
              <span className="oa-heading">Cash in and out in naira</span>
              <span>Buy dollars from your bank, or send them back to it.</span>
            </motion.button>
          )}
          <Label>{tab === "All" ? "All apps" : tab}</Label>
          {list.length ? (
            <Group>
              {list.map((p) => (
                <Row key={p.id} lead={<Logo src={p.logo} />} title={p.name} sub={p.card} chevron onClick={() => app.go({ name: "partner", id: p.id })} />
              ))}
            </Group>
          ) : (
            <p className="oa-muted oa-center-text">No apps match “{q}”.</p>
          )}
        </div>
      </main>
    </div>
  );
}

function PartnerScreen({ id }: { id: string }) {
  const app = useApp();
  const p = PARTNERS.find((x) => x.id === id)!;
  return (
    <div className="oa-screen">
      <AppBar title={p.name} onBack={app.back} />
      <main className="oa-main oa-pad oa-scroll oa-list">
        <div className="oa-balance oa-py16 oa-gap8">
          <Logo src={p.logo} size={72} />
          <span className="oa-heading oa-mt12">{p.card}</span>
          <p className="oa-muted oa-center-text oa-w300">{p.about}</p>
        </div>
        <Label>{p.offersTitle}</Label>
        <Group>
          {p.offers.map((o) => (
            <Row
              key={o.title}
              title={o.title}
              sub={o.sub}
              chevron
              onClick={() => (o.opensSwap ? app.go({ name: "swap", amount: o.opensSwap }) : o.tx && app.review(o.tx))}
            />
          ))}
        </Group>
        <p className="oa-small oa-muted oa-center-text">Sample prices for this demo.</p>
      </main>
    </div>
  );
}

/* ============================================================
   Sheets
   ============================================================ */

function Sheets() {
  const app = useApp();
  const s = app.sheet;
  const close = () => app.setSheet(null);
  return (
    <Sheet open={!!s} onClose={s?.type === "pin" || s?.type === "done" ? undefined : close}>
      {s && <SheetBody key={s.type} s={s} close={close} />}
    </Sheet>
  );
}

function SheetBody({ s, close }: { s: SheetState; close: () => void }) {
  const app = useApp();
  const fade = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } };

  if (s.type === "google")
    return (
      <motion.div className="oa-sheet-body" {...fade}>
        <Ic name="google" size={32} />
        <p className="oa-heading">Choose an account</p>
        <p className="oa-small oa-muted">to continue to Orova</p>
        <Group>
          <Row
            lead={<Avatar>{initials(SAMPLE_GOOGLE.name)}</Avatar>}
            title={SAMPLE_GOOGLE.name}
            sub={SAMPLE_GOOGLE.email}
            chevron
            onClick={() => {
              app.setGoogle(SAMPLE_GOOGLE);
              close();
              app.go({ name: "consent", mode: s.mode });
            }}
          />
          <Row
            lead={<Avatar><Ic name="person" /></Avatar>}
            title="Use another account"
            chevron
            onClick={() => {
              close();
              app.go({ name: "gmail", mode: s.mode });
            }}
          />
        </Group>
        <Btn variant="ghost" onClick={close}>
          Cancel
        </Btn>
      </motion.div>
    );

  if (s.type === "addMoney")
    return (
      <motion.div className="oa-sheet-body" {...fade}>
        <p className="oa-heading">Add money</p>
        <p className="oa-small oa-muted">Choose how to add it.</p>
        <span className="oa-sp4" />
        <Group>
          <Row
            lead={<Avatar><Ic name="bank-accent" /></Avatar>}
            title="Buy with naira"
            sub="Pay from your bank with PAJ Cash"
            chevron
            onClick={() => {
              close();
              app.go({ name: "partner", id: "paj" });
            }}
          />
          <Row
            lead={<Avatar><Ic name="in-accent" /></Avatar>}
            title="Receive from a friend"
            sub="Share your name or code"
            chevron
            onClick={() => {
              close();
              app.go({ name: "receive" });
            }}
          />
        </Group>
        <Btn
          variant="secondary"
          onClick={() => {
            app.commit({ kind: "topup", usd: 50, label: "Sample", activity: "Sample top-up", rows: [["From", "Demo money"]], done: { title: "", body: "" } });
            close();
            app.toast("Added $50.00 sample money");
          }}
        >
          Add $50.00 sample
        </Btn>
        <Btn variant="ghost" onClick={close}>
          Not now
        </Btn>
      </motion.div>
    );

  if (s.type === "review")
    return (
      <motion.div className="oa-sheet-body" {...fade}>
        <p className="oa-heading">Check the details</p>
        <div className="oa-txcard oa-txcard-sheet">
          <span className="oa-small oa-muted">{s.tx.label}</span>
          <span className="oa-amount">{money(Math.abs(s.tx.usd))}</span>
          <DetailRows rows={[...(s.tx.rows ?? []), ...(s.tx.fee ? ([["Fee", money(s.tx.fee)]] as [string, string][]) : [])]} />
        </div>
        <Btn onClick={() => app.setSheet({ type: "pin", tx: s.tx })}>Approve with PIN</Btn>
        <Btn variant="ghost" onClick={close}>
          Go back
        </Btn>
      </motion.div>
    );

  if (s.type === "pin") return <PinSheet tx={s.tx} chatId={s.chatId} close={close} />;

  if (s.type === "done")
    return (
      <motion.div className="oa-sheet-body" {...fade}>
        <motion.span className="oa-tick" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.1 }}>
          <Ic name="tick" size={36} />
        </motion.span>
        <p className="oa-heading">{s.tx.done.title}</p>
        <p className="oa-small oa-muted oa-center-text">{s.tx.done.body}</p>
        <span className="oa-sp4" />
        <Btn
          onClick={() => {
            close();
            app.reset({ name: "home" });
          }}
        >
          Done
        </Btn>
        <Btn
          variant="ghost"
          onClick={() => {
            close();
            app.reset({ name: "home" }, { name: "activity" });
          }}
        >
          View activity
        </Btn>
      </motion.div>
    );

  return (
    <motion.div className="oa-sheet-body" {...fade}>
      <p className="oa-heading">Log out?</p>
      <p className="oa-small oa-muted oa-center-text oa-w300">You’ll need your recovery phrase or backup to get back in. This restarts the demo.</p>
      <span className="oa-sp4" />
      <Btn onClick={app.restart}>Log out</Btn>
      <Btn variant="ghost" onClick={close}>
        Cancel
      </Btn>
    </motion.div>
  );
}

function PinSheet({ tx, chatId, close }: { tx: Tx; chatId?: string; close: () => void }) {
  const app = useApp();
  const [digits, setDigits] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const onKey = (k: string) => {
    if (busy) return;
    if (k === "del") return setDigits((d) => d.slice(0, -1));
    if (digits.length >= 4) return;
    const next = digits + k;
    setDigits(next);
    setError("");
    if (next.length < 4) return;
    setTimeout(() => {
      if (next === app.pin) {
        setBusy(true);
        setTimeout(() => app.onPinOk(tx, chatId), 650);
      } else {
        setError("That PIN isn’t right. Try again.");
        setDigits("");
      }
    }, 180);
  };
  return (
    <div className="oa-sheet-body">
      <p className="oa-heading">{busy ? (tx.kind === "swap" ? "Swapping…" : "Sending…") : "Approve your payment"}</p>
      <div className="oa-pinwrap">
        <PinDots count={busy ? 4 : digits.length} error={!!error} />
      </div>
      <p className="oa-small oa-error oa-minline">{error}</p>
      <Keypad onKey={onKey} />
      <p className="oa-small oa-muted">{app.pinCreated ? "Enter the PIN you created" : `Demo PIN: ${DEFAULT_PIN}`}</p>
      <Btn variant="ghost" onClick={close}>
        Cancel
      </Btn>
    </div>
  );
}

