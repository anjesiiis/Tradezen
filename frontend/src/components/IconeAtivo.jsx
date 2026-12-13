import { memo, useState } from "react";
import { desenhoDaCommodity } from "../lib/iconesCommodities.jsx";
import { moedasDoPar } from "../lib/moedaParaPais.js";

// Logo real por ativo — cripto e ações têm empresa/moeda de verdade por trás
// (CoinGecko/Clearbit); commodity e forex não têm "logo de empresa", usam um
// símbolo (Au/Ag/$/€/£) no lugar. `cor` aqui é a cor de fallback — mostrada
// se a imagem falhar (ver IconeAtivo) ou já usada direto pros tipos "simbolo".
const ICONE_ATIVO_INFO = {
  // Cripto
  "BTC-USD":  { tipo:"img", url:"https://assets.coingecko.com/coins/images/1/small/bitcoin.png",     cor:"#F7931A" },
  "ETH-USD":  { tipo:"img", url:"https://assets.coingecko.com/coins/images/279/small/ethereum.png",  cor:"#627EEA" },
  "SOL-USD":  { tipo:"img", url:"https://assets.coingecko.com/coins/images/4128/small/solana.png",   cor:"#9945FF" },
  "BNB-USD":  { tipo:"img", url:"https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png", cor:"#F3BA2F" },
  "XRP-USD":  { tipo:"img", url:"https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png", cor:"#3A4048" },
  "ADA-USD":  { tipo:"img", url:"https://assets.coingecko.com/coins/images/975/small/cardano.png",    cor:"#0033AD" },
  "DOGE-USD": { tipo:"img", url:"https://assets.coingecko.com/coins/images/5/small/dogecoin.png",     cor:"#C2A633" },
  "AVAX-USD": { tipo:"img", url:"https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png", cor:"#E84142" },
  // ── AÇÕES DA B3 — 36 logos, cada domínio MEDIDO ──
  //
  // O Clearbit (logo.clearbit.com) saiu do ar de vez, então a fonte é o
  // serviço de favicon do Google: não pede chave e é estável há anos.
  //
  // O DOMÍNIO DE CADA UMA FOI ESCOLHIDO POR MEDIÇÃO, não por palpite.
  // Baixei o ícone de três variantes de cada empresa — o domínio cru,
  // com "www." e com "ri." — e ficou a de maior resolução. Catorze
  // melhoraram só por isso, e o padrão tem explicação: site de Relações
  // com Investidores é refeito com mais frequência que o institucional,
  // então tem ícone grande declarado direito.
  //
  // Os três que mais importam estavam entre os piores e foram consertados
  // assim: PETR4 saiu de 32px (petrobras.com.br) pra 128px
  // (investidorpetrobras.com.br); BBDC4 de 16px pra 128px
  // (bradescori.com.br); TAEE11 de 16px pra 128px (taesa.com).
  //
  // POR QUE NÃO VEIO DO TRADINGVIEW, que foi o pedido: os termos de uso
  // deles proíbem usar os assets do serviço, e tecnicamente é frágil —
  // eles bloqueiam por Referer, e no dia que bloqueassem TODOS os logos
  // morreriam de uma vez. O favicon vem do servidor da própria empresa,
  // que é quem tem o direito sobre a marca.
  //
  // BRAP4 (Bradespar) NÃO está aqui: nenhuma das seis variantes de
  // domínio devolveu ícone. Fica no círculo com a letra, de propósito —
  // entrada com domínio que dá 404 deixaria um quadradinho vazio.
  "ALPA4.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.alpargatas.com.br&sz=128", cor:"#003087" },
  "AZZA3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.azzas2154.com.br&sz=128", cor:"#003087" },
  "BBDC4.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=bradescori.com.br&sz=128", cor:"#003087" },
  "BEEF3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.minervafoods.com&sz=128", cor:"#003087" },
  "BPAC11.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.btgpactual.com&sz=128", cor:"#003087" },
  "BRAV3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.bravaenergia.com&sz=128", cor:"#003087" },
  "BRKM5.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.braskem.com.br&sz=128", cor:"#003087" },
  "COGN3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.cogna.com.br&sz=128", cor:"#003087" },
  "CPFE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.cpfl.com.br&sz=128", cor:"#003087" },
  "CPLE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.copel.com&sz=128", cor:"#003087" },
  "CYRE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.cyrela.com.br&sz=128", cor:"#003087" },
  "DXCO3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.dexco.com.br&sz=128", cor:"#003087" },
  "ECOR3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.ecorodovias.com.br&sz=128", cor:"#003087" },
  "ENEV3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.eneva.com.br&sz=128", cor:"#003087" },
  "ENGI11.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.energisa.com.br&sz=128", cor:"#003087" },
  "GOAU4.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.gerdau.com.br&sz=128", cor:"#003087" },
  "HYPE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.hypera.com.br&sz=128", cor:"#003087" },
  "IRBR3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.irbre.com&sz=128", cor:"#003087" },
  "ITSA4.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.itausa.com.br&sz=128", cor:"#003087" },
  "ITUB4.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.itau.com.br&sz=128", cor:"#003087" },
  "KLBN11.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.klabin.com.br&sz=128", cor:"#003087" },
  "MBRF3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.marfrig.com.br&sz=128", cor:"#003087" },
  "MGLU3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.magazineluiza.com.br&sz=128", cor:"#003087" },
  "MRVE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.mrv.com.br&sz=128", cor:"#003087" },
  "MULT3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.multiplan.com.br&sz=128", cor:"#003087" },
  "PETR4.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=investidorpetrobras.com.br&sz=128", cor:"#003087" },
  "RDOR3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.rededorsaoluiz.com.br&sz=128", cor:"#003087" },
  "SBSP3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.sabesp.com.br&sz=128", cor:"#003087" },
  "SLCE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.slcagricola.com.br&sz=128", cor:"#003087" },
  "SMTO3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.saomartinho.com.br&sz=128", cor:"#003087" },
  "TAEE11.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=taesa.com&sz=128", cor:"#003087" },
  "TOTS3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.totvs.com&sz=128", cor:"#003087" },
  "VALE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.vale.com&sz=128", cor:"#003087" },
  "VBBR3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ri.vibraenergia.com.br&sz=128", cor:"#003087" },
  "WEGE3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=www.weg.net&sz=128", cor:"#003087" },
  "YDUQ3.SA":    { tipo:"img", url:"https://www.google.com/s2/favicons?domain=yduqs.com.br&sz=128", cor:"#003087" },

  // ── Índices: bandeira do país, não logo ──
  // Índice não tem empresa por trás, tem PAÍS. Bandeira é o que se
  // reconhece de relance, e é o que o pedido original pedia ("ícone/
  // bandeira do país"). Desenhada em SVG inline, e não emoji de bandeira: ele
  // não renderiza no Windows, que mostra as duas letras do país,
  // "BR", que é pior que o círculo com a inicial.
  "^BVSP": { tipo:"bandeira", pais:"br", cor:"#009C3B" },
  "^GSPC": { tipo:"bandeira", pais:"us", cor:"#3C3B6E" },
  "^NDX":  { tipo:"bandeira", pais:"us", cor:"#3C3B6E" },
  "^IXIC": { tipo:"bandeira", pais:"us", cor:"#3C3B6E" },
  "^DJI":  { tipo:"bandeira", pais:"us", cor:"#3C3B6E" },
  "^RUT":  { tipo:"bandeira", pais:"us", cor:"#3C3B6E" },
  // VIX é índice da CBOE sobre o S&P 500 — a praça é americana, mesmo o
  // número não sendo preço de nada.
  "^VIX":  { tipo:"bandeira", pais:"us", cor:"#3C3B6E" },
  // Ásia/Pacífico
  "^N225":     { tipo:"bandeira", pais:"jp", cor:"#BC002D" },
  "^HSI":      { tipo:"bandeira", pais:"hk", cor:"#DE2910" },
  "000001.SS": { tipo:"bandeira", pais:"cn", cor:"#DE2910" },
  "^KS11":     { tipo:"bandeira", pais:"kr", cor:"#CD2E3A" },
  "^BSESN":    { tipo:"bandeira", pais:"in", cor:"#FF9933" },
  "^AXJO":     { tipo:"bandeira", pais:"au", cor:"#00247D" },
  // Europa
  "^FTSE":     { tipo:"bandeira", pais:"gb", cor:"#00247D" },
  "^GDAXI":    { tipo:"bandeira", pais:"de", cor:"#DD0000" },
  "^FCHI":     { tipo:"bandeira", pais:"fr", cor:"#0055A4" },
  "^IBEX":     { tipo:"bandeira", pais:"es", cor:"#AA151B" },
  "FTSEMIB.MI":{ tipo:"bandeira", pais:"it", cor:"#008C45" },
  "^STOXX50E": { tipo:"bandeira", pais:"eu", cor:"#003399" },
  // Américas
  "^GSPTSE":   { tipo:"bandeira", pais:"ca", cor:"#D80621" },
  "^MXX":      { tipo:"bandeira", pais:"mx", cor:"#006847" },

  // FOREX — sem logo de empresa, símbolo da moeda dentro do círculo.
  // As COMMODITIES saíram daqui: viraram desenho, em lib/iconesCommodities.jsx.
  // Elas eram duas letras num círculo ("Au", "WTI", "Sj"), o que obriga a
  // LER pra reconhecer — e numa lista de dezenas de linhas o olho quer
  // reconhecer sem ler. Moeda não tem esse problema: "R$" e "€" JÁ são
  // símbolos, e desenhar uma nota ou um cifrão genérico seria trocar um
  // símbolo exato por um desenho ambíguo.
  "USDBRL=X": { tipo:"simbolo", texto:"R$",  cor:"#009C3B" },
  "EURBRL=X": { tipo:"simbolo", texto:"€",   cor:"#003399" },
  "GBPBRL=X": { tipo:"simbolo", texto:"£",   cor:"#C8102E" },
  "EURUSD=X": { tipo:"simbolo", texto:"€",   cor:"#003399" },
  "GBPUSD=X": { tipo:"simbolo", texto:"£",   cor:"#C8102E" },
  "USDJPY=X": { tipo:"simbolo", texto:"¥",   cor:"#BC002D" },
  "USDCNY=X": { tipo:"simbolo", texto:"元",  cor:"#DE2910" },
  "GBPJPY=X": { tipo:"simbolo", texto:"£",   cor:"#C8102E" },
  "EURJPY=X": { tipo:"simbolo", texto:"€",   cor:"#003399" },
  "EURGBP=X": { tipo:"simbolo", texto:"€",   cor:"#003399" },
  "AUDUSD=X": { tipo:"simbolo", texto:"A$",  cor:"#00843D" },
  "NZDUSD=X": { tipo:"simbolo", texto:"NZ$", cor:"#00247D" },
  "USDCAD=X": { tipo:"simbolo", texto:"C$",  cor:"#FF0000" },
  "USDCHF=X": { tipo:"simbolo", texto:"Fr",  cor:"#DA291C" },
  "AUDJPY=X": { tipo:"simbolo", texto:"A$",  cor:"#00843D" },
  "CHFJPY=X": { tipo:"simbolo", texto:"Fr",  cor:"#DA291C" },
  "USDMXN=X": { tipo:"simbolo", texto:"MX$", cor:"#006341" },
  "USDINR=X": { tipo:"simbolo", texto:"₹",   cor:"#FF9933" },
  "USDKRW=X": { tipo:"simbolo", texto:"₩",   cor:"#003478" },
  "USDSGD=X": { tipo:"simbolo", texto:"S$",  cor:"#EF3340" },
  "USDHKD=X": { tipo:"simbolo", texto:"HK$", cor:"#A8112D" },
  "USDZAR=X": { tipo:"simbolo", texto:"ZAR", cor:"#007A4D" },
};

