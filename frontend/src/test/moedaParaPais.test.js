import fs from 'node:fs';
import path from 'node:path';
import { MOEDAS, moedasDoPar } from '../lib/moedaParaPais.js';

const raiz = path.resolve(__dirname, '../../..');
const catalogo = fs.readFileSync(path.join(raiz, 'backend/ativos.py'), 'utf-8');
const fonteIcone = fs.readFileSync(path.resolve(__dirname, '../components/IconeAtivo.jsx'), 'utf-8');

describe('moedasDoPar', () => {
  it('lê a base e a cotada do próprio ticker', () => {
    expect(moedasDoPar('EURUSD=X')).toEqual({
      base:   { codigo: 'EUR', pais: 'eu', nome: 'euro' },
      cotada: { codigo: 'USD', pais: 'us', nome: 'dólar americano' },
    });
  });

  it('não confunde ação, cripto nem índice com par de moedas', () => {
    // "BTC-USD" tem três letras e um sufixo, mas não é par: o ícone dele é
    // o logo do token. Sem a âncora do =X, o regex pegaria coisa errada.
    expect(moedasDoPar('BTC-USD')).toBeNull();
    expect(moedasDoPar('PETR4.SA')).toBeNull();
    expect(moedasDoPar('^BVSP')).toBeNull();
    expect(moedasDoPar('GC=F')).toBeNull();
    expect(moedasDoPar(null)).toBeNull();
    expect(moedasDoPar(undefined)).toBeNull();
  });

  it('com uma moeda desconhecida devolve null — nunca meio par', () => {
    expect(moedasDoPar('USDXYZ=X')).toBeNull();
    expect(moedasDoPar('XYZUSD=X')).toBeNull();
  });
});

// Travas entre arquivos: é aqui que um par novo no catálogo do backend
// aparece sem ícone, e nenhum teste de DOM pegaria isso sozinho.
describe('cobertura do catálogo', () => {
  const paresDoCatalogo = [...new Set(
    (catalogo.match(/"[A-Z]{6}=X"/g) || []).map((t) => t.replaceAll('"', ''))
  )];

  it('o catálogo realmente tem pares (o regex não envelheceu)', () => {
    expect(paresDoCatalogo.length).toBeGreaterThan(20);
  });

  it('todo par do backend/ativos.py tem as duas moedas mapeadas', () => {
    const semMapa = paresDoCatalogo.filter((t) => !moedasDoPar(t));
    expect(semMapa).toEqual([]);
  });

  it('todo país citado em MOEDAS tem bandeira desenhada no IconeAtivo', () => {
    const bandeirasDesenhadas = new Set(
      [...fonteIcone.matchAll(/^ {2}([a-z]{2}): \(/gm)].map((m) => m[1])
    );
    const semBandeira = Object.entries(MOEDAS)
      .filter(([, v]) => !bandeirasDesenhadas.has(v.pais))
      .map(([k]) => k);
    expect(semBandeira).toEqual([]);
  });
});
