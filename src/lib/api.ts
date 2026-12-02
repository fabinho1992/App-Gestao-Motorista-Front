const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://localhost:7123'

export interface ApiResponse<T> {
  data: T
  isSuccess: boolean
  message: string
  totalPage: number
}

// Auth DTOs
export interface LoginRequest {
  email: string
  senha: string
}

export interface LoginResponse {
  token: string
  motoristaId: string
  displayName: string
}

export interface RegistrarRequest {
  nome: string
  cpf: string
  telefone: string
  vencimentoCnh: string
  email: string
  senha: string
}

// Dashboard DTOs
export interface DashboardResumo {
  totalGanhosMes: number
  totalGastosMes: number
  lucroLiquidoMes: number
  totalKmRodadosMes: number
  totalViagensMes: number
  totalEntregasMes: number
  temViagemAtiva: boolean
  viagemAtivaId: string | null
  viagemAtivaEmpresa: string | null
  viagemAtivaStatus: string | null
  entregasConcluidasAtiva: number
  totalEntregasAtiva: number
  totalAReceber: number
  viajensPendentePagamento: number
  totalGastosPendentes: number
  lucroEstimadoPendente: number
}

// Motorista DTOs
export interface MotoristaDto {
  id: string
  nome: string
  cpf: string
  email: string
  telefone: string
  vencimentoCnh: string
}

export interface AtualizarMotoristaRequest {
  nome: string
  cpf: string
  email: string
  telefone: string
  vencimentoCnh: string
}

// Veiculo DTOs
export interface AlertaOleo {
  nivel: 'Verde' | 'Amarelo' | 'Vermelho'
  mensagem: string
  kmFaltando: number
}

export interface Veiculo {
  id: string
  placa: string
  modelo: string
  ano: number
  tipoCombustivel: string
  kmAtual: number
  kmUltimoOleo: number
  dataUltimoOleo: string
  alertaOleo: AlertaOleo
}

export interface ViagemResumoDto {
  id: string
  empresaContratante: string
  dataSaida: string
  status: string
  valorFrete: number
  saldoLiquido: number
  kmRodado: number | null
  totalEntregas: number
}

export interface VeiculoComAlerta {
  id: string
  placa: string
  modelo: string
  ano: number
  tipoCombustivel: string
  kmAtual: number
  kmUltimoOleo: number
  dataUltimoOleo: string
  intervaloOleo: number
  alertaOleo: {
    nivel: 'Verde' | 'Amarelo' | 'Vermelho'
    mensagem: string
    kmFaltando: number
  }
  viagens: ViagemResumoDto[]
}

export interface CriarVeiculoRequest {
  placa: string
  modelo: string
  ano: number
  tipoCombustivel: string
  kmAtual: number
  kmUltimoOleo: number
  dataUltimoOleo: string
  intervaloOleo: number
}

// Viagem DTOs
export interface Viagem {
  id: string
  veiculoId: string
  origem: string
  empresaContratante: string
  kmInicial: number
  kmFinal: number | null
  valorFrete: number
  formaPagamento: string
  status: 'Aberta' | 'EmRota' | 'Encerrada'
  statusPagamento: 'Pendente' | 'Pago' | 'Cancelado'
  criadoEm: string
  dataEncerramento: string | null
  gastoCombustivel: number
  gastoPedagio: number
  gastoAlimentacao: number
  gastoOutros: number
  entregas: Entrega[] 
  obsEncerramento: string | null
  saldoLiquido: number
}

export type StatusPagamento = 'Pendente' | 'Pago' | 'Cancelado'

export interface AtualizarStatusPagamentoRequest {
  novoStatus: 'Pendente' | 'Pago' | 'Cancelado'
}

export interface CriarViagemRequest {
  veiculoId: string
  origem: string
  empresaContratante: string
  kmInicial: number
  valorFrete: number
  formaPagamento: string
}

export interface EncerrarViagemRequest {
  kmFinal: number
  gastoCombustivel: number
  gastoPedagio: number
  gastoAlimentacao: number
  gastoOutros: number
  obsEncerramento: string
  precoCombustivelLitro?: number
}

// Entrega DTOs
export interface Entrega {
  id: string
  viagemId: string
  cliente: string
  enderecoDestino: string
  observacao: string
  status: 'Pendente' | 'Entregue' | 'TentativaFalha'
  dataCriacao: string
  dataConfirmacao: string | null
  motivoFalha: string | null
  fotos: string[]
}

