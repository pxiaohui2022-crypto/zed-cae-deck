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
      field("keyword", choice($.star_keyword, $.slash_keyword)),
      repeat($._item),
    ),

    command_line: $ => seq(
      optional($.whitespace),
      choice(
        $.parameter,
        $.number,
        $.string,
        $.identifier,
        $.delimiter,
        $.operator,
        $.punctuation,
      ),
      repeat($._item),
    ),

    _item: $ => choice(
      $.whitespace,
      $.comment,
      $.parameter,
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

    comment: _ => token(choice(
      seq("**", /[^\r\n]*/),
      seq("$", /[^\r\n]*/),
      seq("!", /[^\r\n]*/),
      seq("#", /[^\r\n]*/),
      seq("%", /[^\r\n]*/),
    )),

    star_keyword: _ => token(/\*[A-Za-z][A-Za-z0-9_+\-]*/),
    slash_keyword: _ => token(/\/[A-Za-z][A-Za-z0-9_]*/),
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