// Ícone circular de um ativo nos cards do dashboard (32x32 por padrão) —
// cripto/ação carregam o logo real; commodity/forex e qualquer ticker sem
// entrada no mapa (ou cuja imagem falhe ao carregar) caem no círculo com
// símbolo/inicial, sempre pela cor de fallback certa.
// As bandeiras, recortadas num círculo. Simplificadas de propósito: a
// 26px, detalhe de estrela ou de faixa fina some e só suja o desenho.
const BANDEIRAS = {
  br: (
    <>
      <rect width="32" height="32" fill="#009C3B"/>
      <path d="M16 4.5 29 16 16 27.5 3 16Z" fill="#FFDF00"/>
      <circle cx="16" cy="16" r="5.4" fill="#002776"/>
      <path d="M10.9 14.1c3.6-1.4 7.4-.6 10 1.6" stroke="#fff" strokeWidth="1.3" fill="none"/>
    </>
  ),
  us: (
    <>
      <rect width="32" height="32" fill="#fff"/>
      {[0,2,4,6,8,10,12].map(i => (
        <rect key={i} y={i*2.46} width="32" height="2.46" fill="#B22234"/>
      ))}
      <rect width="14" height="17.2" fill="#3C3B6E"/>
    </>
  ),
  jp: (
    <>
      <rect width="32" height="32" fill="#fff"/>
      <circle cx="16" cy="16" r="8.6" fill="#BC002D"/>
    </>
  ),
  // Hong Kong: a bauínia de cinco pétalas vira cinco pontos à 26px — a
  // flor desenhada de verdade some. O que se reconhece é o vermelho com
  // a figura branca no centro.
  hk: (
    <>
      <rect width="32" height="32" fill="#DE2910"/>
      {[0,1,2,3,4].map(i => {
        const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={16 + Math.cos(ang) * 6.4} cy={16 + Math.sin(ang) * 6.4} r="2.5" fill="#fff"/>;
      })}
    </>
  ),
  cn: (
    <>
      <rect width="32" height="32" fill="#DE2910"/>
      <circle cx="10" cy="11" r="4" fill="#FFDE00"/>
      <circle cx="18.5" cy="6.5" r="1.6" fill="#FFDE00"/>
      <circle cx="22" cy="11" r="1.6" fill="#FFDE00"/>
      <circle cx="22" cy="16.5" r="1.6" fill="#FFDE00"/>
      <circle cx="18.5" cy="20.5" r="1.6" fill="#FFDE00"/>
    </>
  ),
  kr: (
    <>
      <rect width="32" height="32" fill="#fff"/>
      <path d="M16 8.2a7.8 7.8 0 0 1 0 15.6 3.9 3.9 0 0 1 0-7.8 3.9 3.9 0 0 0 0-7.8Z" fill="#CD2E3A"/>
      <path d="M16 8.2a3.9 3.9 0 0 1 0 7.8 3.9 3.9 0 0 0 0 7.8 7.8 7.8 0 0 1 0-15.6Z" fill="#0047A0"/>
    </>
  ),
  in: (
    <>
      <rect width="32" height="32" fill="#fff"/>
      <rect width="32" height="10.67" fill="#FF9933"/>
      <rect y="21.33" width="32" height="10.67" fill="#138808"/>
      <circle cx="16" cy="16" r="3.4" fill="none" stroke="#000080" strokeWidth="1.3"/>
    </>
  ),
  au: (
    <>
      <rect width="32" height="32" fill="#00247D"/>
      <g stroke="#fff" strokeWidth="2.6"><path d="M0 0 14 9M14 0 0 9"/></g>
      <g stroke="#CF142B" strokeWidth="1.1"><path d="M0 0 14 9M14 0 0 9"/></g>
      <path d="M7 1.2v6.6M1 4.5h12" stroke="#fff" strokeWidth="3.4"/>
      <path d="M7 1.2v6.6M1 4.5h12" stroke="#CF142B" strokeWidth="1.5"/>
      <circle cx="9" cy="23" r="2.4" fill="#fff"/>
      <circle cx="21" cy="12" r="1.5" fill="#fff"/>
      <circle cx="25" cy="19" r="1.5" fill="#fff"/>
      <circle cx="20" cy="25" r="1.5" fill="#fff"/>
    </>
  ),
  gb: (
    <>
      <rect width="32" height="32" fill="#00247D"/>
      <path d="M0 0 32 32M32 0 0 32" stroke="#fff" strokeWidth="6.4"/>
      <path d="M0 0 32 32M32 0 0 32" stroke="#CF142B" strokeWidth="3"/>
      <path d="M16 0v32M0 16h32" stroke="#fff" strokeWidth="10.6"/>
      <path d="M16 0v32M0 16h32" stroke="#CF142B" strokeWidth="6.4"/>
    </>
  ),
  de: (
    <>
      <rect width="32" height="10.67" fill="#000"/>
      <rect y="10.67" width="32" height="10.67" fill="#DD0000"/>
      <rect y="21.33" width="32" height="10.67" fill="#FFCE00"/>
    </>
  ),
  fr: (
    <>
      <rect width="10.67" height="32" fill="#0055A4"/>
      <rect x="10.67" width="10.67" height="32" fill="#fff"/>
      <rect x="21.33" width="10.67" height="32" fill="#EF4135"/>
    </>
  ),
  es: (
    <>
      <rect width="32" height="32" fill="#AA151B"/>
      <rect y="8" width="32" height="16" fill="#F1BF00"/>
    </>
  ),
  it: (
    <>
      <rect width="10.67" height="32" fill="#008C45"/>
      <rect x="10.67" width="10.67" height="32" fill="#F4F5F0"/>
      <rect x="21.33" width="10.67" height="32" fill="#CD212A"/>
    </>
  ),
  eu: (
    <>
      <rect width="32" height="32" fill="#003399"/>
      {Array.from({ length: 12 }, (_, i) => {
        const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={16 + Math.cos(ang) * 9} cy={16 + Math.sin(ang) * 9} r="1.5" fill="#FFCC00"/>;
      })}
    </>
  ),
  ca: (
    <>
      <rect width="32" height="32" fill="#fff"/>
      <rect width="8" height="32" fill="#D80621"/>
      <rect x="24" width="8" height="32" fill="#D80621"/>
      {/* Folha simplificada: a de verdade tem 11 pontas e vira borrão a 26px */}
      <path d="M16 7.5l2.2 5 4-1.4-1.6 4.3 3.4 1.4-3.4 2.6 1 2.2-4.2-.7.3 4.6h-3.4l.3-4.6-4.2.7 1-2.2L8 18.8l3.4-2.6-1.6-4.3 4 1.4Z" fill="#D80621"/>
    </>
  ),
  mx: (
    <>
      <rect width="10.67" height="32" fill="#006847"/>
      <rect x="10.67" width="10.67" height="32" fill="#fff"/>
      <rect x="21.33" width="10.67" height="32" fill="#CE1126"/>
      <circle cx="16" cy="16" r="3.2" fill="none" stroke="#8C6239" strokeWidth="1.2"/>
    </>
  ),
  // ── As 8 que entraram com o ícone duplo de par de moedas ──
  // Nenhuma delas tem bolsa no globo: entraram porque CHF, NZD, ARS, NOK,
  // SEK, SGD, TRY e ZAR aparecem em pares do catálogo (USDCHF=X, NZDUSD=X,
  // USDARS=X, …) e sem a bandeira o par cairia no fallback de texto.
  ch: (
    <>
      <rect width="32" height="32" fill="#D52B1E"/>
      <rect x="13.6" y="7" width="4.8" height="18" fill="#fff"/>
      <rect x="7" y="13.6" width="18" height="4.8" fill="#fff"/>
    </>
  ),
  nz: (
    <>
      <rect width="32" height="32" fill="#00247D"/>
      {/* Cantão da Union Jack reduzido a uma cruz: as diagonais somem a 26px */}
      <rect width="14" height="9.5" fill="#00247D"/>
      <rect y="3.4" width="14" height="2.7" fill="#fff"/>
      <rect x="5.6" width="2.7" height="9.5" fill="#fff"/>
      <rect y="4.1" width="14" height="1.3" fill="#CC142B"/>
      <rect x="6.3" width="1.3" height="9.5" fill="#CC142B"/>
      {/* As 4 estrelas do Cruzeiro do Sul, como pontos */}
      {[[23,9],[26,17],[21,21],[24,25]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#CC142B" stroke="#fff" strokeWidth=".6"/>
      ))}
    </>
  ),
  ar: (
    <>
      <rect width="32" height="32" fill="#74ACDF"/>
      <rect y="10.67" width="32" height="10.67" fill="#fff"/>
      <circle cx="16" cy="16" r="3.4" fill="#F6B40E"/>
    </>
  ),
  no: (
    <>
      <rect width="32" height="32" fill="#BA0C2F"/>
      {/* Cruz nórdica: o braço vertical fica à esquerda do centro */}
      <rect x="8.5" width="7" height="32" fill="#fff"/>
      <rect y="12.5" width="32" height="7" fill="#fff"/>
      <rect x="10.3" width="3.4" height="32" fill="#00205B"/>
      <rect y="14.3" width="32" height="3.4" fill="#00205B"/>
    </>
  ),
  se: (
    <>
      <rect width="32" height="32" fill="#006AA7"/>
      <rect x="9.5" width="5" height="32" fill="#FECC02"/>
      <rect y="13.5" width="32" height="5" fill="#FECC02"/>
    </>
  ),
  sg: (
    <>
      <rect width="32" height="32" fill="#fff"/>
      <rect width="32" height="16" fill="#EF3340"/>
      {/* Crescente por subtração: um círculo branco por cima do vermelho */}
      <circle cx="9" cy="8" r="5.2" fill="#fff"/>
      <circle cx="11.4" cy="8" r="5.2" fill="#EF3340"/>
      {[[17.5,5.4],[21.5,5.4],[19.5,8.2],[18.2,11],[20.8,11]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r="1" fill="#fff"/>
      ))}
    </>
  ),
  tr: (
    <>
      <rect width="32" height="32" fill="#E30A17"/>
      <circle cx="13.5" cy="16" r="6" fill="#fff"/>
      <circle cx="16.2" cy="16" r="4.8" fill="#E30A17"/>
      <circle cx="22.5" cy="16" r="2.2" fill="#fff"/>
    </>
  ),
  za: (
    <>
      <rect width="32" height="32" fill="#002395"/>
      <rect width="32" height="16" fill="#DE3831"/>
      {/* O Y deitado, simplificado: faixa verde com bainha branca */}
      <path d="M0 10h8l9 6-9 6H0z" fill="#fff"/>
      <path d="M0 12.2h7.2l6.4 3.8-6.4 3.8H0z" fill="#007A4D"/>
      <path d="M13.6 16h18.4v0" stroke="#007A4D" strokeWidth="4.4"/>
      <path d="M0 3.5 6.5 8H0z" fill="#000"/>
    </>
  ),
};

