'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const cli = path.resolve(__dirname, '../bin/xlf-extract');
const sample = path.resolve(__dirname, '../sample/messages.xlf');
const run = args => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

describe('CLI', function() {
    let directory;
    let output;

    beforeEach(() => {
        directory = fs.mkdtempSync(path.join(os.tmpdir(), 'xlf-extract-'));
        output = path.join(directory, 'output.yml');
    });

    afterEach(() => fs.rmSync(directory, { recursive: true, force: true }));

    it('prints help and version without requiring files', function() {
        const help = run(['--help']);
        expect(help.status).toBe(0);
        expect(help.stdout).toContain('--lang-file');
        expect(help.stdout).toContain('--use-target');

        const version = run(['--version']);
        expect(version.status).toBe(0);
        expect(version.stdout.trim()).toBe('0.2.0');
    });

    it('extracts sources using the long option', function() {
        const result = run([sample, '--lang-file', output]);
        expect(result.status).toBe(0);
        expect(result.stdout).toContain('Extracted 3 messages');
        expect(fs.readFileSync(output, 'utf8')).toContain('hello: Hello!');
    });

    it('extracts targets with short options and a specified encoding', function() {
        const input = path.join(directory, 'messages.xlf');
        fs.writeFileSync(input, fs.readFileSync(sample, 'utf8'), 'utf16le');
        const result = run(['-t', '-e', 'utf16le', '-l', output, input]);
        expect(result.status).toBe(0);
        expect(fs.readFileSync(output, 'utf8')).toContain('hello: Bonjour!');
    });

    it('reports missing required arguments', function() {
        const result = run([sample]);
        expect(result.status).toBe(2);
        expect(result.stderr).toContain('--lang-file');
    });
});
