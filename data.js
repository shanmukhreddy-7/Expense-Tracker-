import { createClient } from "@supabase/supabase-js";
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } =
  import.meta.env;
export const db = url && key ? createClient(url, key) : null;
export const date = (offset = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const blank = {
  accounts: [],
  tx: [],
  gym: [],
  water: [],
  study: [],
  goals: [],
  budget: 0,
  minutes: 180,
  visits: 5,
  glasses: 8,
};
export function demo() {
  let tx = [
    ["Lunch", 320, "Food", 0],
    ["Uber", 185, "Travel", 0],
    ["Salary", 25000, "Income", 1],
    ["Groceries", 840, "Shopping", 1],
    ["Coffee", 170, "Food", 2],
    ["Books", 400, "Study", 2],
    ["Dinner", 1250, "Food", 3],
    ["Metro", 280, "Travel", 4],
    ["Shoes", 970, "Shopping", 5],
    ["Lunch", 460, "Food", 6],
  ].map(([name, n, category, i], id) => ({
    name,
    n: n * 100,
    category,
    date: date(-i),
    id: String(id),
    account: "a",
    type: category === "Income" ? "Income" : "Expense",
  }));
  return {
    ...blank,
    demo: true,
    accounts: [
      { id: "a", name: "HDFC Bank", n: 1637500 },
      { id: "b", name: "SBI", n: 1200000 },
    ],
    goals: [{ name: "Emergency fund", n: 1000000, id: "c" }],
    tx,
    study: [{ date: date(), name: "Mathematics", seconds: 5400 }],
    gym: [date(-1), date(-3), date(-5)],
    water: Array(5).fill(date()),
    budget: 1500000,
  };
}
export const slots = ["0500", "0730", "1000", "1230", "1500", "1730", "2000"];
export function calendar() {
  let lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Folio//Water//EN"];
  for (let t of slots)
    lines.push(
      "BEGIN:VEVENT",
      "UID:folio-water-" + t + "@folio.local",
      "DTSTAMP:" +
        new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) +
        "Z",
      "DTSTART:" + date().replaceAll("-", "") + "T" + t + "00",
      "DURATION:PT1M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:Drink water",
      "BEGIN:VALARM",
      "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Drink water",
      "END:VALARM",
      "END:VEVENT",
    );
  return (
    "data:text/calendar;charset=utf-8," +
    encodeURIComponent([...lines, "END:VCALENDAR", ""].join("\r\n"))
  );
}
