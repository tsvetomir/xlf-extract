'use strict';

const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
    js.configs.recommended,
    {
        files: ['**/*.js', 'bin/xlf-extract'],
        languageOptions: {
            ecmaVersion: 2015,
            sourceType: 'commonjs',
            globals: globals.node
        },
        rules: {
            indent: ['error', 4],
            'linebreak-style': ['error', 'unix'],
            quotes: ['error', 'single'],
            semi: ['error', 'always'],
            'no-console': 'off'
        }
    }
];
