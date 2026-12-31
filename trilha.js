/* Usado por todas as páginas: quem entrou e o que já concluiu.
   Com TRILHA_API vazio, é teste: usa pessoas fictícias e guarda tudo só neste navegador.
   Nunca escrever nomes ou matrículas reais aqui: o site é aberto na internet. */
const TRILHA = (() => {
  const TESTE = { 1001: ['Carlos', 'Encarregado de Operações'], 1002: ['Ana', 'Supervisão'], 1003: ['João', 'Coordenação'] };
  const ler = (g, k) => { try { return JSON.parse(g().getItem(k)) } catch (e) { return null } };
  const gravar = (g, k, v) => { try { v === null ? g().removeItem(k) : g().setItem(k, JSON.stringify(v)) } catch (e) {} };
  const aba = () => sessionStorage, pc = () => localStorage;
  const pessoa = () => ler(aba, 'trilha-pessoa');
  const quem = () => (pessoa() || {}).matricula || null;
  const feitos = () => ler(pc, 'trilha-feitos:' + quem()) || {};
  /* Os módulos são feitos em ordem. O que já foi concluído continua aberto para rever */
  const aberto = n => { const f = feitos(); return !!f[n] || Array.from({ length: n - 1 }, (_, i) => f[i + 1]).every(Boolean) };
  const pedir = async corpo => {
    const r = await fetch(TRILHA_API, { method: 'POST', body: JSON.stringify(corpo), keepalive: true, signal: AbortSignal.timeout?.(20000) });
    return r.json();
  };
  const avisar = n => { if (TRILHA_API) pedir({ acao: 'concluir', matricula: quem(), modulo: +n }).catch(() => {}) };
  /* Testes que ainda não chegaram à planilha ficam guardados e são enviados de novo */
  const fila = () => ler(pc, 'trilha-fila:' + quem()) || [];
  const enviar = async t => {
    const m = quem(), k = 'trilha-fila:' + m;
    try { const r = await pedir({ acao: 'tentativa', matricula: m, ...t }); if (r.ok || r.motivo === 'erro') gravar(pc, k, (ler(pc, k) || []).filter(x => x.id !== t.id)) } catch (e) {}
  };

  /* PC compartilhado: mostra quem entrou e, depois de MINUTOS sem uso, sai sozinho.
     Mexer no mouse, rolar, digitar, tocar na tela ou ouvir a narração conta como uso. O que a pessoa fez já está guardado */
  const MINUTOS = 30, AVISO = 2;
  let ultimo = 0;
  const tocou = () => { ultimo = Date.now(); gravar(aba, 'trilha-uso', ultimo) };
  /* perde: diz se há algo na tela que não fica guardado (respostas da pesquisa ainda não enviadas) */
  function vigiar({ entrada, faixa, perde = () => false } = {}) {
    const ir = () => { try { speechSynthesis.cancel() } catch (e) {} location.replace(entrada) };
    const sairJa = sozinho => { gravar(aba, 'trilha-pessoa', null); if (sozinho) gravar(aba, 'trilha-saiu', perde() ? 2 : 1); ir() };
    const css = document.createElement('style');
    css.textContent = '.quemsou{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 14px;padding:4px 16px;background:#E3F0FC;color:#1C2B3A;font-size:.95em;text-align:center}.quemsou button{min-height:44px;padding:0 8px;border:0;background:none;color:#1B5FA8;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}'
      + '.parado{border:0;border-radius:22px;padding:28px;width:min(460px,calc(100vw - 32px));box-shadow:0 20px 60px #0b2a4466;color:#1C2B3A;text-align:center}.parado::backdrop{background:#0b2a4499}.parado h2{margin:0;font-size:1.5em;font-weight:900;line-height:1.2}.parado h2::after{margin-inline:auto}.parado p{margin:12px 0 20px}.parado button{min-height:52px;margin:4px;padding:8px 26px;border:0;border-radius:99px;background:#12694D;color:#fff;font:inherit;font-weight:700;cursor:pointer}.parado button+button{background:#fff;color:#1B5FA8;box-shadow:inset 0 0 0 2px #1B5FA8}';
    document.head.append(css);
    if (faixa) {
      const p = pessoa(), f = document.createElement('div'), b = document.createElement('b'), s = document.createElement('button');
      f.className = 'quemsou'; b.textContent = p.nome + (p.inicial ? ` ${p.inicial}.` : ''); s.textContent = 'Não é você? Sair'; s.type = 'button'; s.onclick = () => sairJa();
      const t = document.createElement('span'); t.append('Você entrou como ', b); f.append(t, s); document.querySelector('header').after(f);
    }
    const j = document.createElement('dialog'); j.className = 'parado'; j.setAttribute('aria-labelledby', 'paradot');
    j.innerHTML = `<h2 id="paradot">Você ainda está aí?</h2><p>A trilha está parada há um tempo e vai fechar em ${AVISO} minutos. <span></span></p><button type="button">Continuar</button><button type="button">Sair</button>`;
    document.body.append(j);
    const [fica, sai] = j.querySelectorAll('button');
    fica.onclick = () => { tocou(); j.close() }; sai.onclick = () => sairJa(); j.addEventListener('cancel', tocou);
    let grava = 0;
    const uso = () => { if (j.open || !quem()) return; ultimo = Date.now(); if (ultimo - grava > 5000) { grava = ultimo; tocou() } };
    const olha = () => {
      if (!quem()) return;
      if (globalThis.speechSynthesis?.speaking && !speechSynthesis.paused) return uso();
      const min = (Date.now() - ultimo) / 60000;
      if (min >= MINUTOS) sairJa(true); else if (min >= MINUTOS - AVISO && !j.open) { j.querySelector('span').textContent = perde() ? 'As respostas que você não enviou não ficam guardadas.' : 'O que você já fez está guardado.'; j.showModal() }
    };
    /* Quem troca de página antes de a planilha responder deixa o teste na fila: envia de novo já na página seguinte. A planilha não repete o mesmo teste */
    if (TRILHA_API && quem()) fila().reduce((p, t) => p.then(() => enviar(t)), Promise.resolve());
    ultimo = ler(aba, 'trilha-uso') || Date.now(); olha();
    /* Antes de contar como uso, confere se o PC não ficou parado ou suspenso */
    for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(e, () => { if (!j.open) olha(); uso() }, { passive: true, capture: true });
    addEventListener('visibilitychange', olha); setInterval(olha, 10000);
    /* Botão Voltar do navegador depois de sair */
    addEventListener('pageshow', e => { if (e.persisted && faixa !== undefined && !quem()) ir(); else olha() });
  }
  return {
    teste: !TRILHA_API, pessoa, quem,
    /* Devolve {ok, nome, cargo, feitos} ou {ok:false, motivo} */
    conferir: async m => {
      if (TRILHA_API) return pedir({ acao: 'entrar', matricula: m });
      const p = Object.hasOwn(TESTE, m) && TESTE[m];
      return p ? { ok: true, nome: p[0], cargo: p[1], feitos: [] } : { ok: false, motivo: 'nao-encontrada' };
    },
    entrar: (m, d) => {
      gravar(aba, 'trilha-pessoa', { matricula: m, nome: d.nome, inicial: d.inicial, cargo: d.cargo }); tocou();
      const f = feitos(), la = d.feitos || [];
      fila().reduce((p, t) => p.then(() => enviar(t)), Promise.resolve()).then(() => Object.keys(f).filter(n => !la.includes(+n)).forEach(avisar)); /* o que ficou sem enviar por falta de internet */
      if (d.pesquisa) gravar(pc, 'trilha-pesquisa:' + m, 1);
      la.forEach(n => { f[n] = f[n] || 1 });
      gravar(pc, 'trilha-feitos:' + m, f);
    },
    sair: () => gravar(aba, 'trilha-pessoa', null),
    /* Diz uma vez, na entrada, se a pessoa saiu por ficar parada (2 = com a pesquisa sem enviar) */
    saiuSozinho: () => { const m = ler(aba, 'trilha-saiu'); gravar(aba, 'trilha-saiu', null); return m },
    vigiar,
    chave: c => c + ':' + quem(),
    feito: n => !!feitos()[n], aberto,
    /* Busca de novo na planilha o que a matrícula já concluiu, talvez em outro PC */
    atualizar: async () => {
      const m = quem(); if (!TRILHA_API || !m) return;
      try { const r = await pedir({ acao: 'entrar', matricula: m }); if (r.ok && quem() === m) TRILHA.entrar(m, r) } catch (e) {}
    },
    concluir: n => { const f = feitos(); if (!f[n]) { f[n] = 1; gravar(pc, 'trilha-feitos:' + quem(), f) } },
    /* Fim de um teste: questões sorteadas e erradas, pelo número. Com a nota para passar, a planilha também registra a conclusão */
    tentativa: (modulo, questoes, erradas) => {
      if (!TRILHA_API) return;
      const t = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10), modulo, questoes, erradas };
      gravar(pc, 'trilha-fila:' + quem(), [...fila(), t]); enviar(t);
    },
    /* Pesquisa do fim do curso: respostas pelo número da opção e um comentário. Só vale como enviada se a planilha confirmar */
    respondeu: () => !!ler(pc, 'trilha-pesquisa:' + quem()),
    pesquisa: async (respostas, comentario) => {
      try { if (TRILHA_API && (await pedir({ acao: 'pesquisa', matricula: quem(), respostas, comentario })).gravou !== true) return false } catch (e) { return false }
      gravar(pc, 'trilha-pesquisa:' + quem(), 1); return true;
    },
    /* Nos módulos: sem matrícula, ou antes da hora, volta para a entrada */
    /* Módulo já concluído, também em outro PC: aula, animação e teste ficam livres */
    livre: n => feitos()[n] ? { leu: true, fimTira: true, passou: 1 } : {},
    exigir: n => { if (!quem()) location.replace('../index.html'); else if (n && !aberto(n)) location.replace('../index.html#ordem') }
  };
})();
