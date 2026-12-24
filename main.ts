// First to pass: JSONL object filter in Node 22.
//
// The grader mounts one case at a time: the JSON Lines file is the
// only file in the input directory (/input/<id>.in, or
// MAKEFUN_INPUT_DIR locally) and the kept lines go to the matching
// file in the output directory (/output/<id>.out, or
// MAKEFUN_OUTPUT_DIR). The output file is written even when no line
// passes -- an empty file is a valid case and its answer is empty.
//
// A line passes when the whole line parses, per RFC 8259, as a single
// JSON value whose top level is an object. Passing lines are written
// byte for byte as read, in input order, each followed by one LF.
// Nothing is reformatted, reordered or re-escaped, so the program
// works on the raw bytes and only ever asks JSON.parse whether a
// line is an object; it never stringifies anything back.
//
// A line ends at an LF and nowhere else: a CR is a byte of its line
// (JSON counts it as white space, and a kept CR LF line keeps its
// CR), a lone CR or a U+2028/U+2029 does not end a line, and a last
// line with no LF after it is still a line. Splitting the buffer at
// LF bytes by hand gives exactly those lines; readline would drop
// the CR and split at lone CRs, so it is not used.
//
// Only a line whose first non-white-space byte is '{' can be a
// top-level object, where JSON white space inside a line is the
// space, the tab and the CR (LF is the separator). Every other line
// -- arrays, strings, numbers, true/false/null, blank lines, lines
// starting with a character that is not JSON white space such as a
// form feed or a no-break space -- is dropped without parsing. A
// '{'-first line is handed to JSON.parse as UTF-8 text (every file
// is valid UTF-8 and no line starts with a byte-order mark): if it
// parses, the value is necessarily an object, however deep, with
// duplicate keys, __proto__ keys, lone-surrogate escapes and
// out-of-double-range numbers all judged by the RFC grammar exactly
// as JSON.parse judges them; if it throws, the line is malformed
// and dropped. Nesting to 1,000 open arrays/objects parses fine.

const fs = require('node:fs');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inputDir)[0];
const buf = fs.readFileSync(inputDir + '/' + name);

const LF = Buffer.from([10]);
const kept = [];

// Consider buf[start..end) as one line (its LF, if any, excluded).
function consider(start, end) {
  let i = start;
  while (i < end) {
    const b = buf[i];
    if (b === 32 || b === 9 || b === 13) { // space, tab, CR
      i++;
    } else {
      break;
    }
  }
  if (i >= end || buf[i] !== 123) return; // blank, or not '{'-first
  try {
    JSON.parse(buf.toString('utf8', start, end));
  } catch {
    return; // malformed JSON
  }
  kept.push(buf.subarray(start, end), LF);
}

let lineStart = 0;
for (let i = 0; i < buf.length; i++) {
  if (buf[i] === 10) {
    consider(lineStart, i);
    lineStart = i + 1;
  }
}
// A last line with no LF after it is a line; when the file ends with
// LF (or is empty) there is no further line.
if (lineStart < buf.length) {
  consider(lineStart, buf.length);
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputDir + '/' + name.slice(0, -2) + 'out',
                 Buffer.concat(kept));
