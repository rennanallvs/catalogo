
const firebaseConfig = {
  apiKey: "AIzaSyBbZeqQJPIswnSZWTmnRAVlF6eK1JFG9yg",
  authDomain: "catalogo-perfumes-37037.firebaseapp.com",
  projectId: "catalogo-perfumes-37037",
  storageBucket: "catalogo-perfumes-37037.firebasestorage.app",
  messagingSenderId: "468420079776",
  appId: "1:468420079776:web:941fa8baf6bf1fdb31d9c5"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();


var pagto="", parcelas=1, MAX_PARC=3, MIN_PARC=300, DESC_PIX=0.05, MIN_PIX=200;
var cats=["Todos"].concat(perfumes.map(function(p){return p.cat}).filter(function(c,i,a){return a.indexOf(c)===i}));
var atual="Todos", carrinho={};
function brl(v){return "R$ "+v.toFixed(2).replace(".",",")}
function achar(id){return perfumes.filter(function(p){return p.id===id})[0]}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}

var MEU_NUMERO="5561994547677";

var FORMAS_PAG;
try{FORMAS_PAG=FORMAS}catch(e){FORMAS_PAG=["Pix","Cartão de crédito","Cartão de débito","Dinheiro"]}

function totalCarrinho(){
  var t=0;
  Object.keys(carrinho).forEach(function(id){t+=carrinho[id]*achar(+id).preco});
  return t;
}
function ehCartao(){return /cart/i.test(pagto)&&!/d[ée]b/i.test(pagto)}
function podeParcelar(){return ehCartao()&&totalCarrinho()>MIN_PARC}
function ehPix(){return /pix/i.test(pagto)}
function descontoPix(){
  var t=totalCarrinho();
  return (ehPix()&&t>MIN_PIX)?Math.round(t*DESC_PIX*100)/100:0;
}
function totalFinal(){return totalCarrinho()-descontoPix()}

var MARCAS=["Eudora","O Boticário"], marcaAtual="Todas";
function cartao(p){
  var disp = p.estoque!==false;
  var tag = disp ? '' : '<div class="tag-esgotado">Indisponível</div>';
  var btn = disp
    ? '<button class="add" onclick="mudar('+p.id+',1)">+ Adicionar</button>'
    : '<button class="add" disabled>Esgotado</button>';
  return '<div class="card'+(disp?'':' indisponivel')+'"><div class="foto" onclick="ver('+p.id+')">'+(p.img?'<img src="'+p.img+'" alt="'+esc(p.nome)+'" loading="lazy">':p.foto)+tag+'</div><div class="marca">'+p.b+' · '+p.marca+'</div><div class="nome" onclick="ver('+p.id+')">'+p.nome+'</div><div class="nota">'+p.nota+'</div><div class="linha"><span class="preco">'+(p.de?'<span class="de">'+brl(p.de)+'</span>':'')+brl(p.preco)+'</span>'+btn+'</div></div>';
}

function mostrar(){
  var q=document.getElementById("busca").value.toLowerCase();
  document.getElementById("marcas").innerHTML=["Todas"].concat(MARCAS).map(function(m){
    return '<button class="'+(m===marcaAtual?'on':'')+'" onclick="marcaAtual=\''+m+'\';mostrar()">'+m+'</button>';
  }).join("");
  document.getElementById("chips").innerHTML=cats.map(function(c){
    return '<button class="'+(c===atual?'on':'')+'" onclick="atual=\''+c+'\';mostrar()">'+c+'</button>';
  }).join("");
  var res=perfumes.filter(function(p){
    return (marcaAtual==="Todas"||p.b===marcaAtual)&&(atual==="Todos"||p.cat===atual)&&(p.b+p.nome+p.marca+p.nota).toLowerCase().indexOf(q)>-1;
  });
  var html="";
  MARCAS.forEach(function(m){
    var it=res.filter(function(p){return p.b===m});
    if(!it.length)return;
    html+=it.map(cartao).join("");
  });
  document.getElementById("lista").innerHTML=html||'<p class="vazio">Nenhum perfume encontrado.</p>';
}

