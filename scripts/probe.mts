import { setupDom, type MermaidApi } from './dom.mjs';
setupDom();
const mermaid = (await import('mermaid')).default as unknown as MermaidApi;
mermaid.initialize({ startOnLoad: false });
const cases: [string, string][] = [
  ['ebnf-pipe-paren', 'railroad-ebnf-beta\nname = ( letter | "_" ) { letter } ;'],
  ['ebnf-full', `railroad-ebnf-beta
title "Environment file"

env = { entry } ;
entry = key "=" value ;
key = name ;
name = ( letter | "_" ) { letter | digit | "_" | "-" } ;
value = quoted | bare ;
quoted = "'" { char } "'" ;
bare = { char } ;
char = letter | digit | "-" | "_" | "." ;
letter = "a" | "b" | "c" | "x" | "y" | "z" ;
digit = "0" | "1" | "2" | "9" ;`],
];
for (const [name, src] of cases) {
  try { await mermaid.parse(src); console.log('✓', name); }
  catch (e) { console.log('✗', name, String((e as any).message).split('\n').slice(0,2).join(' | ').slice(0,120)); }
}
