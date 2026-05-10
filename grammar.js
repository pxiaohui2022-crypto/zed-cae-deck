module.exports = grammar({
  name: "cae_deck",

  extras: $ => [],

  word: $ => $.identifier,

  rules: {
    source_file: $ => seq(
      repeat(choice(
        seq($._line_body, $.line_ending),
        $.line_ending,
      )),
      optional($._line_body),
    ),

    _line_body: $ => choice(
      $.comment,
      $.keyword_line,
      $.command_line,
      $.whitespace,
    ),

    keyword_line: $ => seq(
      optional($.whitespace),
      field("keyword", choice($.star_keyword, $.slash_keyword, $.tilde_keyword)),
      repeat($._item),
    ),

    command_line: $ => seq(
      optional($.whitespace),
      field("command", choice(
        $.parameter,
        $.parameter_reference,
        $.number,
        $.string,
        $.command_name,
        $.delimiter,
        $.operator,
        $.punctuation,
      )),
      repeat($._item),
    ),

    _item: $ => choice(
      $.whitespace,
      $.comment,
      $.parameter,
      $.parameter_reference,
      $.number,
      $.string,
      $.identifier,
      $.delimiter,
      $.operator,
      $.punctuation,
    ),

    parameter: $ => seq(
      field("name", $.identifier),
      "=",
      field("value", choice($.number, $.string, $.identifier)),
    ),

    command_name: $ => choice($.identifier, $.qualified_command_name),

    qualified_command_name: _ => token(choice(
      /@[A-Za-z_][A-Za-z0-9_.'@-]*/,
      /[A-Za-z_][A-Za-z0-9_.'@-]*\([A-Za-z0-9_/-]+\)/,
    )),

    parameter_reference: _ => token(seq("&", /[A-Za-z_][A-Za-z0-9_]*/)),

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
    identifier: _ => /[A-Za-z_][A-Za-z0-9_.'-]*/,
    number: _ => token(/[+-]?(?:(?:\d+\.\d*)|(?:\.\d+)|(?:\d+))(?:(?:[EeDd][+-]?\d+)|(?:[+-]\d+))?/),
    string: _ => token(choice(
      seq("'", /[^'\r\n]*/, "'"),
      seq('"', /[^"\r\n]*/, '"'),
    )),
    delimiter: _ => token(choice(",", ";", ":")),
    operator: _ => token(choice("=", "+", "-", "*", "/", "(", ")")),
    punctuation: _ => token(choice("[", "]", "{", "}")),
    whitespace: _ => /[ \t\f]+/,
    line_ending: _ => /\r?\n/,
  },
});