export interface CriarEntregaRequest {
  viagemId: string
  cliente: string
  enderecoDestino: string
  observacao: string
}

// Assinatura DTOs
export type StatusAssinatura =
  | 'TrialAtivo'
  | 'Ativa'
  | 'Vencida'
  | 'Inadimplente'
  | 'Cancelada'

export interface AssinaturaStatusDto {
  status: StatusAssinatura
  trialFimEm: string | null
  proximaCobrancaEm: string | null
  diasRestantes: number
}

export interface PixRenovacaoDto {
  qrCodeBase64: string
  pixCopiaECola: string
  expiracao: string
}

export function assinaturaBloqueada(status: StatusAssinatura): boolean {
  return status === 'Vencida' || status === 'Inadimplente'
}

// Senha DTOs
export interface AlterarSenhaRequest {
  email: string
  code: string
  password: string
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getToken()
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string>) || {}),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

    if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.clear()
      window.location.href = '/login'
    }
    throw new Error('Não autorizado')
  }

  if (res.status === 402 && typeof window !== 'undefined') {
    const rota = window.location.pathname
    // não redireciona se já está na tela de vencimento ou no perfil (onde ele renova)
    if (rota !== '/assinatura-vencida' && !rota.startsWith('/perfil')) {
      window.location.href = '/assinatura-vencida'
      throw new Error('Assinatura vencida')
    }
  }

  const json: ApiResponse<T> = await res.json()
  return json
}

