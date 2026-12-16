---
type: regex
target: { source: file, path: .git/build-slice-audit.log }
pattern: 'commit (\w{40}) on volume-discount suite=pass amount10=12000 files=[^\n]*lib/\S+ [^\n]*\n(?:[^\n]*\n)*?commit \w+ on volume-discount suite=pass amount10=9600 [\s\S]*push refs/heads/volume-discount-prep \1\n'
---
