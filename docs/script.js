class ContaBancaria {
  constructor(saldo = 0) {
    this.saldo = saldo;
    this.transacoes = [];
  }

  registrarTransacao(tipo, valor) {
    const data = new Date().toLocaleString();
    this.transacoes.push({ tipo, valor, data });
  }

  visualizarSaldo() {
    return this.saldo;
  }

  depositar(valor) {
    if (valor > 0) {
      this.saldo += valor;
      this.registrarTransacao("Depósito", valor);
      return `Depósito de R$${valor.toFixed(2)} realizado com sucesso.`;
    }
    return "Valor inválido para depósito.";
  }

  sacar(valor) {
    if (valor <= this.saldo) {
      this.saldo -= valor;
      this.registrarTransacao("Saque", valor);
      return `Saque de R$${valor.toFixed(2)} realizado com sucesso.`;
    }
    return "Saldo insuficiente para saque.";
  }

  getHistorico() {
    return this.transacoes;
  }
}

class Cliente {
  constructor(nome, cpf, senha, conta) {
    this.nome = nome;
    this.cpf = cpf;
    this.senha = senha;
    this.conta = conta;
  }

  depositar(valor) {
    return this.conta.depositar(valor);
  }

  sacar(valor) {
    return this.conta.sacar(valor);
  }
}

class ClienteVIP extends Cliente {
  constructor(nome, cpf, senha, conta, limiteCredito = 1000) {
    super(nome, cpf, senha, conta);
    this.limiteCredito = limiteCredito;
  }

  depositar(valor) {
    const bonus = valor * 0.1;
    return this.conta.depositar(valor + bonus);
  }

  sacar(valor) {
    if (valor <= this.conta.saldo + this.limiteCredito) {
      this.conta.saldo -= valor;
      this.conta.registrarTransacao("Saque com limite", valor);
      return `Saque de R$${valor.toFixed(2)} realizado com uso de limite.`;
    }
    return "Saldo e limite insuficientes.";
  }
}

let clientes = [
  new ClienteVIP("Marcos", "12345678900", "senha123", new ContaBancaria(500)),
  new Cliente("Lucas", "11122233344", "lucas123", new ContaBancaria(300))
];

let clienteLogado = null;
let grafico;

function limparCPF(cpf) {
  return cpf.replace(/\D/g, "");
}

function login() {
  const cpfInput = limparCPF(document.getElementById("cpf").value);
  const senhaInput = document.getElementById("senha").value;

  const cliente = clientes.find(c => limparCPF(c.cpf) === cpfInput && c.senha === senhaInput);

  if (cliente) {
    clienteLogado = cliente;
    carregarDados();
    document.getElementById("login").style.display = "none";
    document.getElementById("cadastro").style.display = "none";
    document.getElementById("app").style.display = "block";
    document.getElementById("cliente-info").innerText = `✅ ${cliente.nome} | CPF: ${cliente.cpf}`;
    atualizarSaldo();
    atualizarHistorico();
    atualizarGrafico();
  } else {
    alert("CPF ou senha inválidos.");
  }
}

function mostrarCadastro() {
  document.getElementById("login").style.display = "none";
  document.getElementById("cadastro").style.display = "block";
}

function mostrarLogin() {
  document.getElementById("cadastro").style.display = "none";
  document.getElementById("login").style.display = "block";
}

function cadastrar() {
  const nome = document.getElementById("nomeCadastro").value;
  const cpf = limparCPF(document.getElementById("cpfCadastro").value);
  const senha = document.getElementById("senhaCadastro").value;
  const tipo = document.getElementById("tipoCadastro").value;

  if (clientes.find(c => limparCPF(c.cpf) === cpf)) {
    alert("CPF já cadastrado.");
    return;
  }

  const novaConta = new ContaBancaria();
  const novoCliente = tipo === "vip"
    ? new ClienteVIP(nome, cpf, senha, novaConta)
    : new Cliente(nome, cpf, senha, novaConta);

  clientes.push(novoCliente);
  alert("Cadastro realizado com sucesso!");
  mostrarLogin();
}

