module.exports = grammar({
  name: "cae_deck",

  extras: $ => [],

  word: $ => $.identifier,

  rules: {
    source_file: $ => seq(
      repeat(choice(
        seq($._line_body, $._line_ending),
        $._line_ending,
      )),
      optional($._line_body),
    ),

    _line_body: $ => choice(
      $.comment,
      $.keyword_line,
      $._data_line,
      $._bulk_command_line,
      $.assignment_line,
      $.command_line,
      $._whitespace,
    ),

    keyword_line: $ => seq(
      optional($._whitespace),
      field("keyword", choice($.star_keyword, $.slash_keyword, $.tilde_keyword)),
      repeat($._item),
    ),

    command_line: $ => seq(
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
    ),

    assignment_line: $ => prec(2, seq(
      optional($._whitespace),
      field("name", $.apdl_variable),
      optional($._whitespace),
      $.equals,
      optional($._assignment_tail),
    )),

    _bulk_command_line: $ => seq(
      optional($._whitespace),
      $._bulk_command_name,
      $._bulk_data_tail,
    ),

    _item: $ => choice(
      $._whitespace,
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

    comment: _ => token(choice(
      seq("**", /[^\r\n]*/),
      seq("$", /[^\r\n]*/),
      seq("!", /[^\r\n]*/),
      seq("#", /[^\r\n]*/),
      seq("%", /[^\r\n]*/),
    )),

    star_keyword: _ => token(/\*[A-Za-z][A-Za-z0-9_+\-/()]*(?:[ \t]+[A-Za-z0-9_+\-/()]+)*/),
    slash_keyword: _ => token(/\/{1,2}[@A-Za-z][A-Za-z0-9_@-]*(?:\/[A-Za-z0-9_@+-]+)*/),
    tilde_keyword: _ => token(/~[A-Za-z][A-Za-z0-9_]*/),
    _data_line: _ => token(/[ \t\f]*[+-]?(?:\d|\.)[^\r\n]*/),
    _bulk_command_name: _ => token(/[Ee](?:[Nn])?|[Nn]/),
    _bulk_data_tail: _ => token(/,[^\r\n]*/),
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
