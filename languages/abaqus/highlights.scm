(comment) @comment

[
  (star_keyword)
  (slash_keyword)
] @keyword

(parameter
  name: (identifier) @property)

(parameter
  value: (number) @number)

(parameter
  value: (string) @string)

(parameter
  value: (identifier) @variable)

(command_line
  (identifier) @function)

(keyword_line
  (identifier) @variable)

(command_line
  (number) @number)

(command_line
  (string) @string)

(keyword_line
  (number) @number)

(keyword_line
  (string) @string)

(delimiter) @punctuation.delimiter
(operator) @operator
(punctuation) @punctuation.bracket
