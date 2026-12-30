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
  return {
    teste: !TRILHA_API, pessoa, quem,
    /* Devolve {ok, nome, cargo, feitos} ou {ok:false, motivo} */
    conferir: async m => {
      if (TRILHA_API) return pedir({ acao: 'entrar', matricula: m });
      const p = Object.hasOwn(TESTE, m) && TESTE[m];
      return p ? { ok: true, nome: p[0], cargo: p[1], feitos: [] } : { ok: false, motivo: 'nao-encontrada' };
    },
    entrar: (m, d) => {
      gravar(aba, 'trilha-pessoa', { matricula: m, nome: d.nome, cargo: d.cargo });
      const f = feitos(), la = d.feitos || [];
      fila().reduce((p, t) => p.then(() => enviar(t)), Promise.resolve()).then(() => Object.keys(f).filter(n => !la.includes(+n)).forEach(avisar)); /* o que ficou sem enviar por falta de internet */
      if (d.pesquisa) gravar(pc, 'trilha-pesquisa:' + m, 1);
      la.forEach(n => { f[n] = f[n] || 1 });
      gravar(pc, 'trilha-feitos:' + m, f);
    },
    sair: () => gravar(aba, 'trilha-pessoa', null),
    chave: c => c + ':' + quem(),
    feito: n => !!feitos()[n],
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
    /* Nos módulos: sem matrícula, volta para a entrada */
    exigir: () => { if (!quem()) location.replace('../index.html') }
  };
})();
