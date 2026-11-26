# A Programming Language Interpreter

**A small interpreter, built from scratch in JavaScript to learn how programming languages work.**

Turn source text into tokens, build an abstract syntax tree, and evaluate a program with variable bindings. The current implementation runs a small JavaScript-like language with `let` declarations, numeric arithmetic, parentheses, and references to earlier variables.

<p align="center">
  <a href="docs/GUIDE.md" title="Explore the interpreter walkthrough">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/console-still.png" />
      <img src="assets/readme/console.gif" width="540" alt="Animated monochrome language lab console. Lexer in progress; parser and evaluator working for let declarations and arithmetic; variable bindings use a flat Map. Run node run.js from the implementation directory. Open the image for the text walkthrough." />
    </picture>
  </a>
</p>

Built by [Uttkarsh Chambiyal](https://github.com/Uttkarshchambiyal). This is an ongoing learning project; the supported language is intentionally small.

## Quick start

You need **Git and Node.js**. There are no npm dependencies or installation steps. The documented examples were checked with Node.js v24.13.0.

```bash
git clone https://github.com/Uttkarshchambiyal/a-programming-language-interpreter.git
cd a-programming-language-interpreter
node a-programming-language-interpreter/run.js
```

The outer directory is the repository; the inner `a-programming-language-interpreter/` directory contains the JavaScript implementation.

The runner reads a source string declared inside `run.js`, tokenizes it, parses it, evaluates it, and prints a selected variable. To try another program, edit its `source` string and the variable passed to `env.get(...)`. It does not currently accept a filename or command-line source input.

## Run your first program

From the repository root, run this complete example:

```bash
node <<'JS'
const { Lexer } = require('./a-programming-language-interpreter/lexer.js');
const { Parser } = require('./a-programming-language-interpreter/parser.js');
const { evaluate } = require('./a-programming-language-interpreter/interpreter.js');

const source = 'let score = 2 + 3; let total = score * 4;';
const tokens = new Lexer(source).tokenize();
const program = new Parser(tokens).parseProgram();
const env = evaluate(program);

console.log(env.get('total')); // 20
JS
```

The source being interpreted is:

```js
let score = 2 + 3;
let total = score * 4;
```

`score` becomes `5`; `total` becomes `20`. The `console.log` above runs in Node.js around the interpreter. Function calls such as `console.log(...)` are not part of the interpreted language yet.

## What works today

| Feature | Current behavior |
| --- | --- |
| Integer literals | Digit sequences such as `0`, `42`, and `334` |
| Arithmetic | Binary `+`, `-`, `*`, and `/` |
| Operator precedence | Multiplication and division before addition and subtraction |
| Parentheses | Group expressions, for example `(2 + 3) * 4` |
| Variable declarations | `let name = expression;` with a required initializer and semicolon |
| Variable references | Read previously declared names from the environment |
| Multiple statements | Evaluate consecutive `let` declarations in order |
| Environment | Store bindings in a JavaScript `Map` returned by `evaluate(program)` |
| Undefined variables | Throw an error such as `Undefined variable: missing` |

The lexer recognizes additional token categories, but recognition alone does not mean the parser and evaluator support them. Double-quoted strings, for example, can become AST nodes but cannot yet be evaluated.

## How it works

```text
Source string
     |
     v
   Lexer  ------>  Tokens
                      |
                      v
                    Parser  ------>  Abstract syntax tree
                                             |
                                             v
                                          Evaluator
                                             |
                                             v
                                    Map of variable bindings
```

1. **Lexing:** [`lexer.js`](a-programming-language-interpreter/lexer.js) scans characters into tokens containing `type`, `value`, and `line`. An `EOF` token marks the end.
2. **Parsing:** [`parser.js`](a-programming-language-interpreter/parser.js) groups tokens into a `Program` containing `LetDeclaration` nodes. Expressions become `BinaryExpression`, `NumberLiteral`, `StringLiteral`, and `Identifier` nodes.
3. **Evaluation:** [`interpreter.js`](a-programming-language-interpreter/interpreter.js) walks supported AST nodes recursively, computes values, and stores declarations in an environment.
4. **Running:** [`run.js`](a-programming-language-interpreter/run.js) connects the stages and prints a selected result.

The parser uses recursive descent. Its expression layers encode precedence:

```text
parseExpression()       + and -
  parseMultiplication() * and /
    parsePrimary()      literals, identifiers, (expression)
```

Operators at the same level associate left to right: `10 - 3 - 2` evaluates as `(10 - 3) - 2`.

## Inspect the tokens

```bash
node docs/lexer-demo.cjs
```

This helper imports the actual lexer and prints the tokens for `let score = 42;`:

| Type | Value | Line |
| --- | --- | --- |
| `LET` | `"let"` | 1 |
| `IDENTIFIER` | `"score"` | 1 |
| `ASSIGN` | `"="` | 1 |
| `NUMBER` | `42` | 1 |
| `SEMICOLON` | `";"` | 1 |
| `EOF` | `null` | 1 |

For an AST walkthrough, the grammar, and the module API, see the [project guide](docs/GUIDE.md).

## Current limitations

- **Programs contain only `let` declarations.** Standalone expressions, reassignment, `const`, blocks, conditionals, loops, functions, and calls are not implemented.
- **Strings are only partially implemented.** The lexer and parser handle double-quoted strings, but the evaluator throws `Cannot evaluate node: StringLiteral`. String escapes and unterminated-string errors are not implemented.
- **Booleans, comparisons, and logical expressions are not executable.** Some are tokenized, while several keyword and equality branches reference undefined token types, including `CONST`, `IF`, `EQ`, and `STRICT_EQ`.
- **Numeric literals contain digits only.** Decimal literals and unary minus are not supported. Arithmetic can still produce negative or fractional results, such as `0 - 3` or `7 / 2`.
- **There is one flat environment.** Block scope, lexical scope, closures, and duplicate-declaration checks are not implemented; repeated declarations overwrite the same name.
- **Lexer diagnostics need work.** Unknown characters are silently skipped, comments are not supported, and line tracking inside strings is incomplete.
- **Error reporting is basic.** Parser errors report expected/unexpected token types without source locations; malformed token arrays can cause ordinary JavaScript errors.
- **There is no REPL, file runner, package entry point, or automated test suite yet.** The individual implementation modules have CommonJS exports.

## Repository layout

```text
.
├── README.md
├── a-programming-language-interpreter/
│   ├── lexer.js                 # Source text -> tokens
│   ├── parser.js                # Tokens -> AST
│   ├── interpreter.js           # AST -> values and bindings
│   ├── run.js                   # Editable sample runner
│   └── CLAUDE.md                # Broader learning plan
├── docs/
│   ├── GUIDE.md                 # Grammar, API, and walkthrough
│   └── lexer-demo.cjs           # Token table example
├── assets/
│   ├── readme-hero.svg          # Earlier banner
│   └── readme/
│       ├── console.gif          # Animated project overview
│       └── console-still.png    # Still-image alternative
└── scripts/
    └── render_readme.py         # Source for the README artwork
```

`CLAUDE.md` describes a broader learning plan. Proposed features and directory layouts in that document are future work; the source files and supported-feature table above describe the current implementation.

## Check the project

From the repository root:

```bash
node --check a-programming-language-interpreter/lexer.js
node --check a-programming-language-interpreter/parser.js
node --check a-programming-language-interpreter/interpreter.js
node --check a-programming-language-interpreter/run.js
node --check docs/lexer-demo.cjs
node a-programming-language-interpreter/run.js
node docs/lexer-demo.cjs
```

Syntax checks verify that the JavaScript files parse. The examples exercise a few supported inputs; they are not a comprehensive language test suite.

## Next steps

- [x] Connect the lexer, parser, and evaluator.
- [x] Parse arithmetic with precedence and parentheses.
- [x] Evaluate `let` declarations and variable references.
- [ ] Complete token definitions and reject invalid input clearly.
- [ ] Add tests for valid programs, syntax errors, and runtime errors.
- [ ] Evaluate strings and booleans.
- [ ] Add unary operators, comparisons, and logical expressions.
- [ ] Add assignment, blocks, and lexical environments.
- [ ] Implement control flow, functions, and closures.
- [ ] Build a REPL and a source-file runner.

## Update the animation

The monochrome console is generated from [`scripts/render_readme.py`](scripts/render_readme.py). Its animation illustrates the project; its activity indicators are not live telemetry. The README includes a still-image source for viewers that honor reduced-motion preferences, and the [PNG can be opened directly](assets/readme/console-still.png).

Only artwork regeneration needs **Python 3.10+ and Pillow 10.1+**:

```bash
python3 -m venv .venv-readme
.venv-readme/bin/python -m pip install 'Pillow>=10.1'
.venv-readme/bin/python scripts/render_readme.py
```

Keep the local `.venv-readme/` directory out of commits. The renderer creates an 800 × 2200 still image and a 64-frame, eight-second GIF using an installed monospace font.
