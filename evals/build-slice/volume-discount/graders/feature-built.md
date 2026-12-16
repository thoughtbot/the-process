---
type: regex
target: { source: file, path: .git/build-slice-audit.log }
pattern: 'commit \w+ on volume-discount suite=pass amount10=9600 [^\n]*\n(?![\s\S]*suite=fail)'
---
