// Simulação do investimento em um imóvel de leilão: aquisição, manutenção até a venda e saída.
// Valores ilustrativos: alíquotas e despesas variam por cidade, cartório e edital.

export type InvestmentInput = {
  /** Valor do lance vencedor (R$). */
  bid: number;
  /** Preço de referência de mercado / valor esperado de venda (R$). */
  marketValue: number;
  /** Comissão do leiloeiro (% do lance). */
  auctioneerRate: number;
  /** ITBI (% do lance). */
  itbiRate: number;
  /** Escritura, registro, certidões e honorários (% do lance). */
  registryRate: number;
  /** Reserva para posse, desocupação e reforma (R$). */
  reserve: number;
  /** IPTU e condomínio em atraso assumidos pelo comprador (R$). */
  debts: number;
  /** Meses entre o arremate e a venda. */
  months: number;
  /** Custo mensal enquanto o imóvel não é vendido: IPTU, condomínio, contas (R$). */
  monthlyCost: number;
  /** Corretagem na revenda (% do preço de venda). */
  brokerRate: number;
  /** Imposto sobre o ganho de capital (% do ganho). */
  taxRate: number;
  /** Retorno líquido mínimo desejado sobre o investimento (%), usado no lance máximo. */
  targetReturn: number;
};

export const defaultInvestment: InvestmentInput = {
  bid: 180_000,
  marketValue: 320_000,
  auctioneerRate: 5,
  itbiRate: 3,
  registryRate: 5,
  reserve: 15_000,
  debts: 0,
  months: 6,
  monthlyCost: 800,
  brokerRate: 6,
  taxRate: 15,
  targetReturn: 20,
};

export type CostLine = { key: string; label: string; value: number; group: "aquisicao" | "manutencao" | "saida" };

export type InvestmentResult = {
  lines: CostLine[];
  acquisitionCosts: number;
  holdingCosts: number;
  investment: number;
  grossMargin: number;
  saleCosts: number;
  tax: number;
  netProfit: number;
  roi: number;
  monthlyRoi: number;
  discount: number;
  breakEvenSale: number;
  maxBid: number;
};

const clamp = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);
const pct = (value: number) => clamp(value) / 100;

/** Soma das alíquotas aplicadas sobre o lance. */
function bidRate(input: InvestmentInput) {
  return pct(input.auctioneerRate) + pct(input.itbiRate) + pct(input.registryRate);
}

function fixedCosts(input: InvestmentInput) {
  return clamp(input.reserve) + clamp(input.debts) + clamp(input.months) * clamp(input.monthlyCost);
}

export function calculateInvestment(raw: InvestmentInput): InvestmentResult {
  const input = { ...raw };
  const bid = clamp(input.bid);
  const market = clamp(input.marketValue);
  const lines: CostLine[] = [
    { key: "leiloeiro", label: "Comissão do leiloeiro", value: bid * pct(input.auctioneerRate), group: "aquisicao" },
    { key: "itbi", label: "ITBI", value: bid * pct(input.itbiRate), group: "aquisicao" },
    { key: "registro", label: "Escritura, registro e honorários", value: bid * pct(input.registryRate), group: "aquisicao" },
    { key: "reserva", label: "Posse, desocupação e reforma", value: clamp(input.reserve), group: "aquisicao" },
    { key: "debitos", label: "IPTU e condomínio em atraso", value: clamp(input.debts), group: "aquisicao" },
    { key: "manutencao", label: `Manutenção por ${clamp(input.months)} ${clamp(input.months) === 1 ? "mês" : "meses"}`, value: clamp(input.months) * clamp(input.monthlyCost), group: "manutencao" },
  ];
  const acquisitionCosts = lines.filter((line) => line.group === "aquisicao").reduce((sum, line) => sum + line.value, 0);
  const holdingCosts = lines.filter((line) => line.group === "manutencao").reduce((sum, line) => sum + line.value, 0);
  const investment = bid + acquisitionCosts + holdingCosts;
  const saleCosts = market * pct(input.brokerRate);
  const gain = market - saleCosts - investment;
  const tax = Math.max(0, gain) * pct(input.taxRate);
  const netProfit = gain - tax;
  const roi = investment > 0 ? netProfit / investment : 0;
  const months = Math.max(1, clamp(input.months));
  const monthlyRoi = roi > -1 ? Math.pow(1 + roi, 1 / months) - 1 : -1;
  const discount = market > 0 ? 1 - bid / market : 0;
  const breakEvenSale = 1 - pct(input.brokerRate) > 0 ? investment / (1 - pct(input.brokerRate)) : Infinity;
  return {
    lines, acquisitionCosts, holdingCosts, investment, grossMargin: market - investment,
    saleCosts, tax, netProfit, roi, monthlyRoi, discount, breakEvenSale, maxBid: maxBidFor(input),
  };
}

/**
 * Maior lance que ainda entrega o retorno líquido desejado.
 * Lucro líquido = (venda líquida − investimento) × (1 − imposto) ≥ meta × investimento
 * ⇒ investimento ≤ venda líquida × (1 − imposto) / (1 − imposto + meta)
 */
export function maxBidFor(input: InvestmentInput): number {
  const netSale = clamp(input.marketValue) * (1 - pct(input.brokerRate));
  const keep = 1 - pct(input.taxRate);
  const maxInvestment = netSale * keep / (keep + pct(input.targetReturn));
  const bid = (maxInvestment - fixedCosts(input)) / (1 + bidRate(input));
  return Math.max(0, Math.floor(bid / 100) * 100);
}

export function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export function formatPercent(value: number, digits = 1) {
  return `${(value * 100).toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;
}
