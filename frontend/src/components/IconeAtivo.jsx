import { useState } from "react";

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
  // Ações B3 — o Clearbit (logo.clearbit.com) saiu do ar de vez (nem o DNS
  // resolve mais, confirmado testando direto), então usa o serviço de
  // favicon do Google — não pede chave/cadastro e é estável há anos. Mesma
  // cor de fallback pras seis (identidade "ação BR" genérica; a cor de
  // marca de cada empresa só importava enquanto o quadradinho de 1 letra
  // era a única opção).
  "PETR4.SA": { tipo:"img", url:"https://www.google.com/s2/favicons?domain=petrobras.com.br&sz=128",     cor:"#003087" },
  "VALE3.SA": { tipo:"img", url:"https://www.google.com/s2/favicons?domain=vale.com&sz=128",             cor:"#003087" },
  "ITUB4.SA": { tipo:"img", url:"https://www.google.com/s2/favicons?domain=itau.com.br&sz=128",          cor:"#003087" },
  "BBDC4.SA": { tipo:"img", url:"https://www.google.com/s2/favicons?domain=bradesco.com.br&sz=128",      cor:"#003087" },
  "WEGE3.SA": { tipo:"img", url:"https://www.google.com/s2/favicons?domain=weg.net&sz=128",               cor:"#003087" },
  "MGLU3.SA": { tipo:"img", url:"https://www.google.com/s2/favicons?domain=magazineluiza.com.br&sz=128", cor:"#003087" },
  // ── Mais 27 ações da B3 ──
  // Cada domínio aqui foi VERIFICADO contra o serviço do Google antes de
  // entrar: baixei o favicon de cada um e confirmei que volta HTTP 200 com
  // imagem, em vez do 404 que o serviço dá pra domínio sem ícone. Quatro
  // candidatas ficaram de fora justamente por darem 404 e seguem no
  // círculo com a letra: BRAP4 (Bradespar), BRKM5 (Braskem), IRBR3 (IRB) e
  // SMTO3 (São Martinho). Chutar domínio sem conferir encheria a lista de
  // quadradinhos vazios — ou pior, do logo de outra empresa.
  "ALPA4.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=alpargatas.com.br&sz=128", cor:"#003087" },
  "AZZA3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=azzas2154.com.br&sz=128", cor:"#003087" },
  "BEEF3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=minervafoods.com&sz=128", cor:"#003087" },
  "BPAC11.SA":  { tipo:"img", url:"https://www.google.com/s2/favicons?domain=btgpactual.com&sz=128", cor:"#003087" },
  "BRAV3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=bravaenergia.com&sz=128", cor:"#003087" },
  "COGN3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=cogna.com.br&sz=128", cor:"#003087" },
  "CPFE3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=cpfl.com.br&sz=128", cor:"#003087" },
  "CPLE3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=copel.com&sz=128", cor:"#003087" },
  "CYRE3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=cyrela.com.br&sz=128", cor:"#003087" },
  "DXCO3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=dexco.com.br&sz=128", cor:"#003087" },
  "ECOR3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=ecorodovias.com.br&sz=128", cor:"#003087" },
  "ENEV3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=eneva.com.br&sz=128", cor:"#003087" },
  "ENGI11.SA":  { tipo:"img", url:"https://www.google.com/s2/favicons?domain=energisa.com.br&sz=128", cor:"#003087" },
  "GOAU4.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=gerdau.com.br&sz=128", cor:"#003087" },
  "HYPE3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=hypera.com.br&sz=128", cor:"#003087" },
  "ITSA4.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=itausa.com.br&sz=128", cor:"#003087" },
  "KLBN11.SA":  { tipo:"img", url:"https://www.google.com/s2/favicons?domain=klabin.com.br&sz=128", cor:"#003087" },
  "MBRF3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=marfrig.com.br&sz=128", cor:"#003087" },
  "MRVE3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=mrv.com.br&sz=128", cor:"#003087" },
  "MULT3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=multiplan.com.br&sz=128", cor:"#003087" },
  "RDOR3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=rededorsaoluiz.com.br&sz=128", cor:"#003087" },
  "SBSP3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=sabesp.com.br&sz=128", cor:"#003087" },
  "SLCE3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=slcagricola.com.br&sz=128", cor:"#003087" },
  "TAEE11.SA":  { tipo:"img", url:"https://www.google.com/s2/favicons?domain=taesa.com.br&sz=128", cor:"#003087" },
  "TOTS3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=totvs.com&sz=128", cor:"#003087" },
  "VBBR3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=vibraenergia.com.br&sz=128", cor:"#003087" },
  "YDUQ3.SA":   { tipo:"img", url:"https://www.google.com/s2/favicons?domain=yduqs.com.br&sz=128", cor:"#003087" },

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

  // Commodities e forex — sem logo de empresa, símbolo dentro do círculo.
  // Cor de cada uma remete à própria commodity (ouro amarelo, cobre
  // alaranjado, WTI x Brent em tons diferentes de petróleo etc.) em vez de
  // todas caírem no mesmo cinza genérico — mais fácil de reconhecer de
  // relance na lista/ticker.
  "GC=F":     { tipo:"simbolo", texto:"Au",  cor:"#FFD700" },
  "SI=F":     { tipo:"simbolo", texto:"Ag",  cor:"#C0C0C0" },
  "HG=F":     { tipo:"simbolo", texto:"Cu",  cor:"#B87333" },
  "PL=F":     { tipo:"simbolo", texto:"Pt",  cor:"#A9B4C2" },
  "CL=F":     { tipo:"simbolo", texto:"WTI", cor:"#4A4A4A" },
  "BZ=F":     { tipo:"simbolo", texto:"BRT", cor:"#1B3A57" },
  "NG=F":     { tipo:"simbolo", texto:"Gás", cor:"#4A90D9" },
  "ZC=F":     { tipo:"simbolo", texto:"Mi",  cor:"#F4C430" },
  "ZS=F":     { tipo:"simbolo", texto:"Sj",  cor:"#7CB342" },
  "KC=F":     { tipo:"simbolo", texto:"Ca",  cor:"#6F4E37" },
  "SB=F":     { tipo:"simbolo", texto:"Aç",  cor:"#E8B4B8" },
  "CT=F":     { tipo:"simbolo", texto:"Al",  cor:"#D7DEE6" },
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
};

export function IconeAtivo({ ticker, simbolo, corPadrao, tamanho=32 }){
  const [erro, setErro] = useState(false);
  const info = ICONE_ATIVO_INFO[ticker];
  const cor = info?.cor || corPadrao || "#5A7299";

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
    const id = `band-${info.pais}-${tamanho}`;
    return (
      <svg width={tamanho} height={tamanho} viewBox="0 0 32 32" style={{flexShrink:0}}
           role="img" aria-label={simbolo||ticker}>
        <defs><clipPath id={id}><circle cx="16" cy="16" r="16"/></clipPath></defs>
        <g clipPath={`url(#${id})`}>{BANDEIRAS[info.pais]}</g>
        {/* Aro escuro: sem ele a parte branca da bandeira dos EUA se funde
            com o fundo claro no tema light e a borda do círculo desaparece. */}
        <circle cx="16" cy="16" r="15.3" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="1.4"/>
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
