// drama-houseplant - make.fun entry for
// u-adzinsyariif-drama-queen-houseplant-8e43dba3.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-140
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (revision 2):
// v1 "You promised to water me every Sunday, and now I am writing my
// will in dust on the windowsill." - the will-in-dust image is vivid,
// but the neglect is soft (a missed promise, no stakes) and the voice
// is a sad note rather than a drama queen's accusation.
// v2 "Day 23, no water, and you just told your date I'm 'so easy to
// care for' - I'm not easy. I'm dying quietly so you can keep lying."
// - much stronger: an exact day count, the owner caught lying to a
// date, wounded dignity ("I'm not easy"), and a turn at the end (the
// plant dying quietly so the owner's lie survives). Still a touch
// clipped: "Day 23, no water" reads like a log entry, not a rant.
// v3 (final): "Day 23 without water" states the neglect in full words
// and lets the line run as one breathless rant, and the comma after
// "I'm not easy" keeps the accusation rolling into the closing turn
// instead of stopping it with a period. Same accusation, same turn,
// stronger voice.
const ENTRY = "Day 23 without water, and you just told your date I'm 'so easy to care for' - I'm not easy, I'm dying quietly so you can keep lying.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Reject any
// hidden control character so the sealed scorer sees exactly what the
// judge reads, and keep the byte size equal to the character count: the
// entry uses a plain hyphen instead of an em dash, so no multi-byte
// character can inflate the size.
if (ENTRY.length < 1 || ENTRY.length > 140 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 140`);
}
// The judge reads the line exactly as written, so a leading/trailing
// space or a double space would read as sloppiness and waste cap.
// Reject both.
if (ENTRY !== ENTRY.trim()) {
  throw new Error('entry has leading or trailing whitespace');
}
if (/  /.test(ENTRY)) {
  throw new Error('entry contains a double space');
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
// Printable-ASCII-only guard: reject anything outside 0x20-0x7E so
// bytes always equal characters and no multi-byte character can ever
// inflate the size past the cap.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
if (Buffer.byteLength(ENTRY, 'utf8') > 140) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 140 characters`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (no encoding) so a UTF-8 decoding difference can
// never hide a mismatch.
const roundTrip = readFileSync(target);
if (roundTrip.length !== Buffer.byteLength(ENTRY, 'utf8') || !roundTrip.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
