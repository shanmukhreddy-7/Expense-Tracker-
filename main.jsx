import React, { useState as state, useEffect as effect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  Wallet,
  BookOpen,
  Dumbbell,
  Droplet,
  Plus,
  Bell,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  Play,
  Pause,
  X,
  Utensils,
  Car,
  ShoppingBag,
  Landmark,
  ArrowLeftRight,
  CalendarDays,
  Settings2,
  BriefcaseBusiness,
  ChevronDown,
  Minus,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource/newsreader/500.css";
import Landscape from "./Landscape";
import { blank, demo, date, calendar, slots, db } from "./data";
import "./style.css";
const pages = {
  Overview: LayoutGrid,
  Money: Wallet,
  Study: BookOpen,
  Gym: Dumbbell,
  Water: Droplet,
};
const cats = {
  Food: Utensils,
  Travel: Car,
  Shopping: ShoppingBag,
  Study: BookOpen,
  Health: Dumbbell,
  Bills: Landmark,
  Other: Wallet,
};
const money = (n) =>
  "₹" +
  (n / 100).toLocaleString("en-IN", {
    minimumFractionDigits: n % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
const sum = (a) => a.reduce((s, x) => s + x.n, 0);
const duration = (s) =>
  Math.floor(s / 3600) + "h " + Math.floor((s / 60) % 60) + "m";
const label = (d) =>
  new Date(d + "T12:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
function App() {
  const [d, set] = state(() =>
      db ? null : JSON.parse(localStorage.folio || "null") || demo(),
    ),
    [rev, revision] = state(null),
    [msg, message] = state(""),
    [busy, lock] = state(false);
  const [p, go] = state("Overview"),
    [modal, open] = state(""),
    [edit, item] = state({}),
    [type, kind] = state("Expense"),
    [hide, mask] = state(false),
    [range, period] = state(7),
    [now, tick] = state(Date.now()),
    [email, login] = state(false);
  effect(() => {
    if (db)
      db.auth.getSession().then(async ({ data: { session } }) => {
        if (!session) return login(true);
        const { data, error } = await db.from("folios").select().maybeSingle();
        if (error) return message(error.message);
        revision(data?.revision ?? null);
        set(data?.data || blank);
      });
    let id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const today = date();
  effect(() => {
    let t = new Date(now).toTimeString().slice(0, 5).replace(":", "");
    if (
      !modal &&
      d?.alerts &&
      slots.includes(t) &&
      localStorage.lastWater !== today + t
    ) {
      localStorage.lastWater = today + t;
      open("Drink water");
      if (window.Notification?.permission === "granted")
        navigator.serviceWorker?.ready.then((r) =>
          r.showNotification("Drink water"),
        );
    }
  }, [Math.floor(now / 60000), d?.alerts]);
  if (!d)
    return (
      <main>
        <h1>Folio</h1>
        {email && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const { error } = await db.auth.signInWithOtp({
                email: e.target.email.value,
                options: { emailRedirectTo: location.origin },
              });
              message(error?.message || "Check your email for a sign-in link.");
            }}
          >
            <input name="email" type="email" placeholder="Email" required />
            <button className="primary">Email sign-in link</button>
          </form>
        )}
        {msg || (!email && "Loading…")}
        <a
          href="/creator.html"
          style={{ marginTop: 24, justifyContent: "center", fontSize: 14 }}
        >
          Created by Shanmukh Reddy <ArrowUpRight />
        </a>
      </main>
    );
  async function save(change) {
    if (busy) return;
    const next = { ...d, ...change };
    lock(true);
    try {
      if (db) {
        let table = db.from("folios");
        const { error, data } = await (
          rev === null
            ? table.insert({ data: next })
            : table
                .update({ data: next, revision: rev + 1 })
                .eq("revision", rev)
        )
          .select("revision")
          .maybeSingle();
        if (error || !data)
          throw Error(
            error?.message ||
              "Changes on another device. Reload before saving.",
          );
        revision(data.revision);
      } else localStorage.folio = JSON.stringify(next);
      set(next);
      open("");
      message("");
    } catch (e) {
      message(e.message);
    } finally {
      lock(false);
    }
  }
  const { accounts, tx, goals, study, gym, water, timer } = d;
  function show(name, x = {}) {
    message("");
    item(x);
    kind(x.type || "Expense");
    open(name);
  }
  const entry = (x) =>
    show(accounts.length ? "Transaction" : "Bank account", x);
  const bal = (a) =>
    a.n +
    tx.reduce(
      (s, t) =>
        s +
        (t.account === a.id
          ? t.type === "Income"
            ? t.n
            : -t.n
          : t.to === a.id
            ? t.n
            : 0),
      0,
    );
  const total = accounts.reduce((s, a) => s + bal(a), 0),
    reserved = sum(goals);
  const expenses = tx.filter((t) => t.type === "Expense"),
    month = (t) => t.date.startsWith(today.slice(0, 7)),
    spent = sum(expenses.filter(month));
  const days = (n) => Array.from({ length: n }, (_, i) => date(i + 1 - n)),
    bars = days(range).map((day) => ({
      day,
      n: sum(expenses.filter((t) => t.date === day)),
    }));
  const elapsed =
    (timer?.seconds || 0) +
    (timer?.start ? Math.floor((now - timer.start) / 1000) : 0);
  const studied =
    study.filter((s) => s.date === today).reduce((s, x) => s + x.seconds, 0) +
    elapsed;
  const count = water.filter((v) => v === today).length,
    attended = gym.includes(today),
    visits = gym.filter((v) => days(7).includes(v)).length;
  const toggle = (day) =>
    save({
      gym: gym.includes(day) ? gym.filter((v) => v !== day) : [day, ...gym],
    });
  const drink = () => save({ water: [today, ...water] });
  const habits = [
    [
      "Study",
      duration(studied),
      d.minutes / 60 + "h",
      studied / (60 * d.minutes),
      timer?.start ? Pause : Play,
      () =>
        timer
          ? save({
              timer: {
                ...timer,
                start: timer.start ? 0 : Date.now(),
                seconds: elapsed,
              },
            })
          : show("Start study"),
    ],
    [
      "Gym",
      visits + " visits",
      d.visits + " weekly",
      visits / d.visits,
      Check,
      () => toggle(today),
    ],
    ["Water", count + " glasses", d.glasses, count / d.glasses, Plus, drink],
  ];
  const visible = (n) => (hide ? "•••••" : money(n));
  const home = p === "Overview";
  const balance = (
    <section className="balance">
      <Landscape />
      <div className="top">
        <button onClick={() => mask(!hide)}>
          Total balance {hide ? <EyeOff /> : <Eye />}
        </button>
        <h1>{visible(total)}</h1>
        <button onClick={() => go("Money")}>
          {accounts.length} bank account{accounts.length === 1 ? "" : "s"}{" "}
          <ArrowRight />
        </button>
      </div>
      <footer title="Monthly income and expenses · Total reserved savings">
        {[
          [
            "Income",
            sum(tx.filter((t) => month(t) && t.type === "Income")),
            ArrowDownLeft,
          ],
          ["Expenses", spent, ArrowUpRight],
          ["Saved", reserved, Wallet],
        ].map(([title, n, I]) => (
          <div key={title}>
            <small>
              <I />
              {title}
            </small>
            <strong>{visible(n)}</strong>
          </div>
        ))}
      </footer>
    </section>
  );
  const transactions = (
    <section>
      <header>
        <h2>{home ? "Recent transactions" : "Transactions"}</h2>
        {home && (
          <button onClick={() => go("Money")}>
            View all <ArrowRight />
          </button>
        )}
      </header>
      {!tx.length && (
        <button onClick={() => entry()}>
          + {accounts.length ? "Add transaction" : "Add bank account"}
        </button>
      )}
      {tx.slice(0, home ? 5 : undefined).map((t) => {
        let Icon =
          t.type === "Transfer"
            ? ArrowLeftRight
            : t.type === "Income"
              ? BriefcaseBusiness
              : cats[t.category] || Wallet;
        return (
          <button className="row" key={t.id} onClick={() => entry(t)}>
            <i>
              <Icon />
            </i>
            <span>
              {t.name}
              <small>
                {t.category} · {accounts.find((a) => a.id === t.account)?.name}
              </small>
            </span>
            <b className={t.type === "Income" ? "positive" : ""}>
              {t.type === "Income" ? "+" : t.type === "Expense" ? "−" : ""}
              {visible(t.n)}
              <small>
                {t.date === today
                  ? "Today"
                  : t.date === date(-1)
                    ? "Yesterday"
                    : label(t.date)}
              </small>
            </b>
          </button>
        );
      })}
    </section>
  );
  const daily = (
    <section>
      <header>
        <h2>Daily tracker</h2>
        <button aria-label="Goals" onClick={() => show("Settings")}>
          <Settings2 />
        </button>
      </header>
      {habits
        .filter(([name]) => home || name === p)
        .map(([name, value, goal, ratio, I, action]) => {
          let Icon = pages[name];
          return (
            <div className="habit" key={name}>
              <button onClick={() => go(name)}>
                <i>
                  <Icon />
                </i>
                <span>{name}</span>
              </button>
              <button
                className={
                  "round " + (name === "Gym" && attended ? "done" : "")
                }
                aria-label={name + " action"}
                onClick={action}
              >
                <I />
              </button>
              <div className="track">
                <div style={{ width: Math.min(100, ratio * 100) + "%" }} />
              </div>
              <small>
                {value} / {goal}
              </small>
            </div>
          );
        })}
    </section>
  );
  return (
    <>
      <nav>
        <div>
          <button className="logo" onClick={() => go("Overview")}>
            <img src="/folio.svg" />
            Folio
          </button>
          <aside>
            {Object.entries(pages).map(([name, I]) => (
              <button
                key={name}
                className={p === name ? "active" : ""}
                onClick={() => go(name)}
              >
                <I />
                {name}
              </button>
            ))}
          </aside>
          {d.demo && (
            <button className="sample" onClick={() => show("Start fresh")}>
              Demo · Start fresh
            </button>
          )}
          <button aria-label="Reminders" onClick={() => show("Reminders")}>
            <Bell />
          </button>
          <button
            className="avatar"
            aria-label="Settings"
            onClick={() => show("Settings")}
          >
            S
          </button>
        </div>
      </nav>
      <main>
        <header>
          <div>
            <h1>{p}</h1>
            <small>
              <CalendarDays />
              {new Date().toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </small>
          </div>
          <button
            className="primary"
            onClick={() =>
              p === "Water"
                ? drink()
                : p === "Gym"
                  ? toggle(today)
                  : p === "Study"
                    ? show("Log study")
                    : entry()
            }
          >
            <Plus />
            {p === "Water"
              ? "Log glass"
              : p === "Gym"
                ? attended
                  ? "Undo visit"
                  : "Check in"
                : p === "Study"
                  ? "Log study"
                  : "Add entry"}
          </button>
        </header>
        {msg && !modal && <p>{msg}</p>}
        <div className="grid">
          {(home || p === "Money") && balance}
          {home && (
            <section className="chart">
              <header>
                <h2>Spending</h2>
                <label>
                  <select
                    value={range}
                    onChange={(e) => period(+e.target.value)}
                  >
                    {[7, 14, 30].map((n) => (
                      <option key={n} value={n}>
                        Last {n} days
                      </option>
                    ))}
                  </select>
                  <ChevronDown />
                </label>
              </header>
              <strong>{visible(sum(bars))}</strong>
              <div className="bars">
                {bars.map(({ day, n }, i) => (
                  <div
                    key={day}
                    tabIndex="0"
                    data-tip={label(day) + " · " + visible(n)}
                  >
                    <div
                      style={{
                        height:
                          Math.max(
                            2,
                            (100 * n) / Math.max(1, ...bars.map((x) => x.n)),
                          ) + "%",
                      }}
                    />
                    <small>
                      {range === 7
                        ? new Date(day + "T12:00").toLocaleDateString("en", {
                            weekday: "short",
                          })
                        : i % Math.ceil(range / 7) === 0
                          ? +day.slice(-2)
                          : ""}
                    </small>
                  </div>
                ))}
              </div>
            </section>
          )}

          {p === "Money" && (
            <section>
              <header>
                <h2>Bank accounts</h2>
                <button onClick={() => show("Bank account")}>
                  <Plus /> Add bank
                </button>
              </header>
              {accounts.map((a) => (
                <button
                  className="row"
                  key={a.id}
                  onClick={() => show("Bank account", a)}
                >
                  <Landmark />
                  {a.name}
                  <b>{visible(bal(a))}</b>
                </button>
              ))}
              <p>Available to spend · {visible(total - reserved)}</p>
            </section>
          )}
          {(home || p === "Money") && transactions}
          {p === "Money" ? (
            <section>
              <header>
                <h2>Savings</h2>
                <button onClick={() => show("Savings goal")}>
                  <Plus /> Reserve
                </button>
              </header>
              {goals.map((g) => (
                <button
                  key={g.id}
                  className="row"
                  onClick={() => show("Savings goal", g)}
                >
                  {g.name}
                  <b>{visible(g.n)}</b>
                </button>
              ))}
              <hr />
              <button onClick={() => show("Settings")}>
                Monthly budget ·{" "}
                {d.budget ? money(d.budget - spent) + " left" : "Set budget"}
              </button>
            </section>
          ) : (
            daily
          )}
          {p === "Study" && (
            <section>
              <header>
                <h2>{timer?.name || "Sessions"}</h2>
                {timer && (
                  <button
                    onClick={() =>
                      save({
                        study: [
                          { name: timer.name, date: today, seconds: elapsed },
                          ...study,
                        ],
                        timer: null,
                      })
                    }
                  >
                    Finish & save
                  </button>
                )}
              </header>
              {timer && (
                <h2>
                  {duration(elapsed)} {elapsed % 60}s
                </h2>
              )}
              {study.map((x, i) => (
                <div className="row" key={i}>
                  {x.name} · {label(x.date)}
                  <b>
                    {duration(x.seconds)} {x.seconds % 60}s
                  </b>
                </div>
              ))}
            </section>
          )}
          {p === "Gym" && (
            <section>
              <h2>Last 28 days</h2>
              <article>
                {days(28).map((day) => (
                  <button
                    key={day}
                    title={label(day)}
                    className={gym.includes(day) ? "done" : ""}
                    onClick={() => toggle(day)}
                  >
                    {label(day)}
                  </button>
                ))}
              </article>
            </section>
          )}
          {p === "Water" && (
            <section>
              <header>
                <h2>Water reminders</h2>
                <button onClick={() => show("Reminders")}>
                  <Bell /> Settings
                </button>
              </header>
              <p>Every 2½ hours · 5 am – 8 pm</p>
              {!!count && (
                <button
                  onClick={() =>
                    save({
                      water: water.filter((_, i) => i !== water.indexOf(today)),
                    })
                  }
                >
                  <Minus /> Undo glass
                </button>
              )}
            </section>
          )}
        </div>
        <a
          href="/creator.html"
          style={{ marginTop: 24, justifyContent: "center", fontSize: 14 }}
        >
          Created by Shanmukh Reddy <ArrowUpRight />
        </a>
      </main>
      {modal && (
        <div
          className="shade"
          onMouseDown={(e) => e.target === e.currentTarget && open("")}
        >
          <section role="dialog" aria-modal="true">
            <header>
              <h2>{modal}</h2>
              <button aria-label="Close" onClick={() => open("")}>
                <X />
              </button>
            </header>
            {modal === "Reminders" ? (
              <>
                <p>5 am · 7:30 am · 10 am · 12:30 pm · 3 pm · 5:30 pm · 8 pm</p>
                <button
                  onClick={async () => {
                    if (!d.alerts && window.Notification)
                      await Notification.requestPermission().catch(() => {});
                    save({ alerts: !d.alerts });
                  }}
                >
                  {d.alerts ? "Disable" : "Enable"} open-page reminders
                </button>
                <hr />
                <a href={calendar()} download="water.ics">
                  Download daily calendar alerts
                </a>
                <p>Import into Calendar for reminders when Folio is closed.</p>
              </>
            ) : modal === "Drink water" ? (
              <button className="primary" onClick={drink}>
                Log glass
              </button>
            ) : modal === "Start fresh" ? (
              <>
                <p>Clear the demo, including any changes you made here?</p>
                <button
                  className="primary"
                  onClick={async () => {
                    await save({
                      ...blank,
                      demo: false,
                      timer: null,
                      alerts: false,
                    });
                    go("Money");
                    show("Bank account");
                  }}
                >
                  Start with my bank
                </button>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let x = Object.fromEntries(new FormData(e.target)),
                    n = Math.round(Number(x.amount) * 100),
                    record = {
                      id: edit.id || crypto.randomUUID(),
                      name: x.name?.trim(),
                      n,
                    };
                  if (x.name && !record.name) return message("Enter a name.");
                  if (modal === "Settings")
                    return save({
                      budget: n,
                      minutes: +x.minutes,
                      visits: +x.visits,
                      glasses: +x.glasses,
                    });
                  if (modal === "Start study")
                    return save({
                      timer: {
                        name: record.name,
                        start: Date.now(),
                        seconds: 0,
                      },
                    });
                  if (modal === "Log study")
                    return save({
                      study: [
                        {
                          name: record.name,
                          date: x.date,
                          seconds: x.minutes * 60,
                        },
                        ...study,
                      ],
                    });
                  let key =
                    modal === "Transaction"
                      ? "tx"
                      : modal === "Bank account"
                        ? "accounts"
                        : "goals";
                  if (key === "tx") {
                    if (type === "Transfer" && accounts.length < 2)
                      return message("Add a second bank in Money first.");
                    if (x.account === x.to)
                      return message("Choose another bank.");
                    record = {
                      ...record,
                      type,
                      date: x.date,
                      account: x.account,
                      to: x.to,
                      category: x.category || type,
                      name: record.name || x.category || type,
                    };
                  }
                  let list = [
                    record,
                    ...d[key].filter((v) => v.id !== edit.id),
                  ];
                  if (key === "tx")
                    list.sort((a, b) => b.date.localeCompare(a.date));
                  if (key === "goals" && sum(list) > total)
                    return message("Reserved savings exceed your balance.");
                  save({ [key]: list });
                }}
              >
                {modal === "Transaction" && (
                  <>
                    <div className="tabs">
                      {["Expense", "Income", "Transfer"].map((t) => (
                        <button
                          key={t}
                          type="button"
                          className={type === t ? "done" : ""}
                          onClick={() => kind(t)}
                        >
                          {t === "Income" ? "Add money" : t}
                        </button>
                      ))}
                    </div>
                    {["account", ...(type === "Transfer" ? ["to"] : [])].map(
                      (k) => (
                        <label key={k}>
                          {k === "to" ? "To" : "Account"}
                          <select
                            required
                            name={k}
                            defaultValue={
                              edit[k] || accounts[k === "to" ? 1 : 0]?.id
                            }
                          >
                            {accounts.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      ),
                    )}
                    {type === "Expense" && (
                      <label>
                        Category
                        <select name="category" defaultValue={edit.category}>
                          {Object.keys(cats).map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </>
                )}
                {modal !== "Settings" && (
                  <label>
                    {{
                      Transaction: "Note (optional)",
                      "Bank account": "Bank name",
                      "Savings goal": "Goal",
                    }[modal] || "Subject"}
                    <input
                      name="name"
                      maxLength="45"
                      required={modal !== "Transaction"}
                      defaultValue={edit.name}
                    />
                  </label>
                )}
                {!modal.toLowerCase().includes("study") && (
                  <label>
                    {{
                      Settings: "Monthly budget",
                      "Bank account": "Opening balance",
                      "Savings goal": "Reserved amount",
                    }[modal] || "Amount"}{" "}
                    (₹)
                    <input
                      required
                      type="number"
                      inputMode="decimal"
                      name="amount"
                      min={
                        ["Bank account", "Settings"].includes(modal) ? 0 : 0.01
                      }
                      max="9999999999"
                      step=".01"
                      defaultValue={
                        modal === "Settings"
                          ? d.budget / 100
                          : edit.id
                            ? edit.n / 100
                            : ""
                      }
                    />
                  </label>
                )}
                {["Transaction", "Log study"].includes(modal) && (
                  <label>
                    Date
                    <input
                      name="date"
                      type="date"
                      defaultValue={edit.date || today}
                      max={today}
                      required
                    />
                  </label>
                )}
                {(modal === "Settings"
                  ? [
                      ["minutes", "Daily study minutes"],
                      ["visits", "Weekly gym visits"],
                      ["glasses", "Daily glasses"],
                    ]
                  : modal === "Log study"
                    ? [["minutes", "Minutes"]]
                    : []
                ).map(([k, l]) => (
                  <label key={k}>
                    {l}
                    <input
                      name={k}
                      type="number"
                      min="1"
                      max={k === "visits" ? 7 : 1440}
                      required
                      defaultValue={modal === "Settings" ? d[k] : 30}
                    />
                  </label>
                ))}
                <button disabled={busy} className="primary">
                  {modal === "Start study" ? "Start timer" : "Save"}
                </button>
                {edit.id && (
                  <button
                    type="button"
                    onClick={() => {
                      let k =
                        modal === "Transaction"
                          ? "tx"
                          : modal === "Bank account"
                            ? "accounts"
                            : "goals";
                      if (
                        k === "accounts" &&
                        tx.some((t) => [t.account, t.to].includes(edit.id))
                      )
                        return message("Remove linked transactions first.");
                      if (confirm("Delete this entry?"))
                        save({ [k]: d[k].filter((x) => x.id !== edit.id) });
                    }}
                  >
                    Delete
                  </button>
                )}
                {modal === "Settings" && (
                  <>
                    <a
                      href={
                        "data:application/json," +
                        encodeURIComponent(JSON.stringify(d))
                      }
                      download="folio.json"
                    >
                      Export data
                    </a>
                    {db ? (
                      <button
                        type="button"
                        onClick={() =>
                          db.auth.signOut().then(() => location.reload())
                        }
                      >
                        Sign out
                      </button>
                    ) : (
                      <small>Saved in this browser</small>
                    )}
                  </>
                )}
              </form>
            )}
            {msg && <p>{msg}</p>}
          </section>
        </div>
      )}
    </>
  );
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
createRoot(document.getElementById("root")).render(<App />);
