import { describe, expect, it } from 'vitest';
import { detectInput, isbnOf } from '@/lib/cite/input';

describe('generator input', () => {
  it('finds DOIs, bare or in links, without trailing punctuation', () => {
    expect(detectInput('10.1038/nature14539')).toEqual({ kind: 'doi', value: '10.1038/nature14539' });
    expect(detectInput('https://doi.org/10.1002/qj.49710845502.')).toEqual({ kind: 'doi', value: '10.1002/qj.49710845502' });
    expect(detectInput('doi:10.1126/science.185.4157.1124')).toEqual({ kind: 'doi', value: '10.1126/science.185.4157.1124' });
  });
  it('turns arXiv links and ids into their DOIs', () => {
    expect(detectInput('https://arxiv.org/abs/1706.03762v7')).toEqual({ kind: 'doi', value: '10.48550/arXiv.1706.03762' });
    expect(detectInput('arXiv:1706.03762')).toEqual({ kind: 'doi', value: '10.48550/arXiv.1706.03762' });
  });
  it('accepts ISBNs only with a valid check digit', () => {
    expect(isbnOf('978-0-374-27563-1')).toBe('9780374275631');
    expect(isbnOf('9780374275632')).toBeNull();
    expect(isbnOf('0-8044-2957-X')).toBe('080442957X');
    expect(detectInput('ISBN 9780300122237')).toEqual({ kind: 'isbn', value: '9780300122237' });
  });
  it('tells Wikipedia links from other web addresses', () => {
    expect(detectInput('https://en.wikipedia.org/wiki/Urban_heat_island')).toEqual({ kind: 'wikipedia', lang: 'en', value: 'Urban heat island' });
    expect(detectInput('https://en.m.wikipedia.org/wiki/Photosynthesis#Overview')).toEqual({ kind: 'wikipedia', lang: 'en', value: 'Photosynthesis' });
    expect(detectInput('https://de.wikipedia.org/wiki/Photosynthese')).toMatchObject({ kind: 'wikipedia', lang: 'de' });
    expect(detectInput('https://www.epa.gov/heatislands')).toEqual({ kind: 'url', value: 'https://www.epa.gov/heatislands' });
  });
  it('treats anything else as a title, and nothing as empty', () => {
    expect(detectInput('  The energetic basis of the urban heat island ')).toEqual({ kind: 'title', value: 'The energetic basis of the urban heat island' });
    expect(detectInput('   ')).toEqual({ kind: 'empty' });
  });
});
