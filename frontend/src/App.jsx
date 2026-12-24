import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "./api.js";
import { dayName, daysAway } from "./dates.js";
import { shorten, withoutBackticks } from "./text.js";
import Header from "./components/Header.jsx";
import Switchboard from "./components/Switchboard.jsx";
import { AddForm, AnswerPanel, Message, QuestionPanel, QuestionTitle, Title } from "./components/Panels.jsx";

// The app is always on one screen:
// loading | offline | call | question | answer | reviewed | empty | add
export default function App() {
  const [screen, setScreen] = useState("loading");
  const [question, setQuestion] = useState(null); // { id, question }
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState("");
  const [nextDue, setNextDue] = useState(null);
  const [draft, setDraft] = useState({ question: "", answer: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wrongSocket, setWrongSocket] = useState(false);
  const [talking, setTalking] = useState(false);
  const main = useRef(null);

  const loadToday = useCallback(async (whenFound) => {
    setScreen("loading");
    setError("");
    setTyped("");
    setNextDue(null);
    try {
      const found = await api.getToday();
      setQuestion(found);
      setScreen(found ? whenFound : "empty");
    } catch {
      setScreen("offline");
    }
  }, []);

  const openAdd = useCallback(() => {
    setScreen("add");
    setError("");
    setNextDue(null);
  }, []);

  // The address decides Today (/) or Add (/#add), so the back button works.
  useEffect(() => {
    const open = () => (window.location.hash === "#add" ? openAdd() : loadToday("call"));
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [loadToday, openAdd]);

  // Move the keyboard and screen reader to the new screen.
  useEffect(() => {
    if (screen !== "loading") main.current?.querySelector("[data-focus]")?.focus();
  }, [screen]);

  async function showAnswer() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      setAnswer(await api.getAnswer(question.id));
      setWrongSocket(false);
      setScreen("answer");
    } catch {
      setError("The answer didn't load. Check the server, then try again.");
    }
    setBusy(false);
  }

  // Returns true if it was saved, so the plug knows whether to stay.
  async function review(knewIt) {
    if (busy) return false;
    setBusy(true);
    setError("");
    let saved = false;
    try {
      setNextDue(await api.reviewQuestion(question.id, knewIt));
      setScreen("reviewed");
      saved = true;
    } catch {
      setError("That didn't save. Check the server, then try again.");
    }
    setBusy(false);
    return saved;
  }

  async function saveDraft() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const saved = await api.createQuestion(draft.question.trim(), draft.answer.trim());
      setNextDue(saved.nextDue);
      setDraft({ question: "", answer: "" });
    } catch {
      setError("That didn't save. Check the server, then try again.");
    }
    setBusy(false);
  }

  function changeDraft(change) {
    setDraft({ ...draft, ...change });
    setNextDue(null);
  }

  function readAloud() {
    const voice = window.speechSynthesis;
    voice.cancel();
    const words = new SpeechSynthesisUtterance(withoutBackticks(question.question).replaceAll("===", " triple equals "));
    words.onstart = () => setTalking(true);
    words.onend = words.onerror = () => setTalking(false);
    voice.speak(words);
  }

  const away = nextDue ? daysAway(nextDue) : 0;
  const when = away === 0 ? "today" : away === 1 ? "tomorrow" : `on ${nextDue && dayName(nextDue)}`;
  const saved = screen === "add" && nextDue !== null;
  const happy = saved || (screen === "reviewed" && away > 1);

  const says = {
    loading: "Putting you through...",
    offline: "Hello? I can't hear the server.",
    call: "Ring ring! Got a minute?",
    question: typed.trim() ? "Mm-hm, go on." : "From memory. Rough is fine.",
    answer: wrongSocket ? "I can only ring tomorrow or in a week." : "Drag my plug to a lit socket, or use the buttons.",
    reviewed: happy ? "Nice one! I'll ring in a week." : "No stress. I'll ring tomorrow.",
    empty: "Zzz...",
    add: saved
      ? `Got it! I'll ask you ${when}.`
      : draft.question.trim()
        ? `So I'll ask: ${shorten(withoutBackticks(draft.question))}`
        : "What should I ask you?",
  }[screen];

  const mood = happy
    ? "happy"
    : screen === "empty"
      ? "asleep"
      : screen === "offline"
        ? "sad"
        : screen === "call" || screen === "loading" || talking
          ? "talking"
          : "calm";

  const asked = screen === "question" || screen === "answer";

  return (
    <div className="app">
      <Header onAdd={screen === "add"} />

      <main ref={main} className={`main main-${screen}`}>
        {asked && <QuestionTitle text={question.question} />}
        <div className="columns">
          <div className={asked ? "side side-short" : "side"}>
            {screen === "loading" && <Title top="Hold" end="the line." />}
            {screen === "offline" && <Title top="No" end="answer." />}
            {screen === "call" && <Title top="Jack's on" end="the line." />}
            {screen === "empty" && <Title top="Nothing" end="due today." />}
            {screen === "add" && <Title top="Teach Jack" end="something." />}
            {screen === "reviewed" &&
              (away === 1 ? <Title top="Back" end="tomorrow." /> : <Title top="See you" end={`${dayName(nextDue)}.`} />)}
          </div>

          <div className="content">
            {screen === "loading" && <Message text="Getting today's question." />}
            {screen === "offline" && (
              <Message text="The DiffRecall server isn't answering. Check that it's running, then try again." button="Try again" onClick={() => loadToday("call")} />
            )}
            {screen === "call" && (
              <Message text="You have a question due. Pick up when you're ready to answer from memory." button="Pick up" onClick={() => setScreen("question")} />
            )}
            {screen === "question" && (
              <QuestionPanel typed={typed} onType={setTyped} onShow={showAnswer} onRead={readAloud} busy={busy} error={error} />
            )}
            {screen === "answer" && <AnswerPanel typed={typed} answer={answer} onReview={review} busy={busy} error={error} />}
            {screen === "reviewed" && (
              <Message
                text={happy ? "You knew it, so it waits a full week." : "You missed it, so you'll see it again while it's fresh."}
                button="Next question"
                onClick={() => loadToday("question")}
              />
            )}
            {screen === "empty" && (
              <Message
                text="Fixed a bug or looked up a function? Give it to Jack and he'll ask you about it."
                button="Add a question"
                onClick={() => (window.location.hash = "add")}
              />
            )}
            {screen === "add" && <AddForm draft={draft} onChange={changeDraft} onSave={saveDraft} busy={busy} error={error} />}
          </div>
        </div>
      </main>

      <Switchboard
        column={Math.min(7, Math.max(0, away))}
        canDrag={screen === "answer" && !busy}
        choosing={screen === "answer"}
        showPlug={screen !== "offline"}
        onChoose={review}
        onWrongSocket={() => setWrongSocket(true)}
        mood={mood}
        ringing={screen === "call"}
        says={says}
      />
    </div>
  );
}
