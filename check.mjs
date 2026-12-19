import { chromium } from "playwright";
const b = await chromium.launch(),
  p = await b.newPage({ viewport: { width: 1320, height: 930 } });
p.setDefaultTimeout(2200);
p.on("pageerror", console.error);
await p.goto("http://localhost:4173");
await p.waitForSelector(".grid");
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: "/tmp/web.png" });
await p.setViewportSize({ width: 390, height: 844 });
await p.screenshot({ path: "/tmp/mobile.png" });
const click = (t) => p.getByText(t, { exact: true }).first().click(),
  fill = (k, v) => p.locator("[name=" + k + "]").fill(v);
for (let t of ["Add money", "Expense", "Transfer"]) {
  await click("Add entry");
  await click(t);
  await fill("amount", "120.50");
  await click("Save");
  console.log(await p.locator(".top h1").innerText());
}
await click("Money");
console.log(await p.locator("section").nth(1).innerText());

await p.locator(".row").filter({ hasText: "Transfer" }).first().click();
await fill("amount", "100");
await click("Save");
await p.reload();
await click("Money");
console.log(await p.locator("section").nth(1).innerText());
await click("Demo · Start fresh");
await click("Start with my bank");
await fill("name", "My bank");
await fill("amount", "10000");
await click("Save");
await click("Reserve");
await fill("name", "Trip");
await fill("amount", "3000");
await click("Save");
await p.getByText("Available to spend · ₹7,000").waitFor();
await click("Study");
await p.getByLabel("Study action").click();
await fill("name", "Math");
await click("Start timer");
await p.reload();
await click("Study");
await click("Finish & save");
await click("Gym");
await click("Check in");
await click("Undo visit");
await click("Water");
await click("Log glass");
await click("Undo glass");
await b.close();
