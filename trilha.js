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
      Object.keys(f).filter(n => !la.includes(+n)).forEach(avisar); /* o que ficou sem enviar por falta de internet */
      la.forEach(n => { f[n] = f[n] || 1 });
      gravar(pc, 'trilha-feitos:' + m, f);
    },
    sair: () => gravar(aba, 'trilha-pessoa', null),
    chave: c => c + ':' + quem(),
    feito: n => !!feitos()[n],
    concluir: n => { const f = feitos(); if (!f[n]) { f[n] = 1; gravar(pc, 'trilha-feitos:' + quem(), f); avisar(n) } },
    /* Nos módulos: sem matrícula, volta para a entrada */
    exigir: () => { if (!quem()) location.replace('../index.html') }
  };
})();
