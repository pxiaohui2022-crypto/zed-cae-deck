# CAE Deck

Zed language extension for syntax highlighting common CAE solver deck files.

Supported language entries:

- Abaqus Input: `.inp`
- Ansys APDL / CDB: `.cdb`, `.mac`, `.ans`
- Nastran Bulk Data: `.bdf`, `.nas`, `.dat`
- OptiStruct Bulk Data: `.fem`
- LS-DYNA Keyword: `.k`, `.key`, `.dyn`
- Code_Aster: `.comm`, `.mail`, `.export`

The first parser is intentionally shared and lightweight. It highlights comments,
solver keyword cards, APDL slash/star commands, parameter assignments, strings,
numbers, delimiters, and operators across the fixed-field and comma-delimited
deck styles.

## Local Development

1. Generate the parser:

   ```sh
   npm install
   npm run generate
   ```

2. In Zed, run `zed: install dev extension` and choose this directory.
   Zed requires Rust installed via rustup when loading dev extensions.

3. Open one of the files under `examples/` or a solver deck from your project.

When publishing, replace the `file://` URLs in `extension.toml` and
`tree-sitter.json` with the final GitHub repository URL and pin `rev` to a
commit SHA.