function mudar(id,d){
  carrinho[id]=(carrinho[id]||0)+d;
  if(carrinho[id]<=0)delete carrinho[id];
  atualizar();
}

function atualizar(){
  var ids=Object.keys(carrinho), qtd=0;
  document.getElementById("itens").innerHTML=ids.length?ids.map(function(id){
    var p=achar(+id), n=carrinho[id];
    qtd+=n;
    return '<div class="item"><span class="ic">'+(p.img?'<img src="'+p.img+'" alt="">':p.foto)+'</span><div class="tx">'+p.nome+'<small>'+p.marca+' · '+brl(p.preco)+'</small></div><div class="qtd"><button onclick="mudar('+p.id+',-1)">−</button><span>'+n+'</span><button onclick="mudar('+p.id+',1)">+</button></div></div>';
  }).join(""):'<p class="vazio">Carrinho vazio.</p>';
  var tf=totalFinal();
  document.getElementById("total").textContent=brl(tf);
  document.getElementById("fabq").textContent="🛒 "+qtd+(qtd===1?" item":" itens");
  document.getElementById("fabt").textContent=brl(tf);
  document.getElementById("fab").classList.toggle("ver",qtd>0);
  renderPag();
  if(!qtd)abrir(false);
}

function ver(id){
  var p=achar(id);
  var disp = p.estoque!==false;
  document.getElementById("zFoto").innerHTML=(p.img?'<img src="'+p.img+'" alt="'+esc(p.nome)+'">':p.foto)+(disp?'':'<div class="tag-esgotado">Indisponível</div>');
  document.getElementById("zMarca").textContent=p.b+" · "+p.marca;
  document.getElementById("zNome").textContent=p.nome;
  document.getElementById("zNota").textContent=p.nota;
  document.getElementById("zPreco").innerHTML=(p.de?'<span class="de">'+brl(p.de)+'</span>':'')+brl(p.preco);
  var zAdd=document.getElementById("zAdd");
  if(disp){
    zAdd.disabled=false;
    zAdd.textContent="+ Adicionar ao carrinho";
    zAdd.onclick=function(){mudar(p.id,1);fechar()};
  }else{
    zAdd.disabled=true;
    zAdd.textContent="Esgotado";
    zAdd.onclick=null;
  }
  document.getElementById("zoom").classList.add("ver");
}
function fechar(){document.getElementById("zoom").classList.remove("ver")}
function abrir(v){document.getElementById("fundo").classList.toggle("ver",v)}

function renderPag(){
  var h=FORMAS_PAG.map(function(f,i){
    return '<button class="'+(f===pagto?'on':'')+'" onclick="escolherPag('+i+')">'+f+'</button>';
  }).join("");
  var aviso='<div style="width:100%;margin-top:8px;font-size:12px;opacity:.8">';
  if(!podeParcelar())parcelas=1;
  if(podeParcelar()){
    var t=totalCarrinho();
    h+='<div style="width:100%;display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">';
    for(var n=1;n<=MAX_PARC;n++){
      h+='<button class="'+(n===parcelas?'on':'')+'" onclick="escolherParcela('+n+')">'+n+'x de '+brl(t/n)+'</button>';
    }
    h+='</div>';
  }else if(ehCartao()){
    h+=aviso+'Parcelamento em até '+MAX_PARC+'x para compras acima de '+brl(MIN_PARC)+'.</div>';
  }else if(ehPix()){
    var pct=Math.round(DESC_PIX*100)+'%';
    if(descontoPix()>0){
      h+=aviso+'Desconto de '+pct+' no Pix aplicado: -'+brl(descontoPix())+'</div>';
    }else{
      h+=aviso+'Desconto de '+pct+' no Pix para compras acima de '+brl(MIN_PIX)+'.</div>';
    }
  }
  document.getElementById("pags").innerHTML=h;
}
function escolherPag(i){
  pagto=FORMAS_PAG[i];parcelas=1;
  document.getElementById("erro").textContent="";
  atualizar();
}
function escolherParcela(n){parcelas=n;renderPag()}

