// Documentation walkthrough using the lexer's CommonJS export.
const { Lexer } = require('../a-programming-language-interpreter/lexer.js');

console.table(new Lexer('let score = 42;').tokenize());
