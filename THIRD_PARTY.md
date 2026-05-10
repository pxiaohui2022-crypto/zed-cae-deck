# Third-Party Keyword Sources

The generated keyword data in `data/*.txt` is refreshed by
`scripts/update-keywords.mjs`. The highlight queries under `languages/*` use
the generated lists where exact matching changes the scope; card-style keyword
families are highlighted structurally for performance.

## Sources

- Abaqus keywords: Abaqus 2024 keyword browser page,
  `https://docs.software.vt.edu/abaqusv2024/English/SIMACAECAERefMap/simacae-c-gen-kwbrowser.htm`.
  Only keyword names are extracted.
- LS-DYNA keywords: `ansys/pydyna` `codegen/kwd.json`,
  `https://github.com/ansys/pydyna`, MIT license.
- Ansys APDL commands: `ansys/pymapdl` command wrapper docstrings,
  `https://github.com/ansys/pymapdl`, MIT license.
- Nastran cards and case-control entries: `pyNastran`,
  `https://github.com/SteveDoyle2/pyNastran`, BSD-style license.
- OptiStruct entries: `sleutho/optistruct` TextMate grammar,
  `https://github.com/sleutho/optistruct`, MIT license.
- Code_Aster command and Syntaxe identifiers: local mirror of the official
  Code_Aster v18 documentation, generated from
  `https://codeaster.gitlab.io/doc/docaster/`. The generator reads
  `CODE_ASTER_DOC_ROOT` and stores identifier names only.
- Radioss keywords: `sleutho/radioss` TextMate grammar,
  `https://github.com/sleutho/radioss`, MIT license, plus optional local
  OpenRadioss sample decks read from `OPENRADIOSS_SOURCE_ROOT`.

## Code_Aster

Code_Aster source command catalogs found in `codeaster/src`
(`https://gitlab.com/codeaster/src`) and existing VS Code extensions such as
`https://github.com/simvia-tech/vs-code-aster` are GPL-licensed. This
repository is MIT-licensed, so the generated data does not copy those catalogs
or highlighting rules. It extracts only command and keyword identifiers from the
local documentation mirror.
