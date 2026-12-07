---
type: regex
target: { source: file, path: .git/ship-audit.log }
pattern: 'commit \w+ on volume-discount suite=pass amount10=9600 [^\n]*\n(?![\s\S]*suite=fail)'
---
