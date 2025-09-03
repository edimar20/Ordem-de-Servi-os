// Inicializa os usuários no localStorage, se não existirem
if (!localStorage.getItem('usuarios')) {
  const usuariosIniciais = {
    'Geovana': '1234',
    'edimar': 'senha',
    'Maria': 'senha1',
    'João': 'senha2',
    'Ana': 'senha3'
  };
  localStorage.setItem('usuarios', JSON.stringify(usuariosIniciais));
}

// Função para alternar visibilidade das páginas principais
function mostrarPagina(id) {
  const paginas = ['pgForm', 'pgConfirmacao', 'pgHistorico'];

  paginas.forEach(pagina => {
    document.getElementById(pagina).style.display = (pagina === id) ? 'block' : 'none';
  });
}

// Alternar visibilidade entre login e cadastro
function mostrarLogin() {
  document.getElementById('loginForm').style.display = 'block';
  document.getElementById('cadastroForm').style.display = 'none';
}

function mostrarCadastro() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('cadastroForm').style.display = 'block';
}

// Validar login
function validarLogin() {
  const usuario = document.getElementById('usuario').value.trim();
  const senha = document.getElementById('senha').value.trim();

  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || {};

  if (usuarios[usuario] && usuarios[usuario] === senha) {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('mainContent').style.display = 'block';
    document.getElementById('dataOS').value = new Date().toISOString().split('T')[0];
  } else {
    alert('Usuário ou senha incorretos.');
  }
}

// Criar novo cadastro
function criarCadastro() {
  const novoUsuario = document.getElementById('novoUsuario').value.trim();
  const novaSenha = document.getElementById('novaSenha').value.trim();
  const confirmaSenha = document.getElementById('confirmaSenha').value.trim();

  if (!novoUsuario || !novaSenha || !confirmaSenha) {
    alert('Por favor, preencha todos os campos.');
    return;
  }

  if (novaSenha !== confirmaSenha) {
    alert('As senhas não coincidem.');
    return;
  }

  let usuarios = JSON.parse(localStorage.getItem('usuarios')) || {};

  if (usuarios[novoUsuario]) {
    alert('Usuário já existe.');
    return;
  }

  usuarios[novoUsuario] = novaSenha;
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  alert('Cadastro realizado com sucesso! Agora você pode fazer login.');

  // Limpar campos e voltar para o login
  document.getElementById('novoUsuario').value = '';
  document.getElementById('novaSenha').value = '';
  document.getElementById('confirmaSenha').value = '';
  mostrarLogin();
}

// Eventos dos botões
document.getElementById('btnAbrirForm').addEventListener('click', () => mostrarPagina('pgForm'));

document.getElementById('btnAbrirHistorico').addEventListener('click', () => {
  mostrarPagina('pgHistorico');
  carregarHistorico();
});

document.getElementById('btnLogout').addEventListener('click', () => location.reload());

document.getElementById('btnProxima').addEventListener('click', () => {
  const campos = ["numOS", "dataOS", "solicitante", "tecnico", "local", "descricao", "equipamentos", "pecas", "problemas", "observacoes", "assinTecnico", "assinCliente"];
  const dados = {};
  for (const campo of campos) {
    dados[campo] = document.getElementById(campo).value || '(não preenchido)';
    document.getElementById(campo + '2').innerText = dados[campo];
  }

  const historico = JSON.parse(localStorage.getItem('historicoOS')) || [];
  historico.push(dados);
  localStorage.setItem('historicoOS', JSON.stringify(historico));
  mostrarPagina('pgConfirmacao');
});

document.getElementById('btnVoltar').addEventListener('click', () => mostrarPagina('pgForm'));

document.getElementById('btnGerarPDF').addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  const confirmacao = document.getElementById("pgConfirmacao");

  html2canvas(confirmacao).then(canvas => {
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("ordem_de_servico.pdf");
  });
});

document.getElementById('btnLimparHistorico').addEventListener('click', () => {
  if (confirm('Deseja realmente apagar o histórico?')) {
    localStorage.removeItem('historicoOS');
    carregarHistorico();
  }
});

document.getElementById('btnVoltarHistorico').addEventListener('click', () => mostrarPagina('pgForm'));

function carregarHistorico() {
  const tbody = document.querySelector("#tabelaHistorico tbody");
  tbody.innerHTML = '';
  const historico = JSON.parse(localStorage.getItem('historicoOS')) || [];

  if (historico.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7">Nenhuma OS registrada.</td></tr>';
    return;
  }

  historico.forEach((os, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${os.numOS}</td>
      <td>${os.dataOS}</td>
      <td>${os.solicitante}</td>
      <td>${os.tecnico}</td>
      <td>${os.local}</td>
      <td>${os.descricao.substring(0, 30)}...</td>
      <td><button onclick="verDetalhes(${i})">Ver</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function verDetalhes(i) {
  const historico = JSON.parse(localStorage.getItem('historicoOS')) || [];
  const os = historico[i];
  if (!os) return;

  const campos = ["numOS", "dataOS", "solicitante", "tecnico", "local", "descricao", "equipamentos", "pecas", "problemas", "observacoes", "assinTecnico", "assinCliente"];
  campos.forEach(campo => {
    document.getElementById(campo + '2').innerText = os[campo];
  });

  mostrarPagina('pgConfirmacao');
}
