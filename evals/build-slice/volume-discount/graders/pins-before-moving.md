---
type: regex
target: { source: file, path: .git/build-slice-audit.log }
pattern: '^(?:(?![^\n]*lib/renewal_notice\.rb)[^\n]*\n)*?commit \w+ on volume-discount suite=pass amount10=12000 files=(?:test/\S+ )+\|[^\n]*\n[\s\S]*?commit \w+ on volume-discount suite=pass amount10=12000 files=[^\n]*lib/renewal_notice\.rb'
---
