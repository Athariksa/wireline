// Original, schematic illustrations. Geometry is illustrative and has no measurement scale.
const shapes = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  route: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M8 6h8a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h8"/>',
  intro: '<circle cx="12" cy="12" r="9"/><path d="m8 16 2-6 6-2-2 6z"/>',
  book: '<path d="M3 5q4-2 9 1 5-3 9-1v14q-5-2-9 1-5-3-9-1zM12 6v14"/>',
  library: '<rect x="3" y="4" width="4" height="16" rx="1"/><rect x="8" y="4" width="4" height="16" rx="1"/><path d="m14 5 4-1 4 15-4 1zM4 16h2m3 0h2"/>',
  layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', close:'<path d="m5 5 14 14M19 5 5 19"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>', down:'<path d="m5 9 7 7 7-7"/>',
  check:'<path d="m4 12 5 5L20 6"/>', circle:'<circle cx="12" cy="12" r="8"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  cube:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  activity:'<path d="M2 12h5l3-7 4 14 3-7h5"/>'
};
function icon(name, size=20) {
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>';
}
const swatches = [
 ['#e4ede4','#628774'], ['#e2ecec','#537e88'], ['#f2e9d8','#a78048'], ['#e2e9ef','#677f96'],
 ['#e4ece8','#607f75'], ['#f3e8dc','#a78056'], ['#e7eaf0','#75819a'], ['#e6eade','#758663']
];
const sketches = [
 '<path d="m18 34 50-24 60 20-52 26zM18 34v10l58 23 52-26V30M18 44v10l58 23 52-26V41M18 54v8l58 24 52-27v-8M76 56v30M43 22l60 20M55 16l60 20M34 27l60 21M49 46l52-25"/>',
 '<path d="M15 65h96v6H15zM29 64V37m45 27V34M67 28l29-12 17 49m-10-2 9-22 10 24M94 18l-9 46M26 58l9-17m40 16 18-35"/><ellipse cx="50" cy="43" rx="23" ry="21"/><ellipse cx="44" cy="42" rx="18" ry="21"/><ellipse cx="44" cy="42" rx="11" ry="14"/><circle cx="44" cy="42" r="4"/><path d="m51 23 11 1m-9 3 12 2m-9 4 12 2m-11 4 13 2m-13 4 13 2m-15 3 13 2m-15 3 11 2"/>',
 '<path d="m19 34 53-25 56 24-53 25zM19 34v28l56 24 53-26V33M75 58v28"/><g fill="currentColor" fill-opacity=".18"><ellipse cx="55" cy="30" rx="8" ry="3"/><ellipse cx="77" cy="24" rx="6" ry="3"/><ellipse cx="93" cy="34" rx="7" ry="4"/><ellipse cx="69" cy="40" rx="9" ry="4"/><ellipse cx="38" cy="50" rx="5" ry="7"/><ellipse cx="58" cy="61" rx="6" ry="8"/><path d="m84 60 8-4v10l-8 5zm19-7 10-5v10l-10 5z"/></g>',
 '<path d="m25 68 74-48 6 9-75 48zM99 20l7-4 6 9-7 4M106 16l12-8M35 61l6 9m2-15 6 9m2-15 6 9m13-21 6 9m3-15 6 9M21 72l5 8 4-3"/><path d="M79 63q9 2 14-8m-11 15q13 2 21-11m-20 18q20 2 29-14"/>',
 '<path d="M10 65h123M19 62V39h50v22m-48-20 16-15h19l10 13M25 48h16v8H25zM74 57l15-42h8l15 42M85 23h14M80 39h24m-24 0 20-13m-23 23 25-10M92 15v46M72 58h43v6H72z"/><circle cx="29" cy="63" r="5"/><circle cx="59" cy="63" r="5"/>',
 '<path d="m55 13 25-5 27 9-3 26q-5 17-26 28-21-13-25-33zM63 20l18-4 17 6-3 20q-4 10-17 18-13-9-16-21z"/><path d="m68 34 9 10 13-21M20 72h110"/>',
 '<path d="M25 14h96v59H25zM35 13v60m25-60v60m24-60v60m25-60v60M25 29h96m-96 16h96m-96 15h96" opacity=".55"/><path d="m37 14 6 7-7 6 16 7-8 7 4 5-13 5 10 6-6 7 5 8m37-59-8 7 12 5-4 7 15 7-9 7 4 6-11 8 8 12"/>',
 '<path d="M20 17h50v55H20zM76 17h48v55H76zM20 32h50m-50 15h50m-50 15h50m6-30h48M76 47h48m-48 15h48"/><path d="m43 17-6 8 17 7-10 7 9 8-20 7 11 8-5 10m52-55 8 9-5 6 13 6-7 8 12 6-19 9 3 11"/>'
];
function cardArt(id) {
 const [bg, ink]=swatches[id-1];
 return '<div class="card-art" style="--paper:'+bg+';--ink:'+ink+'"><span class="journey-tag">JOURNEY '+String(id).padStart(2,'0')+'</span><svg aria-hidden="true" viewBox="0 0 150 92" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">'+sketches[id-1]+'</svg></div>';
}