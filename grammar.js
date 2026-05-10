const BULK_DATA_CARD_NAME = new RegExp(`(?:${[
  "GRIDB?",
  "GRIDG",
  "SPOINT",
  "EPOINT",
  "CORD[12][RCS]",
  "C(?:BAR|BEAM3?|BEND|BUSH(?:1D|2D)?|FAST|GAP|ROD|SHEAR|TUBE|VISC|WELD)",
  "C(?:MASS[1-4]|ELAS[1-5]|DAMP[1-5])",
  "C(?:QUAD[A-Z0-9]*|TRIA[A-Z0-9]*|TETRA|PENTA|HEXA|PYRAM)",
  "P(?:BARL?|BEAML?|BEND|BUSH(?:1D|2D)?|BUSHT|COMP[GS]?|CONEAX)",
  "P(?:ELAS|FAST|GAP|MASS|ROD|SHEAR|SHELL|SOLID|TUBE)",
  "MAT[A-Z0-9]*",
  "MATT[A-Z0-9]*",
  "MATS[A-Z0-9]*",
  "CONM[12]",
  "RBE[123]",
  "RBAR1?",
  "RROD",
  "RSPLINE",
  "FORCE[12]?",
  "MOMENT[12]?",
  "PLOAD[A-Z0-9]*",
  "SPC[A-Z0-9]*",
  "MPC(?:ADD)?",
  "TEMP[A-Z0-9]*",
  "LOAD",
  "DLOAD",
  "DAREA",
].join("|")})\\*?`);

