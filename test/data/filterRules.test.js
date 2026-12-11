import { compileFilterRules, DEFAULT_FILTER_WORDS, matchesFilter } from '../../src/data/filterRules';

test('matches case-insensitive whole words but not parts of words', () => {
    const rules = compileFilterRules(DEFAULT_FILTER_WORDS);
    expect(matchesFilter({ title: 'A TRANS story' }, rules)).toBe(true);
    expect(matchesFilter({ title: 'Christmas, today' }, rules)).toBe(true);
    expect(matchesFilter({ title: 'Transport and transgender topics' }, rules)).toBe(false);
    expect(matchesFilter({ title: 'éTrans Trans123 Trans_word' }, rules)).toBe(false);
});

test('matches description text and entities, not HTML attributes or regex syntax', () => {
    const rules = compileFilterRules(['C++', 'Horoscope']);
    expect(matchesFilter({ description: '<p>Hello</p><p>HORO&#115;COPE</p>' }, rules)).toBe(true);
    expect(matchesFilter({ description: '<a href="/horoscope">Safe text</a>' }, rules)).toBe(false);
    expect(matchesFilter({ title: 'Learn C++ today' }, rules)).toBe(true);
    expect(matchesFilter({ title: 'Learn Cx today' }, rules)).toBe(false);
});
