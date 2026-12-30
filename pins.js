/* Os pins dos módulos, desenhados como broches de metal esmaltado.
   PINS.svg(n, ganho) devolve o desenho; sem "ganho", sai apagado. */
const PINS = (() => {
  const L = [
    { nome: 'Prioridades do plantão', forma: 'M0-90Q42-66 78-68Q84 34 0 92Q-84 34-78-68Q-42-66 0-90Z', c: ['#2F86DB', '#123F75'],
      /* bússola */
      i: '<circle r="42" fill="none" stroke="M" stroke-width="5"/><path d="M0-34V-28M0 34V28M-34 0H-28M34 0H28" stroke="M" stroke-width="5" stroke-linecap="round"/><path d="M20-22L7 7L-7-7Z" fill="B"/><path d="M-20 22L7 7L-7-7Z" fill="M"/>' },
    { nome: 'Organizar equipe e tarefas na 12x36', forma: 'M-10-88Q0-94 10-88L72-52Q82-46 82-35V35Q82 46 72 52L10 88Q0 94-10 88L-72 52Q-82 46-82 35V-35Q-82-46-72-52Z', c: ['#E58A2B', '#8E3F0C'],
      /* três pessoas */
      i: '<g fill="M"><circle cx="-31" cy="-12" r="11"/><path d="M-52 27Q-52 4-31 4Q-19 4-14 12Q-22 20-22 34H-46Q-52 34-52 27Z"/><circle cx="31" cy="-12" r="11"/><path d="M52 27Q52 4 31 4Q19 4 14 12Q22 20 22 34H46Q52 34 52 27Z"/></g><g fill="B"><circle cy="-23" r="15"/><path d="M-26 36Q-26-2 0-2Q26-2 26 36Q26 42 20 42H-20Q-26 42-26 36Z" stroke="E" stroke-width="5"/></g>' },
    { nome: 'Material e EPI: prever antes de faltar', forma: 'M-36-88H36Q42-88 46-84L84-46Q88-42 88-36V36Q88 42 84 46L46 84Q42 88 36 88H-36Q-42 88-46 84L-84 46Q-88 42-88 36V-36Q-88-42-84-46L-46-84Q-42-88-36-88Z', c: ['#23B083', '#0C5640'],
      /* capacete */
      i: '<path d="M-42 18V8A42 42 0 0 1 42 8V18Z" fill="B"/><path d="M-11-36Q0-42 11-36V-2H-11Z" fill="B" stroke="E" stroke-width="5"/><path d="M-27-22V0M27-22V0" stroke="E" stroke-width="5" stroke-linecap="round"/><rect x="-55" y="16" width="110" height="14" rx="7" fill="M"/>' },
    { nome: 'Passagem de plantão e registro', forma: 'M0-90A90 90 0 0 1 0 90A90 90 0 0 1 0-90Z', c: ['#6A5BC4', '#2C2168'],
      /* relógio entre duas setas de troca */
      i: '<circle r="25" fill="B"/><path d="M0-14V1L10 8" fill="none" stroke="E" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="M" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M-40-14A43 43 0 0 1 32-28"/><path d="M36-46V-27H17"/><path d="M40 14A43 43 0 0 1-32 28"/><path d="M-36 46V27H-17"/></g>' }
  ];
  let k = 0;
  const svg = (n, ganho) => {
    const p = L[n - 1], u = 'pin' + n + '-' + (++k);
    const metal = ganho ? ['#FFF6D2', '#D9AC4A', '#8C611A', '#F3D88C', '#A87722'] : ['#F2F5F8', '#CBD5DE', '#A9B6C2', '#E3E9EE', '#B7C2CD'];
    const [c1, c2] = ganho ? p.c : ['#DDE4EB', '#C3CED8'];
    const ic = p.i.replace(/"M"/g, ganho ? `"url(#${u}i)"` : '"#EEF2F6"').replace(/"B"/g, ganho ? '"#FFFFFF"' : '"#F7F9FB"').replace(/"E"/g, `"${ganho ? c2 : '#C3CED8'}"`);
    return `<svg class="pin" viewBox="-104 -104 208 214" aria-hidden="true"><defs>
<linearGradient id="${u}m" gradientUnits="userSpaceOnUse" x1="-70" y1="-90" x2="70" y2="90">${metal.map((c, i) => `<stop offset="${i * .25}" stop-color="${c}"/>`).join('')}</linearGradient>
<linearGradient id="${u}i" gradientUnits="userSpaceOnUse" x1="-40" y1="-45" x2="40" y2="45"><stop stop-color="#FFF4CC"/><stop offset="1" stop-color="#E3B650"/></linearGradient>
<radialGradient id="${u}e" gradientUnits="userSpaceOnUse" cx="-26" cy="-40" r="130"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
<clipPath id="${u}c"><path d="${p.forma}" transform="scale(.87)"/></clipPath></defs>
${ganho ? `<path d="${p.forma}" transform="translate(3 9)" fill="#0B2A44" opacity=".22"/>` : ''}
<path d="${p.forma}" fill="url(#${u}m)"/><path d="${p.forma}" transform="scale(.96)" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
<path d="${p.forma}" transform="scale(.87)" fill="url(#${u}e)"/><path d="${p.forma}" transform="scale(.76)" fill="none" stroke="url(#${u}m)" stroke-width="3"/>
${ic}${ganho ? `<g clip-path="url(#${u}c)"><path d="M-100-100H40Q-20-40-100 10Z" fill="#fff" opacity=".13"/><path class="brilho" d="M-150-110h34l-70 220h-34z" fill="#fff" opacity=".38"/></g>` : ''}</svg>`;
  };
  return {
    svg, nomes: L.map(p => p.nome),
    /* Na tela final do teste */
    conquista: n => `<div class="ganhou" role="status">${svg(n, true)}<p><b>Você ganhou o pin deste módulo.</b><br>Ele fica guardado em "Minha trilha".</p></div>`
  };
})();
