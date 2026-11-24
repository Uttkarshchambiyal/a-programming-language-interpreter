const { Lexer } = require('./lexer.js');
const { Parser } = require('./parser.js');
const { evaluate } = require('./interpreter.js');

const source = 'let score = 2 + 3; let total = score * 4;';

const tokens = new Lexer(source).tokenize();
const program = new Parser(tokens).parseProgram();
const env = evaluate(program);

console.log(env.get('total'));