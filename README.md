# CAE Deck

Zed language extension for syntax highlighting common CAE solver deck files.

Supported language entries:

- Abaqus Input: `.inp`
- Ansys APDL / CDB: `.cdb`, `.mac`, `.ans`, `.dat`
- Nastran Bulk Data: `.bdf`, `.nas`, `.dat`
- OptiStruct Bulk Data: `.fem`
- LS-DYNA Keyword: `.k`, `.key`, `.dyn`
- Code_Aster: `.comm`, `.mail`, `.export`
- Radioss: `.rad`

The parser is intentionally shared and lightweight. Card-style keyword families
such as `*...`, `/...`, and `~...` are highlighted structurally to keep large
decks responsive, while exact command lists are used where they change the
scope, such as Nastran/OptiStruct command names and Code_Aster calls. APDL
commands use line-start structural highlighting so generated lowercase command
blocks stay fast. The extension highlights comments, solver keyword cards,
parameter assignments, strings, numbers, delimiters, operators, and LS-DYNA
parameter references across fixed-field and comma-delimited deck styles.

Large generated data blocks are parsed through lightweight paths instead of
highlighting every numeric field. Pure numeric rows cover Abaqus, LS-DYNA,
Radioss, APDL `NBLOCK`/`EBLOCK`, and similar tabular sections. Nastran and
OptiStruct bulk cards keep the first card name visible while consecutive bulk
tails are hidden as one block, and APDL `n,`, `e,`, and `en,` rows still use the
full-line fast path. Zed folding is enabled for large keyword, data, and bulk
blocks so node/element tables can be collapsed without parsing every field into
the visible syntax tree.

Both Ansys APDL and Nastran register `.dat` because the extension should keep
that shared suffix available for either solver. Use Zed's language selector if a
specific `.dat` deck opens under the other solver entry.

Generated keyword coverage:

- Abaqus: 590 keywords from the Abaqus 2024 keyword browser.
- Ansys APDL / CDB: 1428 commands from PyMAPDL command wrappers.
- Nastran: 706 bulk-data and case-control entries from pyNastran.
- OptiStruct: 625 entries from the OptiStruct TextMate grammar.
- LS-DYNA: 3168 keywords from PyDYNA `kwd.json`.
- Code_Aster: 250 commands and 5941 Syntaxe identifiers from the local
  Code_Aster v18 documentation mirror.
- Radioss: 785 keywords from the `sleutho.radioss` TextMate grammar plus
  optional OpenRadioss sample decks.

See `THIRD_PARTY.md` for source attribution and license notes.

## Local Development

1. Install dependencies and generate the parser:

   ```sh
   npm install
   npm run generate
   ```

2. Refresh generated keyword lists and highlight queries when upstream solver
   data changes:

   ```sh
   CAE_KEYWORD_SOURCE_ROOT=/tmp/cae-keyword-sources \
   CODE_ASTER_DOC_ROOT=/home/oem/codeaster-doc \
   RADIOSS_VSCODE_EXTENSION_ROOT=/home/oem/.vscode/extensions/sleutho.radioss-0.1.0 \
   OPENRADIOSS_SOURCE_ROOT=/path/to/OpenRadioss \
   RADIOSS_SAMPLE_ROOT=/path/to/local/radioss/decks \
   npm run update:keywords
   npm run generate
   ```

   The source root should contain the checked-out upstream repositories listed
   in `THIRD_PARTY.md`. `CODE_ASTER_DOC_ROOT` should point at a local
   Code_Aster documentation mirror with `INDEX.md` and `markdown/u/`.
   `RADIOSS_SAMPLE_ROOT` is optional and only adds keyword spellings observed in
   local `.rad` or `.inc` decks.

3. Verify the grammar and example highlighting:

   ```sh
   npx tree-sitter test
   npm run parse:examples
   npx tree-sitter build
   npx tree-sitter query languages/abaqus/highlights.scm examples/abaqus.inp
   ```

4. In Zed, run `zed: install dev extension` and choose this directory.
   Zed requires Rust installed via rustup when loading dev extensions.

5. Open one of the files under `examples/` or a solver deck from your project.

When publishing, replace the `file://` URLs in `extension.toml` and
`tree-sitter.json` with the final GitHub repository URL and pin `rev` to a
commit SHA.