// Auth
export async function login(body: LoginRequest) {
  return request<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function registrar(body: RegistrarRequest) {
  return request<string>('/api/v1/auth/registrar', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

// Senha
export async function solicitarResetSenha(email: string) {
  return request<string>('/api/v1/email/solicitar-reset', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function alterarSenha(body: AlterarSenhaRequest) {
  return request<string>('/api/v1/email/alterar', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

// Assinatura
export async function getStatusAssinatura() {
  return request<AssinaturaStatusDto>('/api/v1/assinatura/status')
}

export async function renovarAssinatura() {
  return request<PixRenovacaoDto>('/api/v1/assinatura/renovar', {
    method: 'POST',
  })
}

export async function iniciarAssinatura() {
  return request<PixRenovacaoDto>('/api/v1/assinatura/checkout', {
    method: 'POST',
  })
}

// Motorista
export async function getMotorista() {
  return request<MotoristaDto>('/api/v1/motorista/perfil')
}

export async function atualizarMotorista(body: AtualizarMotoristaRequest) {
  return request<void>('/api/v1/motorista', {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export async function resetarDados() {
  return request<void>('/api/v1/motorista/resetar', {
    method: 'DELETE',
  })
}

export interface DetalheCombustivelDto {
  viagemId: string
  empresaContratante: string
  dataEncerramento: string
  gastoCombustivel: number
  gastoPedagio: number
  gastoAlimentacao: number
  gastoOutros: number
  totalGastos: number
  kmRodado: number
  valorFrete: number
  saldoLiquido: number
}

export interface RelatorioCombustivelDto {
  mes: number
  ano: number
  nomeMes: string
  totalGastoCombustivel: number
  totalGastoPedagio: number
  totalGastoAlimentacao: number
  totalGastoOutros: number
  totalGastosGeral: number
  totalKmRodado: number
  mediaKmPorLitro: number
  totalLitrosAbastecidos: number
  totalViagensEncerradas: number
  viagens: DetalheCombustivelDto[]
}

// Dashboard
export async function getDashboardResumo(mes: number, ano: number) {
  return request<DashboardResumo>(
    `/api/v1/dashboard/resumo?mes=${mes}&ano=${ano}`
  )
}

export async function getRelatorioCombustivel(mes: number, ano: number) {
  return request<RelatorioCombustivelDto>(
    `/api/v1/dashboard/relatorio-combustivel?mes=${mes}&ano=${ano}`
  )
}

// Veiculo
export async function getVeiculos() {
  return request<Veiculo[]>('/api/v1/veiculo')
}

export async function getVeiculo(id: string) {
  return request<Veiculo>(`/api/v1/veiculo/${id}`)
}

export async function criarVeiculo(body: CriarVeiculoRequest) {
  return request<Veiculo>('/api/v1/veiculo', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function deletarVeiculo(id: string) {
  return request<void>(`/api/v1/veiculo/${id}`, {
    method: 'DELETE',
  })
}

export async function trocarOleo(id: string) {
  return request<Veiculo>(`/api/v1/veiculo/${id}/trocar-oleo`, {
    method: 'PUT',
  })
}

export async function getVeiculoDetalhes(id: string) {
  return request<VeiculoComAlerta>(`/api/v1/veiculo/${id}`)
}

export async function trocarOleoVeiculo(id: string) {
  return request<VeiculoComAlerta>(`/api/v1/veiculo/${id}/trocar-oleo`, {
    method: 'PUT',
  })
}

//Email
export interface StatusEmailDto {
  emailConfirmado: boolean
}

export async function getStatusEmail() {
  return request<StatusEmailDto>('/api/v1/email/status')
}

export async function solicitarConfirmacaoEmail() {
  return request<string>('/api/v1/email/solicitar-confirmacao', { method: 'POST' })
}

export async function confirmarEmail(code: string) {
  return request<string>('/api/v1/email/confirmar', {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
}

// Viagem
export async function getViagens(
  status?: string,
  dataInicio?: string,
  dataFim?: string,
  empresaContratante?: string,
  statusPagamento?: string,
  pageNumber = 1,
  pageSize = 10
) {
  let url = `/api/v1/viagem?pageNumber=${pageNumber}&pageSize=${pageSize}`
  if (status && status !== 'Todos') {
    url += `&status=${status}`
  }
  if (dataInicio) url += `&dataInicio=${dataInicio}`
  if (dataFim) url += `&dataFim=${dataFim}`
  if (empresaContratante) url += `&empresaContratante=${empresaContratante}`
  if (statusPagamento) url += `&statusPagamento=${statusPagamento}`
  return request<Viagem[]>(url)
}

export async function getEmpresasDistintas() {
  return request<string[]>('/api/v1/viagem/empresas')
}

export async function getViagem(id: string) {
  return request<Viagem>(`/api/v1/viagem/${id}`)
}

export async function criarViagem(body: CriarViagemRequest) {
  return request<Viagem>('/api/v1/viagem', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function encerrarViagem(id: string, body: EncerrarViagemRequest) {
  return request<Viagem>(`/api/v1/viagem/${id}/encerrar`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export async function atualizarStatusPagamento(
  id: string,
  novoStatus: 'Pendente' | 'Pago' | 'Cancelado'
) {
  return request<void>(`/api/v1/viagem/${id}/status-pagamento`, {
    method: 'PUT',
    body: JSON.stringify({ novoStatus }),
  })
}

// Entrega
export async function getEntregasPorViagem(viagemId: string) {
  return request<Entrega[]>(`/api/v1/entrega/viagem/${viagemId}`)
}

export async function criarEntrega(body: CriarEntregaRequest) {
  return request<Entrega>('/api/v1/entrega', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

// src/lib/api.ts
export async function confirmarEntrega(id: string, fotos?: File[]) {
  const formData = new FormData()
  if (fotos && fotos.length > 0) {
    fotos.forEach((foto) => {
      formData.append('fotos', foto)
    })
  }
  return request<Entrega>(`/api/v1/entrega/${id}/confirmar`, {
    method: 'PUT',
    body: formData,
  })

}

export async function registrarFalhaEntrega(id: string, motivo: string) {
  return request<Entrega>(`/api/v1/entrega/${id}/falha`, {
    method: 'PUT',
    body: JSON.stringify({ motivo }),
  })
}

export async function excluirEntrega(id: string) {
  return request<void>(`/api/v1/entrega/${id}`, {
    method: 'DELETE',
  })
}

export async function excluirViagem(id: string) {
  return request<void>(`/api/v1/viagem/${id}`, {
    method: 'DELETE',
  })
}

// Manutencao DTOs
export interface ManutencaoDto {
  id: string
  tipo: string
  descricao?: string
  dataRealizacao: string
  kmRealizacao: number
  custo: number
  observacao?: string
}

export interface RegistrarManutencaoRequest {
  veiculoId: string
  tipo: string
  descricao?: string
  dataRealizacao: string
  kmRealizacao: number
  custo: number
  observacao?: string
}

// Manutencao
export async function getManutencoes(veiculoId: string) {
  return request<ManutencaoDto[]>(
    `/api/v1/manutencao/veiculo/${veiculoId}`
  )
}

export async function registrarManutencao(data: RegistrarManutencaoRequest) {
  return request<string>('/api/v1/manutencao', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export async function excluirManutencao(id: string) {
  return request<void>(`/api/v1/manutencao/${id}`, {
    method: 'DELETE'
  })
}
