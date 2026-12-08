function normalize(text : string): string {
   return text.toLowerCase().replace(/\s+/g, " ").trim().replace(/^to /, "");
    //remove to+remove spaces
}
function acceptedForms(term: string): string[] {
const noParens = term.replace(/\(.*?\)/g, " ");
const inParens = [...term.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]);
const candidates = [term, noParens, ...noParens.split("/"), ...inParens];
  const forms = candidates.map(normalize).filter((f) => f.length > 0);
return Array.from(new Set(forms));
}
console.log(acceptedForms("Raise/increase (prices)"));
console.log(acceptedForms("Cut back (on something)"));