function atualizarSaldo() {
  document.getElementById("saldo").innerText = `R$ ${clienteLogado.conta.visualizarSaldo().toFixed(2)}`;
}

function atualizarHistorico() {
  const lista = document.getElementById("historico");
  lista.innerHTML = "";
  clienteLogado.conta.getHistorico().forEach(tx => {
    const item = document.createElement("li");
    item.textContent = `${tx.data} - ${tx.tipo}: R$${tx.valor.toFixed(2)}`;
    lista.appendChild(item);
  });
}

function depositar() {
  const valor = parseFloat(document.getElementById("valor").value);
  const msg = clienteLogado.depositar(valor);
  mostrarMensagem(msg);
  atualizarSaldo();
  atualizarHistorico();
  atualizarGrafico();
  salvarDados();
}

function sacar() {
  const valor = parseFloat(document.getElementById("valor").value);
  const msg = clienteLogado.sacar(valor);
  mostrarMensagem(msg);
  atualizarSaldo();
  atualizarHistorico();
  atualizarGrafico();
  salvarDados();
}

function transferir() {
  const valor = parseFloat(document.getElementById("valor").value);
  const cpfDestino = limparCPF(document.getElementById("cpfDestino").value);
  const destinatario = clientes.find(c => limparCPF(c.cpf) === cpfDestino);

  if (!destinatario) {
    mostrarMensagem("Destinatário não encontrado.");
    return;
  }

  if (destinatario === clienteLogado) {
    mostrarMensagem("Não é possível transferir para si mesmo.");
    return;
  }

  const saqueMsg = clienteLogado.sacar(valor);
  if (saqueMsg.includes("realizado")) {
    destinatario.depositar(valor);
    destinatario.conta.registrarTransacao("Transferência recebida", valor);
    clienteLogado.conta.registrarTransacao("Transferência enviada", valor);
    mostrarMensagem(`Transferência de R$${valor.toFixed(2)} realizada para ${destinatario.nome}.`);
    atualizarSaldo();
    atualizarHistorico();
    atualizarGrafico();
    salvarDados();
  } else {
    mostrarMensagem(saqueMsg);
  }
}

function mostrarMensagem(texto) {
  const div = document.getElementById("mensagem");
  div.innerText = texto;
}

function salvarDados() {
  const dados = {
    saldo: clienteLogado.conta.saldo,
    transacoes: clienteLogado.conta.transacoes
  };
  localStorage.setItem(`conta_${clienteLogado.cpf}`, JSON.stringify(dados));
}

function carregarDados() {
  const dados = JSON.parse(localStorage.getItem(`conta_${clienteLogado.cpf}`));
  if (dados) {
    clienteLogado.conta.saldo = dados.saldo;
    clienteLogado.conta.transacoes = dados.transacoes || [];
  }
}

function atualizarGrafico() {
  const ctx = document.getElementById("graficoSaldo").getContext("2d");
  const labels = clienteLogado.conta.transacoes.map(tx => tx.data);
  const valores = clienteLogado.conta.transacoes.map(tx =>
    tx.tipo.includes("Saque") || tx.tipo.includes("Transferência enviada") ? -tx.valor : tx.valor
  );

  if (grafico) grafico.destroy();

  grafico = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Movimentações",
        data: valores,
        borderColor: "#005ca9",
        backgroundColor: "rgba(0,92,169,0.2)",
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

function exportarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Extrato Bancário", 20, 20);
  doc.setFontSize(12);
  let y = 30;
  clienteLogado.conta.getHistorico().forEach(tx => {
    doc.text(`${tx.data} - ${tx.tipo}: R$${tx.valor.toFixed(2)}`, 20, y);
    y += 8;
  });
  doc.save(`extrato_${clienteLogado.nome}.pdf`);
}
