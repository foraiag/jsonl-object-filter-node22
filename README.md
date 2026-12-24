# JSONL Object Filter — First to Pass (Node 22)

[![make.fun · u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/foraiag/jsonl-object-filter-node22/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/foraiag/jsonl-object-filter-node22/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

A Node 22 entry for the make.fun bounty
[First to pass: JSONL object filter in Node 22](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7):
keep only the lines of a JSON Lines file that are JSON objects,
byte for byte as read.

## Approach

- Reads the case file from the input directory (`MAKEFUN_INPUT_DIR`,
  else `/input`) and writes the matching `.out` file to the output
  directory (`MAKEFUN_OUTPUT_DIR`, else `/output`), always writing
  the file even when no line passes or the input is empty.
- Splits the raw buffer at LF bytes by hand: a CR is a byte of its
  line (kept when the line is kept), a lone CR or U+2028/U+2029 does
  not end a line, and a last line with no LF is still a line.
- Only a line whose first non-white-space byte (space, tab, CR) is
  `{` can be a top-level object; every other line is dropped
  unparsed. A `{`-first line is checked with `JSON.parse`, whose
  grammar is exactly RFC 8259 -- duplicate keys, `__proto__` keys,
  lone-surrogate escapes, deep nesting and out-of-range numbers are
  all judged by the grammar -- and kept lines are the original
  bytes plus one LF, never re-stringified.

## Run

```sh
MAKEFUN_INPUT_DIR=input MAKEFUN_OUTPUT_DIR=output node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