// A bandeira é desenhada em 32x32; aqui ela é encolhida e recortada dentro
// de um círculo de raio `r` centrado em (cx, cy). Serve tanto pro ícone de
// um país só quanto pras duas metades do par de moedas.
function BandeiraRecortada({ pais, cx, cy, r, id }){
  const desenho = BANDEIRAS[pais];
  if(!desenho) return null;
  const escala = (r * 2) / 32;
  return (
    <>
      <defs><clipPath id={id}><circle cx={cx} cy={cy} r={r}/></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${cx - r}, ${cy - r}) scale(${escala})`}>{desenho}</g>
      </g>
      {/* Aro escuro: sem ele a parte branca da bandeira dos EUA se funde
          com o fundo claro no tema light e a borda do círculo desaparece. */}
      <circle cx={cx} cy={cy} r={r - 0.7} fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="1.4"/>
    </>
  );
}

// Cor do círculo de fallback quando o ativo não tem cor conhecida. Derivada
// do TICKER, não sorteada: o mesmo ativo precisa ter sempre a mesma cor, ou
// a lista piscaria de cor a cada renderização. A paleta é fechada — são as
// cores do design system do projeto, nenhuma inventada.
const CORES_DE_FALLBACK = ["#2962ff", "#4d8bff", "#26a69a", "#ef5350", "#787b86"];

export function corDoTicker(ticker){
  const texto = String(ticker || "");
  let soma = 0;
  for(let i = 0; i < texto.length; i++) soma = (soma * 31 + texto.charCodeAt(i)) >>> 0;
  return CORES_DE_FALLBACK[soma % CORES_DE_FALLBACK.length];
}

function IconeAtivoBase({ ticker, simbolo, corPadrao, tamanho=32 }){
  const [erro, setErro] = useState(false);
  const info = ICONE_ATIVO_INFO[ticker];
  const commodity = desenhoDaCommodity(ticker);
  const par = moedasDoPar(ticker);
  const cor = commodity?.cor || info?.cor || corPadrao || corDoTicker(ticker);

  // Par de moedas: as DUAS bandeiras, sobrepostas. A base na frente e à
  // esquerda, a cotada atrás e à direita — mesma ordem em que o par se lê
  // ("EURUSD" = quantos dólares vale um euro), pra que o ícone não
  // contradiga o texto ao lado dele.
  //
  // Vem ANTES da checagem de `info`: alguns pares já tinham entrada de
  // símbolo no mapa (USDJPY=X → "¥"), e esse símbolo mostrava só metade
  // do par. As entradas continuam lá porque ainda servem de fallback se
  // uma das moedas não estiver no mapa de países.
  if(par){
    const raio = tamanho >= 24 ? 10 : 9;
    return (
      <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" style={{flexShrink:0}}
           role="img" aria-label={`${par.base.nome} / ${par.cotada.nome}`}>
        {/* A cotada primeiro: fica por baixo na ordem de pintura do SVG */}
        <BandeiraRecortada pais={par.cotada.pais} cx={32 - raio} cy="16" r={raio}
                           id={`par-${ticker}-b-${tamanho}`}/>
        {/* Vão entre as duas: um círculo um pouco maior, da cor do card,
            atrás da bandeira da frente. Sem ele as duas se encostam e o
            desenho vira uma mancha só. */}
        <circle cx={raio} cy="16" r={raio + 1.4} fill="var(--fundo-card, #131722)"/>
        <BandeiraRecortada pais={par.base.pais} cx={raio} cy="16" r={raio}
                           id={`par-${ticker}-a-${tamanho}`}/>
      </svg>
    );
  }

  // Commodity: desenho próprio, num círculo com a cor da matéria ao fundo.
  if(commodity){
    return (
      <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" style={{flexShrink:0}}
           role="img" aria-label={simbolo||ticker}>
        <circle cx="16" cy="16" r="16" fill={commodity.cor+"22"}/>
        <g transform="translate(4, 4) scale(1)">{commodity.conteudo}</g>
      </svg>
    );
  }

  if(info?.tipo==="img" && !erro){
    return (
      <img
        src={info.url}
        alt={simbolo||ticker}
        width={tamanho}
        height={tamanho}
        style={{width:tamanho,height:tamanho,borderRadius:"50%",objectFit:"cover",flexShrink:0,background:"#fff"}}
        // lazy + async: a lista de busca mostra dezenas de linhas, e sem
        // isto o navegador baixava todos os logos de uma vez ao abrir o
        // dropdown. Quem não rolou até lá não paga por eles.
        loading="lazy"
        decoding="async"
        onError={()=>setErro(true)}
      />
    );
  }

  if(info?.tipo==="bandeira" && BANDEIRAS[info.pais]){
    return (
      <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" style={{flexShrink:0}}
           role="img" aria-label={simbolo||ticker}>
        <BandeiraRecortada pais={info.pais} cx="16" cy="16" r="16" id={`band-${info.pais}-${tamanho}`}/>
      </svg>
    );
  }

  const texto = info?.tipo==="simbolo" ? info.texto : (simbolo?.[0] || "?");
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" style={{flexShrink:0}}>
      <circle cx="16" cy="16" r="16" fill={cor+"26"}/>
      <text x="16" y="17" textAnchor="middle" dominantBaseline="middle" fill={cor} fontSize={texto.length>2?9:texto.length>1?11:14} fontWeight="800" fontFamily="var(--font-b)">{texto}</text>
    </svg>
  );
}

// memo: a tabela do dashboard redesenha a cada tick de cotação, e o ícone
// não depende do preço — sem isto, 70 ícones (vários deles SVG com dezenas
// de nós) eram recriados a cada atualização de preço. As props são todas
// primitivas, então a comparação rasa do memo já basta.
export const IconeAtivo = memo(IconeAtivoBase);
