/**
 * Refreshes src/content/iss.json with the International Space Station's
 * latest two-line element set from CelesTrak.
 *
 *   npm run update:iss
 *
 * It runs before each deploy (see .github/workflows/deploy.yml) so the live
 * ISS tracker stays accurate. This is the ONLY network request the tracker
 * ever causes, and it happens at build time on the build machine: visitors'
 * browsers fetch nothing.
 *
 * Safe by construction: the response is only accepted if it is exactly a
 * well-formed element set for catalogue number 25544 with valid checksums.
 * Anything else (an error page, a redirect, garbage) is ignored, the
 * committed file is left alone, and the script still exits 0 so a CelesTrak
 * outage can never break a deploy.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("../src/content/iss.json", import.meta.url));
const URL_TLE = "https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE";

function checksumOk(line) {
  let sum = 0;
  for (const ch of line.slice(0, 68)) sum += ch === "-" ? 1 : /\d/.test(ch) ? Number(ch) : 0;
  return sum % 10 === Number(line[68]);
}

const LINE = /^[12] 25544[ U][ 0-9A-Z.+-]{60}[0-9]$/;

try {
  const res = await fetch(URL_TLE, { signal: AbortSignal.timeout(15_000), headers: { "User-Agent": "portfolio-build (ISS elements refresh)" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const lines = (await res.text()).split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean);
  const line1 = lines.find((l) => l.startsWith("1 25544"));
  const line2 = lines.find((l) => l.startsWith("2 25544"));
  if (!line1 || !line2 || line1.length !== 69 || line2.length !== 69) throw new Error("no element set in the response");
  if (!LINE.test(line1) || !LINE.test(line2)) throw new Error("unexpected characters in the element set");
  if (!checksumOk(line1) || !checksumOk(line2)) throw new Error("checksum mismatch");

  const current = JSON.parse(readFileSync(FILE, "utf8"));
  if (current.line1 === line1 && current.line2 === line2) {
    console.log("ISS elements already up to date.");
  } else {
    const next = { ...current, line1, line2, fetched: new Date().toISOString().slice(0, 10) };
    writeFileSync(FILE, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`ISS elements updated (epoch day ${line1.slice(18, 32).trim()}).`);
  }
} catch (err) {
  console.warn(`Could not refresh the ISS elements (${err.message}); keeping the committed ones.`);
}