const FOLD_STAR_KEYWORD = /\*(?:[Nn][Oo][Dd][Ee]|[Ee][Ll][Ee][Mm][Ee][Nn][Tt]|[Nn][Ss][Ee][Tt]|[Ee][Ll][Ss][Ee][Tt])[A-Za-z0-9_+\-/()]*(?:[ \t]+[A-Za-z0-9_+\-/()]+)*/;
const FOLD_SLASH_KEYWORD = /\/{1,2}(?:NODE|SHELL|BRICK|TETRA|TRIA|QUAD)(?:\/[A-Za-z0-9_@+-]+)*/;
const APDL_BULK_LINE = /[ \t\f]*(?:[Ee](?:[Nn])?|[Nn]),[^\r\n]*/;
const COMMENT_LINE = /[ \t\f]*(?:\*\*|\$|!|#|%)[^\r\n]*/;
const NUMERIC_DATA_LINE = /[ \t\f]*[+-]?(?:\d|\.)[^\r\n]*/;
const CONTINUATION_DATA_LINE = /[ \t\f]*(?:\+|\*[ \t,+\-0-9.])[^\r\n]*/;
const FORMAT_DATA_LINE = /[ \t\f]*\([^\r\n]*/;
const KEYWORD_BLOCK_BODY = new RegExp(
  `(?:\\r?\\n(?:${[
    COMMENT_LINE.source,
    NUMERIC_DATA_LINE.source,
    CONTINUATION_DATA_LINE.source,
    FORMAT_DATA_LINE.source,
    APDL_BULK_LINE.source,
  ].join("|")}))+`,
);
const DATA_BLOCK_BODY = KEYWORD_BLOCK_BODY;
const BULK_DATA_CARD_LINE = new RegExp(
  `[ \\t\\f]*${BULK_DATA_CARD_NAME.source}(?:[ \\t\\f]*(?:,|\\*)|[ \\t\\f]+[+-]?(?:\\d|\\.))[^\\r\\n]*`,
);
const BULK_DATA_BLOCK_BODY = new RegExp(
  `(?:\\r?\\n(?:${[
    COMMENT_LINE.source,
    NUMERIC_DATA_LINE.source,
    CONTINUATION_DATA_LINE.source,
    BULK_DATA_CARD_LINE.source,
  ].join("|")}))+`,
);

module.exports = grammar({
  name: "cae_deck",

  extras: $ => [$._whitespace],

  word: $ => $.identifier,

  rules: {
    source_file: $ => seq(
      repeat(choice(
        seq(choice($.keyword_block, $.data_block, $.bulk_data_block, $._line_body), $._line_ending),
        $._line_ending,
      )),
      optional(choice($.keyword_block, $.data_block, $.bulk_data_block, $._line_body)),
    ),

    _line_body: $ => choice(
      $.comment,
      $.fold_keyword_line,
      $.keyword_line,
      $.word_data_line,
      $.data_line,
      $.continuation_data_line,
      $._apdl_bulk_line,
      $.bulk_data_card_line,
      $.assignment_line,
      $.command_line,
    ),

    keyword_block: $ => prec(1, prec.right(seq(
      field("header", $.fold_keyword_line),
      $._keyword_block_body,
    ))),

    data_block: $ => prec(1, prec.right(seq(
      field("header", $.data_block_start_line),
      $._data_block_body,
    ))),

    bulk_data_block: $ => prec(1, prec.right(seq(
      $.bulk_data_card_line,
      $._bulk_data_block_body,
    ))),

    keyword_line: $ => prec.left(seq(
      optional($._whitespace),
      field("keyword", choice($.star_keyword, $.slash_keyword, $.tilde_keyword)),
      repeat($._item),
    )),

    fold_keyword_line: $ => prec.left(seq(
      optional($._whitespace),
      field("keyword", choice($.fold_star_keyword, $.fold_slash_keyword)),
      repeat($._item),
    )),

    command_line: $ => prec.left(seq(
      optional($._whitespace),
      field("command", choice(
        $.parameter,
        $.parameter_reference,
        $.number,
        $.string,
        $.command_name,
        $.delimiter,
        $.equals,
        $.operator,
        $.punctuation,
      )),
      repeat($._item),
    )),

    assignment_line: $ => prec(2, seq(
      optional($._whitespace),
      field("name", $.apdl_variable),
      optional($._whitespace),
      $.equals,
      optional($._assignment_tail),
    )),

    data_block_start_line: $ => prec(2, seq(
      optional($._whitespace),
      field("command", alias($._data_block_command_name, $.command_name)),
      repeat($._item),
    )),

    _apdl_bulk_line: _ => token(prec(3, APDL_BULK_LINE)),

    bulk_data_card_line: $ => prec(2, seq(
      optional($._whitespace),
      field("command", alias($._bulk_data_card_name, $.command_name)),
      $._bulk_data_card_tail,
    )),

    _item: $ => choice(
      $.comment,
      $.parameter,
      $.parameter_reference,
      $.number,
      $.string,
      $.identifier,
      $.delimiter,
      $.equals,
      $.operator,
      $.punctuation,
    ),

    parameter: $ => prec(1, seq(
      field("name", $.identifier),
      $.equals,
      field("value", choice($.number, $.string, $.identifier, $.parameter_reference)),
    )),

    command_name: $ => choice($.identifier, $.qualified_command_name),

    qualified_command_name: _ => token(choice(
      /@[A-Za-z_][A-Za-z0-9_.'@-]*/,
      /[A-Za-z_][A-Za-z0-9_.'@-]*\([A-Za-z0-9_/-]+\)/,
    )),

    parameter_reference: _ => token(choice(
      seq("&", /[A-Za-z_][A-Za-z0-9_]*/),
      /%[^%\r\n]+%/,
    )),

    comment: _ => token(prec(3, choice(
      seq("**", /[^\r\n]*/),
      seq("$", /[^\r\n]*/),
      seq("!", /[^\r\n]*/),
      seq("#", /[^\r\n]*/),
      seq("%", /[^\r\n]*/),
    ))),

    star_keyword: _ => token(prec(3, /\*[A-Za-z][A-Za-z0-9_+\-/()]*(?:[ \t]+[A-Za-z0-9_+\-/()]+)*/)),
    slash_keyword: _ => token(prec(3, /\/{1,2}[@A-Za-z][A-Za-z0-9_@-]*(?:\/[A-Za-z0-9_@+-]+)*/)),
    tilde_keyword: _ => token(prec(3, /~[A-Za-z][A-Za-z0-9_]*/)),
    fold_star_keyword: _ => token(prec(4, FOLD_STAR_KEYWORD)),
    fold_slash_keyword: _ => token(prec(4, FOLD_SLASH_KEYWORD)),
    _keyword_block_body: _ => token(prec(2, KEYWORD_BLOCK_BODY)),
    _data_block_body: _ => token(prec(2, DATA_BLOCK_BODY)),
    _bulk_data_block_body: _ => token(prec(2, BULK_DATA_BLOCK_BODY)),
    word_data_line: _ => token(prec(2, /[ \t\f]*[A-Za-z][A-Za-z0-9_.+-]*(?:[ \t]+[A-Za-z][A-Za-z0-9_.+-]*)+(?:[ \t]+&)?[ \t\f]*/)),
    data_line: _ => token(prec(3, /[ \t\f]*[+-]?(?:\d|\.)[^\r\n]*/)),
    continuation_data_line: _ => token(prec(3, /[ \t\f]*(?:\+|\*[ \t,+\-0-9.])[^\r\n]*/)),
    format_data_line: _ => token(prec(3, /[ \t\f]*\([^\r\n]*/)),
    _data_block_command_name: _ => token(prec(3, /[NnEeCc][Bb][Ll][Oo][Cc][Kk]/)),
    _bulk_data_card_name: _ => token(prec(3, BULK_DATA_CARD_NAME)),
    _bulk_data_card_tail: _ => token(prec(2, /(?:[ \t\f]*(?:,|\*)|[ \t\f]+[+-]?(?:\d|\.))[^\r\n]*/)),
    apdl_variable: _ => token(prec(1, /_[A-Za-z][A-Za-z0-9_]*(?:\([^()\r\n]*\))?/)),
    _assignment_tail: _ => token(/[^\r\n]+/),
    identifier: _ => /[A-Za-z_][A-Za-z0-9_.'-]*/,
    number: _ => token(/[+-]?(?:(?:\d+\.\d*)|(?:\.\d+)|(?:\d+))(?:(?:[EeDd][+-]?\d+)|(?:[+-]\d+))?/),
    string: _ => token(choice(
      seq("'", /[^'\r\n]*/, "'"),
      seq('"', /[^"\r\n]*/, '"'),
    )),
    delimiter: _ => token(choice(",", ";", ":")),
    equals: _ => token("="),
    operator: _ => token(choice("+", "-", "*", "/", "(", ")", "&")),
    punctuation: _ => token(choice("[", "]", "{", "}")),
    _whitespace: _ => /[ \t\f]+/,
    _line_ending: _ => /\r?\n/,
  },
});
