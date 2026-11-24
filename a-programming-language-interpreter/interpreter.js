function evaluate(node, env = new Map()) {
    if (node.type === 'NumberLiteral') {
        return node.value;
    }

    if (node.type === 'BinaryExpression') {
        const left = evaluate(node.left, env);
        const right = evaluate(node.right, env);

        switch (node.operator) {
            case '+':
                return left + right;
            case '-':
                return left - right;
            case '*':
                return left * right;
            case '/':
                return left / right;
            default:
                throw new Error('Unknown operator: ' + node.operator);
        }
    }

    if (node.type === 'Program') {
        for (const statement of node.body) {
            evaluate(statement, env);
        }
        return env;
    }

    if (node.type === 'LetDeclaration') {
        const value = evaluate(node.initializer, env);
        env.set(node.name, value);
        return value;
    }

    if (node.type === 'Identifier') {
        if (!env.has(node.name)) {
            throw new Error('Undefined variable: ' + node.name);
        }
        return env.get(node.name);
    }

    throw new Error('Cannot evaluate node: ' + node.type);
}

module.exports = { evaluate };
