class AppError extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.name = this.constructor.name;
    this.status = status;
    this.detalhes = detalhes;
  }
}

class ValidationError extends AppError {
  constructor(mensagem = 'Dados inválidos.', detalhes) {
    super(400, mensagem, detalhes);
  }
}

class UnauthorizedError extends AppError {
  constructor(mensagem = 'Não autorizado.') {
    super(401, mensagem);
  }
}

class NotFoundError extends AppError {
  constructor(mensagem = 'Recurso não encontrado.') {
    super(404, mensagem);
  }
}

class ConflictError extends AppError {
  constructor(mensagem = 'Conflito com o estado atual do recurso.', detalhes) {
    super(409, mensagem, detalhes);
  }
}

module.exports = { AppError, ValidationError, UnauthorizedError, NotFoundError, ConflictError };
