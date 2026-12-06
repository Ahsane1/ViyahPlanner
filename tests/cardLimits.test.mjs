import test from 'node:test';
import assert from 'node:assert/strict';
import { cardLimits, limitCardText } from '../src/lib/cardLimits.ts';

test('no word limit: many short words are kept up to the character limit', () => { const text = Array(60).fill('a').join(' '); assert.equal(limitCardText(text,'message'), text.slice(0, cardLimits.message.chars)); });
test('preserves valid input and trailing spaces during editing', () => { assert.equal(limitCardText('Zoya Chaudhry ', 'name'),'Zoya Chaudhry '); });
test('constrains long uninterrupted words and unicode', () => { assert.equal(Array.from(limitCardText('🌸'.repeat(70),'name')).length,cardLimits.name.chars); });
test('names, messages and venues have individual character limits', () => { assert.equal(Array.from(limitCardText('x'.repeat(300),'message')).length,260); assert.equal(Array.from(limitCardText('x'.repeat(300),'venue')).length,90); });
test('Urdu text counts characters, not words', () => { const u = 'آپ کی شادی مبارک '.repeat(30); assert.ok(Array.from(limitCardText(u,'message')).length <= 260); });
