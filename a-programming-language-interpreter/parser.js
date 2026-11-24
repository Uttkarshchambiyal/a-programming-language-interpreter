const AST = {
    Program: (body) => ({ type: 'Program', body }),
    NumberLiteral: (value) => ({ type: 'NumberLiteral', value }),
    StringLiteral: (value) => ({ type: 'StringLiteral', value }),
    Identifier: (name) => ({ type: 'Identifier', name }),
    BinaryExpression: (left, operator, right) => ({
        type: 'BinaryExpression',
        left,
        operator,
        right,
    }),
    LetDeclaration: (name, initializer) => ({
        type: 'LetDeclaration',
        name,
        initializer,
    }),
}


class Parser {
    constructor(tokens) {
        this.tokens = tokens;
        this.pos = 0;
    }

    peek() {
        return this.tokens[this.pos];
    }

    advance() {
        const token = this.tokens[this.pos];
        this.pos++;
        return token;
    }

    expect(type) {
        const token = this.peek();
        if (token.type !== type) {
            throw new Error('Expected ' + type + ' but got ' + token.type);
        }
        return this.advance();
    }

    parsePrimary() {
        const token = this.peek();

        if (token.type === 'NUMBER') {
            this.advance();
            return AST.NumberLiteral(token.value);
        }
        if (token.type === 'STRING') {
            this.advance();
            return AST.StringLiteral(token.value);
        }
        if (token.type === 'IDENTIFIER') {
            this.advance();
            return AST.Identifier(token.value);
        }
        if (token.type === 'LPAREN') {
            this.advance();
            const expression = this.parseExpression();
            this.expect('RPAREN');
            return expression;
        }
        throw new Error('Unexpected token: ' + token.type);
    }
    parseExpression() {
        let left = this.parseMultiplication();

        while (this.peek().type === 'PLUS' || this.peek().type === 'MINUS') {
            const operator = this.advance().value;
            const right = this.parseMultiplication();
            left = AST.BinaryExpression(left, operator, right);
        }

        return left;
    }
    parseMultiplication() {
        let left = this.parsePrimary();

        while (this.peek().type === 'STAR' || this.peek().type === 'SLASH') {
            const operator = this.advance().value;
            const right = this.parsePrimary();
            left = AST.BinaryExpression(left, operator, right);
        }

        return left;
    }

    parseLetDeclaration() {
        this.expect('LET');
        const name = this.expect('IDENTIFIER').value;
        this.expect('ASSIGN');
        const initializer = this.parseExpression();
        this.expect('SEMICOLON');

        return AST.LetDeclaration(name, initializer);
    }

    parseProgram() {
        const body = [];

        while (this.peek().type !== 'EOF') {
            const statement = this.parseLetDeclaration();
            body.push(statement);
        }

        return AST.Program(body);
    }
}



module.exports = { Parser };