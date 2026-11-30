/* Teoria de acordes do Hinário: formação, campo harmônico, função, desenhos por instrumento. Tudo local, sem API. */
(function(G){
"use strict";
var LET="CDEFGAB",LPC=[0,2,4,5,7,9,11],PT={C:"Dó",D:"Ré",E:"Mi",F:"Fá",G:"Sol",A:"Lá",B:"Si"};
function pcOf(n){var m=/^([A-G])([#b]*)/.exec(n);if(!m)return -1;var p=LPC[LET.indexOf(m[1])];for(var i=0;i<m[2].length;i++)p+=m[2][i]==="#"?1:-1;return (p+120)%12}
function spell(rootName,steps,semis){var li=LET.indexOf(rootName[0]),L=LET[(li+steps)%7],tgt=(pcOf(rootName)+semis)%12,d=((tgt-LPC[LET.indexOf(L)]+18)%12)-6;
  return L+(d>0?"#".repeat(d):"b".repeat(-d))}
function nomePt(n){return PT[n[0]]+n.slice(1).replace(/#/g,"♯").replace(/b/g,"♭")}
function bonito(n){return n.replace(/#/g,"♯").replace(/(^[A-G])b/,"$1♭")}

/* Intervalos possíveis: semitons, passos de letra, rótulo e nome */
var IV={
 1:[0,0,"1","Fundamental"], b3:[3,2,"♭3","Terça menor"], 3:[4,2,"3","Terça maior"], 2:[2,1,"2","Segunda maior"], 4:[5,3,"4","Quarta justa"],
 5:[7,4,"5","Quinta justa"], b5:[6,4,"♭5","Quinta diminuta"], "#5":[8,4,"♯5","Quinta aumentada"], 6:[9,5,"6","Sexta maior"],
 bb7:[9,6,"°7","Sétima diminuta"], b7:[10,6,"♭7","Sétima menor"], 7:[11,6,"7","Sétima maior"],
 b9:[13,1,"♭9","Nona menor"], 9:[14,1,"9","Nona"], "#9":[15,1,"♯9","Nona aumentada"], 11:[17,3,"11","Décima primeira"], "#11":[18,3,"♯11","Décima primeira aumentada"],
 b13:[20,5,"♭13","Décima terceira menor"], 13:[21,5,"13","Décima terceira"]};

var RE=/^([A-G][#b]?)([^\/]*)(?:\/([A-G][#b]?))?$/;
function analisa(txt){
  var m=RE.exec(String(txt).trim());if(!m)return null;
  var raiz=m[1],orig=m[2],s=orig.replace(/[()\s]/g,"").replace(/°/g,"dim").replace(/ø/g,"m7b5").replace(/7M|M7|7\+|Δ/g,"maj7").replace(/^M(?!aj)/,"").replace(/-5/g,"b5").replace(/\+5/g,"#5");
  var minor=/^(m|min)(?!aj)/.test(s),dim=/dim/.test(s),hd=/m7b5/.test(s),aug=/aug|^\+|#5/.test(s),
      sus2=/sus2/.test(s),sus4=!sus2&&(/sus/.test(s)||/(^|[^1])4/.test(s)),power=s==="5",
      maj7=/maj/.test(s),add=/add/.test(s),six=/(^|[^1])6/.test(s);
  var t=["1"];
  if(power)t.push("5");
  else{
    t.push(sus4?"4":sus2?"2":(minor||dim||hd)?"b3":"3");
    t.push((dim||hd||/b5/.test(s))?"b5":aug?"#5":"5");
    if(six&&!/13/.test(s))t.push("6");
    var ext=/9|11|13/.test(s.replace(/add\d+/,"").replace(/6\/?9/,"6"));
    if(dim&&/7/.test(s)&&!hd)t.push("bb7");
    else if(maj7)t.push("7");
    else if(/7/.test(s)||hd||ext)t.push("b7");
    if(/b9/.test(s))t.push("b9");else if(/#9/.test(s))t.push("#9");else if(/9/.test(s))t.push("9");
    if(/#11/.test(s))t.push("#11");else if(/11/.test(s))t.push("11");
    if(/b13/.test(s))t.push("b13");else if(/13/.test(s))t.push("13");
  }
  var notas=t.map(function(k){var v=IV[k];return {k:k,semi:v[0],grau:v[2],nome:v[3],nota:spell(raiz,v[1],v[0]),pc:(pcOf(raiz)+v[0])%12}});
  var tipo=power?"power":dim&&!hd?"dim":hd?"hd":aug?"aug":sus4||sus2?"sus":minor?"menor":"maior";
  var tem7=t.indexOf("b7")>=0,tem7M=t.indexOf("7")>=0;
  var desc={maior:"Maior",menor:"Menor",dim:"Diminuto",hd:"Meio-diminuto",aug:"Aumentado",sus:sus4?"Suspenso com quarta":"Suspenso com segunda",power:"Quinta (power chord)"}[tipo];
  if(tipo==="maior"&&tem7)desc="Maior com sétima menor";else if(tipo==="dim"&&t.indexOf("bb7")>=0)desc="Diminuto com sétima";
  else if(tem7&&tipo!=="hd")desc+=" com sétima menor";else if(tem7M)desc+=" com sétima maior";
  if(t.indexOf("6")>=0)desc+=" e sexta";if(/9/.test(t.join()))desc+=" e nona";
  var baixo=m[3]||null;
  return {txt:raiz+orig+(baixo?"/"+baixo:""),raiz:raiz,suf:orig,baixo:baixo,notas:notas,tipo:tipo,dom:tipo==="maior"&&tem7,desc:desc,
    pcs:notas.map(function(n){return n.pc}),baixoPc:baixo?pcOf(baixo):pcOf(raiz)};
}

/* Tonalidade e campo harmônico */
function tom(txt){var m=/^([A-G][#b]?)(m(?!aj))?/.exec(String(txt||"").trim());if(!m)return null;
  var menor=!!m[2],r=m[1],S=menor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],Q=menor?["m","°","","m","m","",""]:["","m","m","","","m","°"],
      R=menor?["i","ii°","III","iv","v","VI","VII"]:["I","ii","iii","IV","V","vi","vii°"];
  var campo=S.map(function(s,i){var n=spell(r,i,s);return {grau:i+1,rom:R[i],nome:n+Q[i],raiz:n,pc:(pcOf(r)+s)%12,q:Q[i]}});
  return {raiz:r,menor:menor,nome:nomePt(r)+(menor?" menor":" maior"),cifra:r+(menor?"m":""),campo:campo,pc:pcOf(r)};
}
var ROM=["I","II","III","IV","V","VI","VII"];
var FUN_MAIOR={1:["Tônica","T","Centro do tom: é a casa, o ponto de repouso."],2:["Supertônica","S","Função de subdominante: afasta da tônica e prepara a dominante."],
  3:["Mediante","T","Parente da tônica: repousa, mas com cor mais suave."],4:["Subdominante","S","Afasta da tônica e abre caminho, sem ainda pedir resolução."],
  5:["Dominante","D","Cria tensão e pede para voltar à tônica."],6:["Superdominante","T","Relativo da tônica: quase tão estável, com leve tensão."],
  7:["Sensível","D","Muito instável, empurra para a tônica um semitom acima."]};
var FUN_MENOR={1:["Tônica","T","Centro do tom menor: ponto de repouso."],2:["Supertônica","S","Prepara a dominante com bastante tensão."],
  3:["Mediante","T","Relativo maior da tônica: repouso com brilho."],4:["Subdominante","S","Afasta da tônica com cor melancólica."],
  5:["Dominante","D","Pede volta à tônica. No tom menor costuma virar maior (com sétima)."],6:["Superdominante","S","Cor ampla e emotiva, prepara a dominante."],
  7:["Subtônica","D","Leva de volta à tônica ou ao relativo maior."]};
var GRUPO={T:"Tônica",S:"Subdominante",D:"Dominante"};
var BARRAS={T:[5,1],S:[3,2],D:[1,4],sec:[1,4],emp:[2,3],dim:[0,5],cro:[1,4]};

function contexto(ac,tk){
  if(!ac||!tk)return null;
  var iv=(pcOf(ac.raiz)-tk.pc+12)%12,campo=tk.campo,deg=-1;
  for(var i=0;i<7;i++)if((campo[i].pc-tk.pc+12)%12===iv)deg=i;
  var menorAc=ac.tipo==="menor"||ac.tipo==="hd",majAc=ac.tipo==="maior";
  var r={grau:deg+1,tipo:"",rotulo:"",curto:"",texto:"",grupo:"",barras:[2,3],alvo:null,grauTxt:""};
  var bate=deg>=0&&(function(q){return (q===""&&(majAc||ac.tipo==="sus"||ac.tipo==="power"))||(q==="m"&&(menorAc||ac.tipo==="sus"))||(q==="°"&&(ac.tipo==="dim"||ac.tipo==="hd"))})(campo[deg].q);
  var dom5=tk.menor&&deg===4&&majAc; /* V maior no tom menor (harmônico) */
  if(deg>=0&&(bate||dom5)&&!(ac.dom&&deg!==4&&!(tk.menor&&deg===6))){
    var f=(tk.menor?FUN_MENOR:FUN_MAIOR)[deg+1];
    r.tipo=f[1];r.rotulo=f[0];r.texto=f[2];r.grupo=GRUPO[f[1]];r.barras=BARRAS[f[1]];
    if(f[1]==="T"&&deg>0)r.barras=[4,1];
    r.grauTxt=(deg+1)+"º grau de "+tk.raiz+(tk.menor?"m":"");
    return r;
  }
  /* dominante secundária: acorde maior cuja quinta abaixo é um grau do campo */
  if(majAc||ac.dom){
    var alvoPc=(pcOf(ac.raiz)+5)%12;
    for(var j=0;j<7;j++)if(campo[j].pc===alvoPc&&j>0&&campo[j].q!=="°"){
      r.tipo="sec";r.rotulo="Dominante secundária";r.curto="V/"+ROM[j];r.alvo=campo[j].nome;r.grupo="Dominante";r.barras=BARRAS.sec;
      r.texto="Não pertence ao tom: é a dominante de "+campo[j].nome+" ("+ROM[j]+"). Cria tensão que resolve nele.";r.grauTxt="V do "+ROM[j]+" grau";return r}
  }
  if(ac.tipo==="dim"){r.tipo="dim";r.rotulo="Diminuto de passagem";r.grupo="Dominante";r.barras=BARRAS.dim;
    r.texto="Acorde de ligação: costuma subir meio tom para o acorde seguinte.";r.grauTxt="fora do tom";return r}
  var emp={0:"i",3:"♭III",5:"iv",8:"♭VI",10:"♭VII",2:"ii°",7:"v"};
  if(!tk.menor&&emp[iv]&&(iv!==0||menorAc)&&(iv!==5||menorAc)&&(iv!==7||menorAc)){
    r.tipo="emp";r.rotulo="Empréstimo modal";r.curto=emp[iv];r.grupo="Subdominante";r.barras=BARRAS.emp;
    r.texto="Vem do tom menor paralelo ("+tk.raiz+"m). Dá um colorido emotivo e costuma voltar para "+tk.cifra+".";r.grauTxt=emp[iv]+" emprestado";return r}
  if(ac.dom&&iv===1){r.tipo="sec";r.rotulo="Substituto trítono";r.curto="subV";r.alvo=tk.cifra;r.grupo="Dominante";r.barras=BARRAS.sec;
    r.texto="Faz o papel da dominante, descendo meio tom até "+tk.cifra+".";r.grauTxt="subV de "+tk.cifra;return r}
  r.tipo="cro";r.rotulo="Acorde cromático";r.grupo="Cor";r.barras=BARRAS.cro;r.texto="Fica fora do campo harmônico de "+tk.cifra+": usado para colorir ou modular.";r.grauTxt="fora do tom";
  return r;
}
function carater(ac){
  var C={maior:["Maior","Brilhante e aberto"],menor:["Menor","Suave e introspectivo"],dim:["Diminuto","Instável e tenso"],hd:["Meio-diminuto","Sombrio, prepara a dominante"],
    aug:["Aumentado","Suspenso e misterioso"],sus:["Suspenso","Em suspensão, sem terça"],power:["Quinta","Neutro e firme"]}[ac.tipo];
  if(ac.dom)C=["Dominante","Tenso, pede resolução"];
  else if(ac.notas.some(function(n){return n.k==="7"}))C=[C[0],"Suave e sofisticado"];
  return {nome:C[0],texto:C[1]};
}
function substituicoes(ac,tk,cx){
  var out=[];if(!tk||!cx)return out;
  if(cx.tipo==="T"||cx.tipo==="S"||cx.tipo==="D"){
    var mesmo=tk.campo.filter(function(c,i){var f=(tk.menor?FUN_MENOR:FUN_MAIOR)[i+1][1];return f===cx.tipo&&c.grau!==cx.grau});
    mesmo.forEach(function(c){var d=(c.pc-pcOf(ac.raiz)+12)%12;
      out.push({cifra:c.nome,rom:c.rom,tipo:(d===3||d===9)?"Relativo":"Mesma função"})});
  }
  if(ac.dom||cx.tipo==="D"&&ac.tipo==="maior"){var NM=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"];
    out.push({cifra:NM[(pcOf(ac.raiz)+6)%12]+"7",rom:"subV",tipo:"Trítono"})}
  if(cx.tipo==="sec"&&cx.alvo){var alvo=analisa(cx.alvo);if(alvo){var vii=spell(alvo.raiz,6,11);out.push({cifra:vii+"°",rom:"vii°/"+cx.curto.split("/")[1],tipo:"Diminuto"})}}
  if(cx.tipo==="emp")tk.campo.forEach(function(c){if(c.pc===pcOf(ac.raiz))out.push({cifra:c.nome,rom:c.rom,tipo:"Versão do tom"})});
  return out.slice(0,4);
}
function dica(ac,tk,cx,seguinte){
  var n=ac.txt,I=tk?tk.cifra:"a tônica",V=tk?(tk.menor?tk.campo[4].raiz:tk.campo[4].nome):"";
  if(!cx)return n+" não tem tom de referência. Informe o tom do hino para ver a função.";
  switch(cx.tipo){
    case "T":return cx.grau===1?n+" soa como ponto de repouso. Bom para começar ou encerrar uma parte.":n+" dá repouso com cor mais suave. Pode trocar pelo "+I+" quando quiser variar.";
    case "S":return n+" afasta da tônica e prepara a dominante. Experimente seguir para "+V+(tk.menor?"":"")+" antes de voltar a "+I+".";
    case "D":return n+" pede resolução. Normalmente vai para "+I+(seguinte&&seguinte!==I?" (aqui segue para "+seguinte+")":"")+".";
    case "sec":return n+" puxa para "+(cx.alvo||I)+". Deixe-o resolver ali para soar natural.";
    case "emp":return n+" traz um tom mais emotivo. Funciona bem logo antes de voltar para "+I+".";
    case "dim":return n+" é de passagem: toque rápido, ligando dois acordes vizinhos.";
  }
  return n+" colore a harmonia. Escute com a melodia antes de fixar.";
}

/* Instrumentos */
var INSTR={
 violao:{nome:"Violão",cordas:[40,45,50,55,59,64],rot:"EADGBE",mute:true,baixo:true},
 teclado:{nome:"Teclado"},
 ukulele:{nome:"Ukulele",cordas:[67,60,64,69],rot:"GCEA",mute:false,baixo:false},
 cavaquinho:{nome:"Cavaquinho",cordas:[62,67,71,74],rot:"DGBD",mute:false,baixo:false},
 baixo:{nome:"Baixo"}
};
/* Desenhos mais conhecidos no violão (da 6ª para a 1ª corda; x = não tocar). Aparecem primeiro. */
var DIC_VIOLAO={
 "C":"x32010","C7":"x32310","Cmaj7":"x32000","Cadd9":"x32030","C/E":"032010","C/G":"332010","Csus4":"x33011","Cm":"x35543","C#m":"x46654","C#m7":"x46454",
 "D":"xx0232","D7":"xx0212","Dmaj7":"xx0222","Dm":"xx0231","Dm7":"xx0211","Dsus4":"xx0233","Dsus2":"xx0230","D/F#":"200232","D/A":"x00232","Db":"x46664",
 "E":"022100","E7":"020100","Em":"022000","Em7":"020000","Emaj7":"021100","Esus4":"022200","E/G#":"4x2100","E/B":"x22100","Eb":"x68886",
 "F":"133211","Fmaj7":"xx3210","F/A":"x03211","F/C":"x33211","Fm":"133111","F#":"244322","F#m":"244222","F#m7":"242222","F#7":"242322",
 "G":"320003","G7":"320001","Gmaj7":"320002","G/B":"x20003","Gm":"355333","G#m":"466444",
 "A":"x02220","A7":"x02020","Am":"x02210","Am7":"x02010","Amaj7":"x02120","Asus4":"x02230","Asus2":"x02200","A/C#":"x42220","A/E":"002220","Am/G":"302210","Am/E":"002210","Ab":"466544",
 "B":"x24442","B7":"x21202","Bm":"x24432","Bm7":"x24232","Bm7b5":"x2323x","Bb":"x13331","Bb7":"x13131","Bbm":"x13321"};
var DIC={violao:DIC_VIOLAO};
var CHAVE={"7M":"maj7","M7":"maj7","7+":"maj7","°":"dim","m7(b5)":"m7b5","ø":"m7b5"};
function chaveDic(txt){var t=txt;for(var k in CHAVE)t=t.split(k).join(CHAVE[k]);return t.replace(/[()]/g,"")}

/* Quais dedos usar: pestana no menor traste quando faltam dedos; até 4 dedos */
function dedilhado(fr){
  var notas=[],i;for(i=0;i<fr.length;i++)if(fr[i]>0)notas.push({i:i,f:fr[i]});
  var dedo=fr.map(function(){return 0}),pest=[];
  if(!notas.length)return {dedo:dedo,pest:pest,total:0};
  function pestana(fret,lista){var cs=lista.filter(function(n){return n.f===fret});if(cs.length<2)return null;
    var a=cs[0].i,b=cs[cs.length-1].i;for(var k=a;k<=b;k++)if(fr[k]>=0&&fr[k]<fret)return null;
    return {fret:fret,de:a,ate:b}}
  var livres=notas.slice(),mn=Math.min.apply(null,notas.map(function(n){return n.f}));
  if(livres.length>4){var p=pestana(mn,livres);if(p){pest.push(p);livres=livres.filter(function(n){return n.f!==mn})}}
  if(livres.length+pest.length>4){
    var cont={};livres.forEach(function(n){cont[n.f]=(cont[n.f]||0)+1});
    var melhor=null;for(var f in cont)if(cont[f]>=2&&(!melhor||cont[f]>cont[melhor]))melhor=+f;
    var p2=melhor&&pestana(melhor,livres);if(p2){pest.push(p2);livres=livres.filter(function(n){return n.f!==melhor})}}
  var total=livres.length+pest.length;
  /* numera em ordem de traste (grave para agudo) */
  var itens=livres.map(function(n){return {f:n.f,i:n.i}}).concat(pest.map(function(p){return {f:p.fret,i:p.de,p:p}}));
  itens.sort(function(a,b){return a.f-b.f||a.i-b.i});
  var d=0;itens.forEach(function(it){d=Math.min(4,Math.max(d+1,it.p===pest[0]&&pest.length&&it.p?1:d+1));
    if(it.p){it.p.dedo=d;for(var k=it.p.de;k<=it.p.ate;k++)if(fr[k]===it.p.fret)dedo[k]=d}else dedo[it.i]=d});
  return {dedo:dedo,pest:pest,total:total};
}

function desenhos(ac,inst){
  var I=INSTR[inst],cs=I.cordas,n=cs.length,req=ac.notas.filter(function(x){return x.k!=="5"}).map(function(x){return x.pc});
  if(ac.baixo&&req.indexOf(ac.baixoPc)<0&&I.baixo)req.push(ac.baixoPc);
  var ext=["13","11","b13","#11","9","b9","#9"];
  while(req.length>n){var cand=ac.notas.filter(function(x){return ext.indexOf(x.k)>=0&&req.indexOf(x.pc)>=0});
    if(cand.length)req.splice(req.indexOf(cand[0].pc),1);else if(req.indexOf(ac.pcs[0])>=0&&!I.baixo)req.splice(req.indexOf(ac.pcs[0]),1);else break}
  var permit=ac.pcs.slice();if(ac.baixo)permit.push(ac.baixoPc);
  var tem5=ac.notas.some(function(x){return x.k==="5"}),pc5=(pcOf(ac.raiz)+7)%12;
  var vistos={},res=[];
  function confere(fr){
    var soa=[],i;for(i=0;i<n;i++)if(fr[i]>=0)soa.push((cs[i]+fr[i])%12);
    if(soa.length<Math.min(n,4))return null;
    for(i=0;i<soa.length;i++)if(permit.indexOf(soa[i])<0)return null;
    for(i=0;i<req.length;i++)if(soa.indexOf(req[i])<0)return null;
    if(I.baixo&&soa[0]!==ac.baixoPc)return null;
    return soa;
  }
  function guarda(fr,extra){
    var key=fr.join(",");if(vistos[key])return;
    var soa=confere(fr);if(!soa)return;
    var fz=fr.filter(function(f){return f>0}),mn=fz.length?Math.min.apply(null,fz):0,mx=fz.length?Math.max.apply(null,fz):0;
    if(mx-mn>3)return;
    if(extra===undefined&&fr.indexOf(0)>=0&&mx>4)return;
    var dd=dedilhado(fr);if(dd.total>4)return;
    vistos[key]=1;
    var mut=fr.filter(function(f){return f<0}).length,ab=fr.filter(function(f){return f===0}).length,interior=0;
    for(var i=1;i<n-1;i++)if(fr[i]===0&&fr.slice(0,i).some(function(f){return f>0})&&fr.slice(i+1).some(function(f){return f>0}))interior++;
    var sc=mn*0.22+dd.total*0.35+mut*0.5+(mx-mn)*0.45+(dd.pest.length?0.6:0)-soa.length*0.35+interior*1.5+(ab&&mx>4?3:0)+(tem5&&soa.indexOf(pc5)<0?0.5:0)+(ab&&dd.total>=4?1:0)+(extra||0);
    res.push({fr:fr,sc:sc,mn:mn,mx:mx,dd:dd,soa:soa.length});
  }
  var dic=DIC[inst],k=chaveDic(ac.txt);
  if(dic&&dic[k])guarda(dic[k].split("").map(function(c){return c==="x"?-1:+c}),-20);
  for(var p=0;p<=12;p++){
    var opts=cs.map(function(m,si){var o=[];if(I.mute&&si<2)o.push(-1);
      if(p<=2)o.push(0);
      for(var f=Math.max(1,p);f<=p+3;f++)o.push(f);
      return o.filter(function(f){return f<0||permit.indexOf((m+f)%12)>=0})});
    var cur=new Array(n);
    (function rec(i){
      if(i===n){guarda(cur.slice());return}
      for(var j=0;j<opts[i].length;j++){var f=opts[i][j];
        if(f===-1&&i>0&&cur[i-1]!==-1)continue;
        cur[i]=f;rec(i+1)}
    })(0);
  }
  res.sort(function(a,b){return a.sc-b.sc});
  /* tira desenhos que são só um pedaço de outro já listado */
  var out=[];
  res.forEach(function(r){
    var parte=out.some(function(s){if(s.soa<=r.soa)return false;for(var i=0;i<n;i++)if(r.fr[i]>=0&&s.fr[i]!==r.fr[i])return false;return true});
    if(!parte&&out.length<20)out.push(r)});
  /* a mais comum primeiro; as outras subindo pelo braço */
  var resto=out.slice(1).sort(function(a,b){return a.mn-b.mn||a.sc-b.sc});
  return out.slice(0,1).concat(resto);
}
function grauDoPc(ac,pc){for(var i=0;i<ac.notas.length;i++)if(ac.notas[i].pc===pc)return ac.notas[i];return ac.baixo&&pc===ac.baixoPc?{grau:"B",nota:ac.baixo}:null}

G.Acordes={analisa:analisa,tom:tom,contexto:contexto,carater:carater,substituicoes:substituicoes,dica:dica,desenhos:desenhos,INSTR:INSTR,nomePt:nomePt,bonito:bonito,pcOf:pcOf,grauDoPc:grauDoPc};
var CSS="#acVeu{position:fixed;inset:0;background:rgba(8,14,11,.45);z-index:45;display:flex;align-items:center;justify-content:center;padding:16px}#acVeu .painel{background:var(--surface);color:var(--ink);width:min(560px,100%);max-height:min(92vh,900px);overflow:auto;border-radius:22px;box-shadow:var(--shadow-lg);padding:18px 18px 22px;display:flex;flex-direction:column;gap:18px}\n@media (max-width:600px){#acVeu{align-items:flex-end;padding:0}#acVeu .painel{border-radius:22px 22px 0 0;max-height:90vh;padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))}}#acVeu .cab{display:flex;gap:12px;align-items:flex-start}#acVeu .cab .nome{font-size:2.3rem;font-weight:800;line-height:1;letter-spacing:-.01em}#acVeu .cab .desc{color:var(--muted);margin-top:4px}#acVeu .cab .tomA{margin-left:auto;text-align:right;font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:700}#acVeu .cab .tomA b{display:block;font-size:1rem;letter-spacing:0;text-transform:none;color:var(--ink);margin-top:2px}#acVeu .fechar{border:0;background:var(--surface-2);width:34px;height:34px;border-radius:50%;font-size:1.1rem;flex:0 0 auto}#acVeu .selos{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}#acVeu .selo{font-size:.78rem;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--surface-2);color:var(--ink)}#acVeu .selo.T{background:color-mix(in srgb,var(--ok) 18%,transparent);color:var(--ok)}#acVeu .selo.S{background:color-mix(in srgb,var(--brass) 20%,transparent);color:var(--brass)}#acVeu .selo.D,#acVeu .selo.sec,#acVeu .selo.dim{background:color-mix(in srgb,var(--danger) 16%,transparent);color:var(--danger)}#acVeu .tit{font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:var(--muted);margin:0 0 8px}#acVeu .instr{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}#acVeu .instr button{flex:0 0 auto;border:1px solid var(--line-strong);background:var(--surface);border-radius:999px;padding:7px 13px;font-size:.88rem;font-weight:600}#acVeu .instr button[aria-pressed=\"true\"]{background:var(--act);border-color:var(--act);color:#fff}#acVeu .palco{background:var(--surface-2);border-radius:16px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px}#acVeu .palco svg{max-width:100%;height:auto;display:block}#acVeu .pos b{color:var(--ink)}#acVeu .pos{display:flex;align-items:center;gap:10px;font-size:.85rem;color:var(--muted)}#acVeu .pos button{border:1px solid var(--line-strong);background:var(--surface);width:32px;height:32px;border-radius:50%}#acVeu .pos button:disabled{opacity:.35}#acVeu .legenda{font-size:.8rem;color:var(--muted);text-align:center;max-width:42ch}#acVeu .formacao{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px}#acVeu .grau{background:var(--surface-2);border-radius:12px;padding:10px 6px;text-align:center}#acVeu .grau b{display:block;font-size:1.25rem}#acVeu .grau small{display:block;color:var(--muted);font-size:.72rem;line-height:1.2;min-height:2.4em;margin-top:2px}#acVeu .grau span{display:block;color:var(--brass);font-weight:800;margin-top:2px}#acVeu .grau.r{box-shadow:inset 0 0 0 2px var(--brass)}#acVeu .detBtn{display:flex;align-items:center;justify-content:space-between;width:100%;border:1px solid var(--line-strong);background:var(--surface);border-radius:14px;padding:12px 14px;font-weight:700}#acVeu .detBtn small{font-weight:500;color:var(--muted)}#acVeu .detBtn .seta{transition:transform .2s}#acVeu .detBtn[aria-expanded=\"true\"] .seta{transform:rotate(180deg)}#acVeu .det{display:flex;flex-direction:column;gap:16px}#acVeu .campo{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}#acVeu .campo div{background:var(--surface-2);border-radius:10px;text-align:center;padding:8px 2px;font-weight:700;font-size:.9rem}#acVeu .campo div small{display:block;font-size:.68rem;color:var(--muted);font-weight:600}#acVeu .campo div.on{background:var(--act);color:#fff}#acVeu .campo div.on small{color:#fff;opacity:.8}#acVeu .duas{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n@media (max-width:460px){#acVeu .duas{grid-template-columns:1fr}}#acVeu .cartao{background:var(--surface-2);border-radius:14px;padding:12px 14px;min-width:0}#acVeu .cartao h4{margin:0;font-size:1.05rem}#acVeu .cartao p{margin:6px 0 0;font-size:.86rem;color:var(--muted)}#acVeu .cartao p.tit{font-size:.7rem;margin:0 0 6px}#acVeu .barra{display:flex;align-items:center;gap:8px;font-size:.78rem;color:var(--muted);margin-top:6px}#acVeu .barra span{width:72px}#acVeu .barra i{display:inline-block;width:16px;height:6px;border-radius:3px;background:var(--line-strong);margin-right:3px}#acVeu .barra.e i.f{background:var(--ok)}#acVeu .barra.t i.f{background:var(--danger)}#acVeu .subs{display:flex;gap:8px;flex-wrap:wrap}#acVeu .subs div{background:var(--surface-2);border-radius:12px;padding:8px 14px;text-align:center;font-weight:800}#acVeu .subs small{display:block;font-weight:600;color:var(--muted);font-size:.72rem}#acVeu .trecho{font-weight:700;font-size:1.05rem}#acVeu .trecho .x{color:var(--brass)}#acVeu .dica{background:var(--brass-soft);border-radius:14px;padding:12px 14px;font-size:.9rem}#acVeu .dica b{display:block;font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--brass);margin-bottom:4px}";

/* ---------- Painel do acorde (abre ao tocar num acorde da cifra) ---------- */
var cacheD={},A=G.Acordes,E={},inst="violao",pos=0,aberto=false,el=null,voltaFoco=null;
try{inst=localStorage.getItem("hinario.instr")||inst;aberto=localStorage.getItem("hinario.detalhes")==="1"}catch(e){}
if(!INSTR[inst])inst="violao";
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
function raiz(){
  if(el)return el;
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  el=document.createElement("div");el.id="acVeu";el.hidden=true;
  el.innerHTML='<div class="painel" role="dialog" aria-modal="true" aria-labelledby="pNome"></div>';
  document.body.appendChild(el);
  el.addEventListener("click",function(e){
    if(e.target===el||e.target.id==="fechar"){fechar();return}
    var b=e.target.closest("[data-inst]");if(b){inst=b.dataset.inst;pos=0;try{localStorage.setItem("hinario.instr",inst)}catch(x){}montar();foca("[data-inst="+inst+"]");return}
    if(e.target.id==="pAnt"){pos--;montar();foca("#pAnt");return}if(e.target.id==="pSeg"){pos++;montar();foca("#pSeg");return}
    if(e.target.closest("#detBtn")){aberto=!aberto;try{localStorage.setItem("hinario.detalhes",aberto?"1":"0")}catch(x){}montar();foca("#detBtn")}
  });
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!el.hidden)fechar()});
  var x0=null;
  el.addEventListener("touchstart",function(e){x0=e.target.closest(".palco svg")?e.touches[0].clientX:null},{passive:true});
  el.addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;
    if(Math.abs(dx)<40)return;var b=el.querySelector(dx<0?"#pSeg":"#pAnt");if(b&&!b.disabled){pos+=dx<0?1:-1;montar()}});
  return el;
}
function foca(sel){var b=el.querySelector(sel);if(b&&!b.disabled)b.focus()}
function abrir(cifra,op){op=op||{};if(!A.analisa(cifra))return false;
  E={cifra:cifra,tom:op.tom||"",ant:op.ant||"",seg:op.seg||""};pos=0;voltaFoco=op.origem||document.activeElement;
  montar();raiz().hidden=false;raiz().firstChild.scrollTop=0;foca("#fechar");return true}
function fechar(){if(!el)return;el.hidden=true;if(voltaFoco&&voltaFoco.focus)try{voltaFoco.focus()}catch(e){}
  if(typeof G.CustomEvent==="function")document.dispatchEvent(new CustomEvent("acorde-fechado"))}
function braco(ac,d,I){
  var n=I.cordas.length,W=36,H=34,top=44,left=34,base=d.mx<=4?1:d.mn,frets=Math.max(4,d.mx-base+1),w=left*2+W*(n-1),h=top+H*frets+50;
  var s='<svg viewBox="0 0 '+w+' '+h+'" width="'+w*1.25+'" role="img" aria-label="Desenho de '+esc(ac.txt)+' no '+I.nome+'">';
  if(base===1)s+='<rect x="'+left+'" y="'+(top-5)+'" width="'+W*(n-1)+'" height="6" rx="2" fill="var(--ink)"/>';
  else s+='<text x="'+(left-14)+'" y="'+(top+H/2+4)+'" text-anchor="end" font-size="12" font-weight="800" fill="var(--ink)">'+base+'ª</text>';
  for(var f=0;f<=frets;f++)s+='<line x1="'+left+'" x2="'+(left+W*(n-1))+'" y1="'+(top+f*H)+'" y2="'+(top+f*H)+'" stroke="var(--line-strong)" stroke-width="1.5"/>';
  for(var i=0;i<n;i++)s+='<line x1="'+(left+i*W)+'" x2="'+(left+i*W)+'" y1="'+top+'" y2="'+(top+frets*H)+'" stroke="var(--muted)" stroke-width="'+(1+(n-i)*0.18)+'"/>';
  d.dd.pest.forEach(function(p){var y=top+(p.fret-base+.5)*H;
    s+='<rect x="'+(left+p.de*W-12)+'" y="'+(y-12)+'" width="'+((p.ate-p.de)*W+24)+'" height="24" rx="12" fill="var(--ink)"/>'+
       '<text x="'+(left+p.de*W)+'" y="'+(y+4.5)+'" text-anchor="middle" font-size="12" font-weight="800" fill="var(--surface)">'+p.dedo+'</text>'});
  d.fr.forEach(function(f,i){var x=left+i*W,pc=(I.cordas[i]+Math.max(f,0))%12,g=A.grauDoPc(ac,pc),raiz=g&&g.grau==="1";
    if(f<0)s+='<text x="'+x+'" y="'+(top-13)+'" text-anchor="middle" font-size="15" font-weight="700" fill="var(--muted)">×</text>';
    else if(f===0)s+='<circle cx="'+x+'" cy="'+(top-18)+'" r="7" fill="none" stroke="'+(raiz?"var(--brass)":"var(--ink)")+'" stroke-width="2"/>';
    else{var naPest=d.dd.pest.some(function(p){return p.fret===f&&i>=p.de&&i<=p.ate});
      if(!naPest||raiz){var y=top+(f-base+.5)*H;
        s+='<circle cx="'+x+'" cy="'+y+'" r="12" fill="'+(raiz?"var(--brass)":"var(--ink)")+'"/><text x="'+x+'" y="'+(y+4.5)+'" text-anchor="middle" font-size="12" font-weight="800" fill="var(--surface)">'+(d.dd.dedo[i]||"")+'</text>'}}
    if(f>=0&&g){s+='<text x="'+x+'" y="'+(top+frets*H+20)+'" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink)">'+esc(A.bonito(g.nota))+'</text>'+
      '<text x="'+x+'" y="'+(top+frets*H+38)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="'+(raiz?"var(--brass)":"var(--muted)")+'">'+g.grau+'</text>'}
  });
  return s+'</svg>';
}
function teclado(ac){
  var r=A.pcOf(ac.raiz),notas=ac.notas.map(function(n){return {m:12+r+n.semi,n:n}});
  if(ac.baixo){var b=ac.baixoPc;notas.unshift({m:b,n:{grau:"B",nota:ac.baixo}})}
  else notas.forEach(function(x){x.m-=12});
  var maxM=Math.max.apply(null,notas.map(function(x){return x.m})),oit=Math.max(2,Math.ceil((maxM+1)/12)),brancas=[0,2,4,5,7,9,11],
      W=24,H=96,nb=oit*7,w=nb*W+2,svg='<svg viewBox="0 0 '+w+' '+(H+24)+'" width="'+Math.min(w*1.35,480)+'" role="img" aria-label="Teclas de '+esc(ac.txt)+'">';
  var mapa={};notas.forEach(function(x){mapa[x.m]=x.n});
  function dot(cx,cy,on,r){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+(on.grau==="1"?"var(--brass)":"var(--act)")+'" stroke="#fff" stroke-width="1.5"/><text x="'+cx+'" y="'+(cy+3.5)+'" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">'+on.grau+'</text>'}
  var x=1,rot="";for(var o=0;o<oit;o++)brancas.forEach(function(pc){var m=o*12+pc,on=mapa[m];
    svg+='<rect x="'+x+'" y="1" width="'+(W-1)+'" height="'+H+'" rx="3" fill="'+(on?"var(--brass-soft)":"#fbfbf8")+'" stroke="#9aa39c"/>';
    if(on){svg+=dot(x+W/2-.5,H-14,on,9.5);rot+='<text x="'+(x+W/2-.5)+'" y="'+(H+16)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">'+esc(A.bonito(on.nota))+'</text>'}
    x+=W});
  x=1;for(o=0;o<oit;o++)brancas.forEach(function(pc){if(pc!==4&&pc!==11){var m=o*12+pc+1,on=mapa[m],bx=x+W-7;
    svg+='<rect x="'+bx+'" y="1" width="14" height="'+(H*.6)+'" rx="2" fill="#1e2421" stroke="#1e2421"/>';
    if(on){svg+=dot(bx+7,H*.6-12,on,8.5);rot+='<text x="'+(bx+7)+'" y="'+(H+16)+'" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">'+esc(A.bonito(on.nota))+'</text>'}}
    x+=W});
  svg+=rot;
  return svg+'</svg>';
}
function baixo(ac){
  var C=[28,33,38,43],R="EADG",n=4,frets=7,W=40,H=30,left=24,top=16,w=left+W*frets+14,h=top+H*(n-1)+30,alvo=ac.baixoPc;
  var s='<svg viewBox="0 0 '+w+' '+h+'" width="'+Math.min(w*1.15,470)+'" role="img" aria-label="Notas de '+esc(ac.txt)+' no baixo">';
  for(var f=0;f<=frets;f++)s+='<line x1="'+(left+f*W)+'" x2="'+(left+f*W)+'" y1="'+top+'" y2="'+(top+H*(n-1))+'" stroke="'+(f?"var(--line-strong)":"var(--ink)")+'" stroke-width="'+(f?1.5:4)+'"/>';
  [3,5,7].forEach(function(f){s+='<text x="'+(left+(f-.5)*W)+'" y="'+(h-4)+'" text-anchor="middle" font-size="10" fill="var(--muted)">'+f+'</text>'});
  for(var i=0;i<n;i++){var y=top+H*(n-1-i);s+='<line x1="'+left+'" x2="'+(left+W*frets)+'" y1="'+y+'" y2="'+y+'" stroke="var(--muted)" stroke-width="'+(1+i*0.5)+'"/>';
    s+='<text x="'+(left-12)+'" y="'+(y+4)+'" text-anchor="middle" font-size="10" fill="var(--muted)">'+R[i]+'</text>';
    for(f=0;f<=frets;f++){var pc=(C[i]+f)%12,g=A.grauDoPc(ac,pc);if(!g)continue;var principal=pc===alvo,cx=f?left+(f-.5)*W:left-0;
      if(!f)cx=left+6;
      s+='<circle cx="'+cx+'" cy="'+y+'" r="'+(principal?11:8.5)+'" fill="'+(principal?"var(--brass)":"var(--surface)")+'" stroke="'+(principal?"var(--brass)":"var(--act)")+'" stroke-width="2"/>'+
         '<text x="'+cx+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="'+(principal?10:9)+'" font-weight="800" fill="'+(principal?"#fff":"var(--ink)")+'">'+g.grau+'</text>'}}
  return s+'</svg>';
}

/* ---------- painel ---------- */
function barras(cls,rot,v){var h='<div class="barra '+cls+'"><span>'+rot+'</span>';for(var i=0;i<5;i++)h+='<i class="'+(i<v?"f":"")+'"></i>';return h+'</div>'}
function montar(){
  var ac=A.analisa(E.cifra),tk=A.tom(E.tom),cx=A.contexto(ac,tk)||{tipo:"",rotulo:"Tom não informado",grauTxt:"sem tom",grupo:"",texto:"Coloque o tom do hino na edição para ver a função deste acorde.",barras:[2,2],grau:0},
      car=A.carater(ac),subs=A.substituicoes(ac,tk,tk&&cx),ant=E.ant||"",seg=E.seg||"",I=A.INSTR[inst];
  var h='<div><div class="cab"><div style="min-width:0"><div class="nome" id="pNome">'+esc(A.bonito(ac.txt))+'</div><div class="desc">'+esc(ac.desc)+(ac.baixo?' com baixo em '+esc(A.nomePt(ac.baixo)):'')+'</div></div>'+
    '<div class="tomA">Tom do hino<b>'+esc(tk?tk.nome:"—")+'</b></div><button class="fechar" id="fechar" aria-label="Fechar">✕</button></div>'+
    '<div class="selos"><span class="selo '+cx.tipo+'">'+esc(cx.rotulo)+'</span><span class="selo">'+esc(cx.grauTxt)+'</span></div></div>';
  /* instrumento */
  h+='<section><p class="tit">Como tocar</p><div class="instr" role="group" aria-label="Instrumento">'+
    ["violao","teclado","ukulele","cavaquinho","baixo"].map(function(k){return '<button data-inst="'+k+'" aria-pressed="'+(k===inst)+'">'+A.INSTR[k].nome+'</button>'}).join("")+'</div>';
  h+='<div class="palco" style="margin-top:10px">';
  if(inst==="teclado"){h+=teclado(ac)+'<div class="legenda">Fundamental em dourado. Toque com a mão direita; no baixo, a nota '+esc(A.nomePt(ac.baixo||ac.raiz))+'.</div>'}
  else if(inst==="baixo"){h+=baixo(ac)+'<div class="legenda">Toque a '+(ac.baixo?'nota do baixo':'fundamental')+' ('+esc(A.nomePt(ac.baixo||ac.raiz))+', em dourado). As outras notas servem para arpejos e passagens.</div>'}
  else{var ck=ac.txt+"|"+inst;if(cacheD.k!==ck)cacheD={k:ck,v:A.desenhos(ac,inst)};var ds=cacheD.v;if(!ds.length)h+='<div class="legenda">Não encontrei um desenho confortável deste acorde no '+I.nome+'.</div>';
    else{pos=Math.min(pos,ds.length-1);var d=ds[pos];h+=braco(ac,d,I)+
      '<div class="pos"><button id="pAnt" aria-label="Posição anterior" '+(pos?'':'disabled')+'>‹</button><span><b>'+(pos+1)+' de '+ds.length+'</b>'+(d.dd.pest.length?' · pestana na '+d.dd.pest[0].fret+'ª casa':'')+'</span><button id="pSeg" aria-label="Próxima posição" '+(pos<ds.length-1?'':'disabled')+'>›</button></div>'+'<div class="legenda">Números nas bolinhas são os dedos: 1 indicador, 2 médio, 3 anelar, 4 mínimo. Deslize ou use as setas para ver as outras posições.</div>'}}
  h+='</div></section>';
  /* formação */
  h+='<section><p class="tit">Como o acorde é formado</p><div class="formacao">'+ac.notas.map(function(n){
    return '<div class="grau'+(n.grau==="1"?" r":"")+'"><b>'+n.grau+'</b><small>'+esc(n.nome)+'</small><span>'+esc(A.nomePt(n.nota))+'</span></div>'}).join("")+
    (ac.baixo?'<div class="grau"><b>Baixo</b><small>Nota mais grave</small><span>'+esc(A.nomePt(ac.baixo))+'</span></div>':'')+'</div></section>';
  /* detalhes */
  h+='<button class="detBtn" id="detBtn" aria-expanded="'+aberto+'" aria-controls="det"><span>Detalhes <small>· contexto harmônico</small></span><span class="seta">▾</span></button>';
  h+='<div class="det" id="det"'+(aberto?'':' hidden')+'>'+
    (tk?'<section><p class="tit">No campo harmônico de '+esc(tk.cifra)+'</p><div class="campo">'+tk.campo.map(function(c){
      return '<div class="'+(c.grau===cx.grau&&(cx.tipo==="T"||cx.tipo==="S"||cx.tipo==="D")?"on":"")+'">'+esc(A.bonito(c.nome))+'<small>'+c.rom+'</small></div>'}).join("")+'</div></section>':'')+
    '<div class="duas"><div class="cartao"><p class="tit">Função harmônica</p><h4>'+esc(cx.rotulo)+'</h4><p>'+esc(cx.grauTxt)+(cx.grupo?' · '+esc(cx.grupo):'')+'</p><p>'+esc(cx.texto)+'</p></div>'+
    '<div class="cartao"><p class="tit">Caráter sonoro</p><h4>'+esc(car.nome)+'</h4><p>'+esc(car.texto)+'</p>'+barras("e","Estabilidade",cx.barras[0])+barras("t","Tensão",cx.barras[1])+'</div></div>'+
    (ant||seg?'<section><p class="tit">Neste trecho do hino</p><div class="trecho">'+(ant?esc(A.bonito(ant))+' → ':'')+'<span class="x">'+esc(A.bonito(ac.txt))+'</span>'+(seg?' → '+esc(A.bonito(seg)):'')+'</div></section>':'')+
    '<section><p class="tit">Substituições possíveis</p>'+(subs.length?'<div class="subs">'+subs.map(function(s){return '<div>'+esc(A.bonito(s.cifra))+'<small>'+esc(s.rom)+' · '+esc(s.tipo)+'</small></div>'}).join("")+'</div>':'<p class="legenda" style="text-align:left">Sem troca comum para este acorde.</p>')+
    '<p class="legenda" style="text-align:left;margin:8px 0 0">Confira a melodia antes de trocar.</p></section>'+
    '<div class="dica"><b>Dica rápida</b>'+esc(tk?A.dica(ac,tk,cx,seg):A.dica(ac,null,null))+'</div></div>';
  raiz().firstChild.innerHTML=h;
}

A.abrir=abrir;A.fechar=fechar;
})(window);