function enviar(){
  var ids=Object.keys(carrinho);
  if(!ids.length)return;
  var nome=document.getElementById("cliente").value.trim(), total=0;
  var endereco=document.getElementById("endereco").value.trim();
  var compl=document.getElementById("complemento").value.trim();
  if(!nome){document.getElementById("erro").textContent="Digite seu nome para enviar o pedido.";document.getElementById("cliente").focus();return}
  if(!endereco){document.getElementById("erro").textContent="Digite o endereço de entrega para enviar o pedido.";document.getElementById("endereco").focus();return}
  if(!pagto){document.getElementById("erro").textContent="Escolha a forma de pagamento para enviar o pedido.";return}

  var msg="🛒 *Novo pedido*\n\nCliente: "+nome+"\n\n";
  ids.forEach(function(id){
    var p=achar(+id), n=carrinho[id];
    total+=n*p.preco;
    msg+="• "+n+"x "+p.nome+" ("+p.marca+") - "+brl(n*p.preco)+"\n";
  });
  var desc=descontoPix();
  if(desc>0){
    msg+="\nSubtotal: "+brl(total);
    msg+="\nDesconto Pix ("+Math.round(DESC_PIX*100)+"%): -"+brl(desc);
  }
  msg+="\n*Total: "+brl(total-desc)+"*";
  msg+="\nPagamento: "+pagto+(podeParcelar()?" em "+parcelas+"x de "+brl(total/parcelas):"");
  msg+="\nEndereço: "+endereco+(compl?" ("+compl+")":"");

  var url="https://wa.me/"+MEU_NUMERO+"?text="+encodeURIComponent(msg);
  var w=window.open(url,"_blank");
  if(!w)window.location.href=url;

  carrinho={};
  pagto="";parcelas=1;
  atualizar();
  abrir(false);
  document.getElementById("erro").textContent="";
}

document.getElementById("contato").href="https://wa.me/"+MEU_NUMERO;
var av=document.getElementById("avisos");
if(av)av.textContent="Entrega grátis em Brasília (DF) e região · Pix com "+Math.round(DESC_PIX*100)+"% de desconto acima de "+brl(MIN_PIX).replace(",00","")+" · Crédito em até "+MAX_PARC+"x acima de "+brl(MIN_PARC).replace(",00","");
renderPag();
mostrar();atualizar();
function abrirAvaliacao(){ document.getElementById("avalFundo").classList.add("ver") }
function fecharAvaliacao(){ document.getElementById("avalFundo").classList.remove("ver") }

let notaAtual = 0;
document.querySelectorAll('#estrelas span').forEach(s=>{
  s.addEventListener('click',()=>{
    notaAtual = +s.dataset.v;
    document.querySelectorAll('#estrelas span').forEach(x=>x.classList.toggle('ativa', +x.dataset.v <= notaAtual));
  });
});



function enviarAvaliacao(){
  if(!notaAtual){ alert('Selecione de 1 a 5 estrelas'); return }
  const texto = document.getElementById('comentario').value.trim();
  db.collection('avaliacoes').add({
    nota: notaAtual,
    texto: texto,
    data: new Date().toLocaleDateString('pt-BR'),
    criado: firebase.firestore.FieldValue.serverTimestamp()
  }).then(()=>{
    document.getElementById('comentario').value='';
    notaAtual=0;
    document.querySelectorAll('#estrelas span').forEach(x=>x.classList.remove('ativa'));
  });
}

db.collection('avaliacoes').orderBy('criado','desc').onSnapshot(function(snapshot){
  const lista = [];
  snapshot.forEach(doc=>lista.push(doc.data()));
  const media = lista.length ? (lista.reduce((a,b)=>a+b.nota,0)/lista.length).toFixed(1) : 0;
  document.getElementById('mediaAval').innerHTML = lista.length ? `⭐ ${media} de 5 (${lista.length} avaliações)` : 'Seja o primeiro a avaliar';
  document.getElementById('listaComentarios').innerHTML = lista.map(c=>`
    <div class="comentario-item">
      <div class="estr">${'★'.repeat(c.nota)}${'☆'.repeat(5-c.nota)}</div>
      ${c.texto ? `<div>${c.texto}</div>` : ''}
      <div class="data">${c.data}</div>
    </div>`).join('');
});