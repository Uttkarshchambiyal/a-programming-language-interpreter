# Interpreter walkthrough

This guide explains the current implementation of [A Programming Language Interpreter](../README.md). It is a small JavaScript-like language implemented in JavaScript, with a working path from source text to evaluated variable bindings.

## Start with a complete program

```js
let score = 2 + 3;
let total = score * 4;
```

The first declaration binds `score` to `5`. The second reads that binding, multiplies it by `4`, and binds `total` to `20`.

From the repository root, run the [sample runner](../a-programming-language-interpreter/run.js):

```bash
node a-programming-language-interpreter/run.js
```

The runner's `source` string and selected `env.get(...)` name determine its output. Edit both when changing the example. The program above is also available as a complete copyable module example in the [README](../README.md#run-your-first-program).

## 1. Source text becomes tokens

[`Lexer`](../a-programming-language-interpreter/lexer.js) tracks the source string, character position, current line, and collected tokens. `peek()` looks at the next character; `advance()` consumes it. Dedicated methods read numbers, words, and double-quoted strings.

```js
const { Lexer } = require('./a-programming-language-interpreter/lexer.js');
const tokens = new Lexer('let score = 42;').tokenize();
console.table(tokens);
```

Each token has three fields:

```js
{ type: 'NUMBER', value: 42, line: 1 }
```

An `EOF` token ends the stream. Try the existing helper with `node docs/lexer-demo.cjs`.

The lexer recognizes more symbols than the parser accepts. A token for a comparison, boolean, or brace does not provide an executable language feature by itself. Some keyword and equality token types are still missing from `TokenType`.

## 2. Tokens become a syntax tree

[`Parser`](../a-programming-language-interpreter/parser.js) walks the token array with its own cursor. `expect(type)` consumes a matching token or throws an error.

Its current grammar can be summarized as follows:

```text
program        = declaration* EOF ;
declaration    = "let" IDENTIFIER "=" expression ";" ;
expression     = multiplication (("+" | "-") multiplication)* ;
multiplication = primary (("*" | "/") primary)* ;
primary        = NUMBER | STRING | IDENTIFIER | "(" expression ")" ;
```

`STRING` is part of parsing, but string evaluation is still missing. Every top-level statement must be a `let` declaration, with an initializer and a semicolon.

For `let score = 2 + 3;`, the AST is:

```json
{
  "type": "Program",
  "body": [
    {
      "type": "LetDeclaration",
      "name": "score",
      "initializer": {
        "type": "BinaryExpression",
        "left": { "type": "NumberLiteral", "value": 2 },
        "operator": "+",
        "right": { "type": "NumberLiteral", "value": 3 }
      }
    }
  ]
}
```

To inspect any parsed program:

```js
const { Parser } = require('./a-programming-language-interpreter/parser.js');
const program = new Parser(tokens).parseProgram();
console.log(JSON.stringify(program, null, 2));
```

These snippets build on the lexer example above. Run them together in a Node.js script at the repository root, or use the complete example in the README.

### Why precedence works

`parseExpression()` delegates to `parseMultiplication()` before consuming `+` or `-`. `parseMultiplication()` consumes `*` and `/` over primary expressions. Parentheses call back into expression parsing.

Consequently:

| Expression inside a declaration | Result |
| --- | --- |
| `2 + 3 * 4` | `14` |
| `(2 + 3) * 4` | `20` |
| `10 - 3 - 2` | `5` |
| `8 / 2 / 2` | `2` |
| `7 / 2` | `3.5` |
| `0 - 3` | `-3` |

Literal input is limited to integers, even though arithmetic can produce fractions or negative values.

## 3. The syntax tree becomes values

[`evaluate(node, env)`](../a-programming-language-interpreter/interpreter.js) recursively handles five node types:

| Node | Evaluation |
| --- | --- |
| `NumberLiteral` | Return its numeric value. |
| `BinaryExpression` | Evaluate both operands and apply `+`, `-`, `*`, or `/`. |
| `Identifier` | Look up the name in the environment; throw if missing. |
| `LetDeclaration` | Evaluate its initializer, store the name/value pair, and return the value. |
| `Program` | Evaluate declarations in order and return the environment. |

The default environment is a new JavaScript `Map`. A caller may supply a map to seed or reuse bindings:

```js
const { Lexer } = require('./a-programming-language-interpreter/lexer.js');
const { Parser } = require('./a-programming-language-interpreter/parser.js');
const { evaluate } = require('./a-programming-language-interpreter/interpreter.js');

const env = new Map([['base', 10]]);
const tokens = new Lexer('let total = base * 2;').tokenize();
const program = new Parser(tokens).parseProgram();
const result = evaluate(program, env);

console.log(result.get('total')); // 20
console.log(result === env);      // true
```

This is a flat binding store. There is no parent environment, block scope, or closure implementation. A second declaration of the same name replaces the first binding.

## Errors and boundaries

| Input | Current outcome |
| --- | --- |
| `let result = missing + 1;` | `Undefined variable: missing` |
| `let result = 2` | `Expected SEMICOLON but got EOF` |
| `let result = (2 + 3;` | `Expected RPAREN but got SEMICOLON` |
| `let result = "hello";` | Parses, then throws `Cannot evaluate node: StringLiteral` |
| `let result = true;` | Parser rejects the `BOOLEAN` token |
| `2 + 3;` | Parser expects a `LET` token |
| `let result = -3;` | Parser rejects unary `MINUS` |

Unknown characters may be skipped silently by the lexer, so a successful run does not establish that all input was valid. Decimal literals, comments, string escapes, robust string errors, comparison evaluation, control flow, and functions remain unfinished. See the [README limitations](../README.md#current-limitations) for the full current boundary.

## Module reference

All three modules use CommonJS and can be loaded directly by path:

| Module | Export | Main operation |
| --- | --- | --- |
| `lexer.js` | `Lexer` | `new Lexer(source).tokenize()` returns tokens. |
| `parser.js` | `Parser` | `new Parser(tokens).parseProgram()` returns a `Program` AST. |
| `interpreter.js` | `evaluate` | `evaluate(program, optionalMap)` returns the environment. |

There is no package-level entry point. `TokenType`, `Token`, and the AST-constructor object are internal implementation details rather than exported APIs.

## Documentation and artwork

The [README](../README.md) contains setup, supported features, verification commands, the roadmap, and animation-regeneration instructions. The [renderer](../scripts/render_readme.py) generates the animated console and [still image](../assets/readme/console-still.png); all essential instructions are also available as Markdown text.

[`CLAUDE.md`](../a-programming-language-interpreter/CLAUDE.md) is a broader learning plan. Its proposed layout and future features should not be read as the current implementation.
