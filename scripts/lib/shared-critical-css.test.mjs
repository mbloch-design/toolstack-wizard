import { describe, it, expect } from 'vitest';
import postcss from 'postcss';
import { splitSharedCriticalCss } from './shared-critical-css.mjs';
import { buildClassRuleIndex, selectUsedClassRules } from './critical-css-class-index';

describe('lossless shared critical CSS extraction', () => {
  it('shares a complete prefix across content pages while leaving a bare shell untouched', () => {
    const prefix='.nav{display:flex}.nav-logo{width:120px}';
    const suffix=':root{--font-ui:Inter}body{margin:0}';
    const values=[prefix+'.a{color:red}'+suffix,prefix+'.b{color:blue}'+suffix,suffix];
    const result=splitSharedCriticalCss(values,{minSharedBytes:1});
    expect(result.prefix).toBe(prefix);
    expect(result.suffix).toBe(suffix);
    expect(result.parts.map(p=>p.hasPrefix)).toEqual([true,true,false]);
    result.parts.forEach((p,i)=>expect((p.hasPrefix?result.prefix:'')+p.own+result.suffix).toBe(values[i]));
  });
  it('never splits a shared fragment in the middle of a selector or declaration', () => {
    const values=['.nav{color:red}.x{margin:0}:root{--x:1}', '.nav{color:blue}.y{margin:0}:root{--x:1}'];
    const result=splitSharedCriticalCss(values,{minSharedBytes:1});
    expect(result.prefix).toBe('');
    expect(result.suffix).toBe(':root{--x:1}');
    for(const [i,p]of result.parts.entries()){
      expect(p.own+result.suffix).toBe(values[i]);
      expect(()=>postcss.parse(p.own)).not.toThrow();
    }
  });
  it('does not add a request for tiny or already identical content', () => {
    const values=['.a{color:red}', '.a{color:red}'];
    const result=splitSharedCriticalCss(values);
    expect(result.prefix).toBe('');expect(result.suffix).toBe('');
    expect(result.parts.map(p=>p.own)).toEqual(values);
  });
});

describe('critical CSS class indexing preserves selector semantics', () => {
  it('does not turn a focus or hover state inside :is() into an unconditional outline', () => {
    const css = '.td-tool-page :is(.td-decision-cta-main,.td-decision-cta-alt,.td-decision-compare):focus-visible{outline:2px solid black}.td-decision-cta-alt{display:inline-flex}.x,.y{color:red}';
    const index = buildClassRuleIndex(css);
    expect(index.get('td-decision-cta-alt').map(rule => rule.text)).toEqual(['.td-decision-cta-alt{display:inline-flex}']);
    expect(index.get('x').map(rule => rule.text)).toEqual(['.x{color:red}']);
    expect(index.get('y').map(rule => rule.text)).toEqual(['.y{color:red}']);
  });
  it('preserves media wrappers and compound class requirements while skipping functional pseudos', () => {
    const index = buildClassRuleIndex('@media(max-width:767px){.a.b{display:none}.c:is(.d,.e,.f):hover{opacity:1}.g,.h{padding:0}}');
    expect(index.get('a')).toEqual([{required:['a','b'],text:'@media(max-width:767px){.a.b{display:none}}',order:0}]);
    expect(index.has('e')).toBe(false);
    expect(index.get('g')[0].text).toBe('@media(max-width:767px){.g{padding:0}}');
  });
});

describe('critical CSS cascade follows compiled stylesheet order', () => {
  it('retains the position of each simple rule, including repeated text and media rules', () => {
    const index = buildClassRuleIndex('.z{color:red}.a{color:blue}.z{color:red}@media(max-width:767px){.z.a{color:green}}');
    expect(index.get('z').map(rule => rule.order)).toEqual([0,2,3]);
    expect(index.get('a').map(rule => rule.order)).toEqual([1,3]);
  });
  it('deduplicates DOM permutations while preserving the original repeated and media rules', () => {
    const css = '.z{color:red}.a{color:blue}.z{color:red}@media(max-width:767px){.z.a{color:green}}';
    const index = buildClassRuleIndex(css);
    expect(selectUsedClassRules(index,[new Set(['z','a'])]).join('')).toBe(css);
    expect(selectUsedClassRules(index,[new Set(['a','z']),new Set(['z'])]).join('')).toBe(css);
  });
  it('never matches a compound across distinct elements or loses a mixed shell selector', () => {
    const css = '.shell{display:block}.a{color:red}.a.shell{color:green}@supports(display:grid){.b.a{display:grid}}';
    const index = buildClassRuleIndex(css);
    const skip = cls => cls === 'shell';
    expect(selectUsedClassRules(index,[new Set(['a']),new Set(['shell']),new Set(['b'])],skip).join('')).toBe('.a{color:red}');
    expect(selectUsedClassRules(index,[new Set(['shell','a','b'])],skip).join('')).toBe('.a{color:red}.a.shell{color:green}@supports(display:grid){.b.a{display:grid}}');
  });
});
