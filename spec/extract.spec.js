'use strict';

const fs = require('fs');
const cheerio = require('cheerio');
const extract = require('../index');

describe("extract", function() {
    let messages;
    let units;

    beforeEach(() => {
        const messageData = fs.readFileSync(
          './sample/messages.xlf', { encoding: 'utf-8' });

        messages = cheerio.load(
          messageData, { xmlMode: true, decodeEntities: false });

        units = extract(messages);
    });

    it("extracts source messages", function() {
        expect(units[0].source).toBe('Hello!');
        expect(units[1].source).toBe('Good bye!');
    });

    it("extracts target messages", function() {
        units = extract(messages, true);
        expect(units[0].source).toBe('Bonjour!');
        expect(units[1].source).toBe('Au Revoir!');
    });

    it("ignores messages without a dotted key", function() {
        expect(units.length).toBe(3);
    });

    it("extracts source description", function() {
        expect(units[0].description).toBe('A hello world message for the localized component');
        expect(units[1].description).toBe('A goodbye message for the localized component');
    });

    it("extracts interpolation expressions", function() {
        expect(units[2].source).toBe('{VAR_PLURAL, plural, =0 {just now} =1 {one minute ago} other {<x id="INTERPOLATION" equiv-text="{{minutes}}"/> minutes ago} }');
    });

    describe("custom trans-unit IDs", function() {
        beforeEach(() => {
            const messageData = fs.readFileSync(
              './sample/messages-ngb.xml', { encoding: 'utf-8' });

            messages = cheerio.load(
              messageData, { xmlMode: true, decodeEntities: false });
            units = extract(messages);
        });

        it("extracts note-less IDs and description-only units", function() {
            expect(units).toEqual([
                { id: 'ngb.alert.close', description: '', source: 'Close' },
                { id: 'ngb.pagination.page', description: 'Page label',
                  source: 'Page <x id="INTERPOLATION" equiv-text="{{page}}"/>' },
                { id: 'app.meaning', description: '', source: 'Meaning wins' }
            ]);
        });

        it("extracts targets for custom IDs, including interpolation", function() {
            const targets = extract(messages, true);
            expect(targets[0].source).toBe('Fermer');
            expect(targets[1].source).toBe('Page <x id="INTERPOLATION" equiv-text="{{page}}"/>');
        });
    });
});
