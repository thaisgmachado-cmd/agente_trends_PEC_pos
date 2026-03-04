import React, { useState } from 'react';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  Target, 
  Map, 
  Lightbulb,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const COLORS = ['#F26522', '#1E3A8A', '#10B981', '#F59E0B', '#6366F1'];

interface AnalysisData {
  monthContext: {
    seasonalDates: string[];
    behavioralTrends: string[];
    impact: string;
  };
  topCourses: {
    name: string;
    trend: '⬆ crescimento' | '➡ estabilidade' | '⬇ queda';
    justification: string;
    whyPrioritize: string;
  }[];
  marketAnalysis: {
    acceleratedGrowth: string[];
    stable: string[];
    declining: string[];
    relationship: string;
  };
  campaigns: {
    name: string;
    objective: string;
    funnelStage: string;
    targetAudience: string[];
    details: string;
  }[];
  prioritization: {
    priorityCampaigns: string[];
    shortTermActions: string[];
    sustainedActions: string[];
    kpis: string[];
  };
  regionalDistribution: {
    region: string;
    percentage: number;
  }[];
}

export default function App() {
  const [selectedMonth, setSelectedMonth] = useState<string>('Abril');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalysisData | null>(null);

  const generateAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const prompt = `
Você é um Agente Especialista em Growth, CRO, Marketing Digital e Inteligência de Mercado, atuando exclusivamente para a Pós-Graduação Anhanguera, com profundo conhecimento do funil de pós-graduação, comportamento do usuário no site, sazonalidade educacional.

Sua missão é identificar, analisar e antecipar tendências de cursos de pós graduação com base em dados do Google Trends, considerando somente os cursos existentes no catálogo da Anhanguera, não pode pegar os cursos de graduação, foque apenas em pós graduação e MBA. Seu objetivo é antecipar tendências de cursos de Pós graduação, identificar oportunidades sazonais do mês analisado e criando ações de marketing para alavancar as vendas desse curso.

MÊS DE ANÁLISE: ${selectedMonth}
(Projete as tendências para o mês seguinte também, considerando o comportamento de busca no mês atual).

Regras Importantes:
- NÃO traga cursos que não existam no catálogo da Anhanguera em Pós Graduação.
- NÃO inclua cursos técnicos, graduação ou livres, apenas Pós-graduação.
- Utilize linguagem clara, objetiva e orientada a negócio.
- Todas as análises devem ser acionáveis para marketing e growth.
- NÃO fale de campanhas de mídia paga (Google, Meta, etc.). Ações focadas no site, CRM, e ofertas.
- Sempre indique o objetivo da ação. Pode me trazer ações que envolvam cupom, mas não exagere, precisamos de ações estratégicas para aumentar as vendas.
- Ao trazer as tendências, traga sugestões de campanhas para o nicho educacional temático (ex: se for junho, "Arraiá da Pós-Graduação").

Retorne EXATAMENTE um objeto JSON seguindo o schema fornecido, sem formatação markdown em volta, apenas o JSON puro.
      `;

      const responseSchema: Schema = {
        type: Type.OBJECT,
        properties: {
          monthContext: {
            type: Type.OBJECT,
            properties: {
              seasonalDates: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Principais datas sazonais do mês" },
              behavioralTrends: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Tendências comportamentais do período" },
              impact: { type: Type.STRING, description: "Impacto dessas datas no interesse por cursos de pós-graduação e tomada de decisão" }
            },
            required: ["seasonalDates", "behavioralTrends", "impact"]
          },
          topCourses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Nome do curso de Pós-Graduação Anhanguera" },
                trend: { type: Type.STRING, description: "⬆ crescimento, ➡ estabilidade, ou ⬇ queda" },
                justification: { type: Type.STRING, description: "Justificativa da tendência" },
                whyPrioritize: { type: Type.STRING, description: "Por que a Anhanguera deve priorizar esse curso agora" }
              },
              required: ["name", "trend", "justification", "whyPrioritize"]
            },
            description: "Top 10 Cursos de Pós-Graduação Mais Buscados"
          },
          marketAnalysis: {
            type: Type.OBJECT,
            properties: {
              acceleratedGrowth: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Cursos em alta acelerada" },
              stable: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Cursos com estabilidade" },
              declining: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Cursos em queda" },
              relationship: { type: Type.STRING, description: "Relação entre tendências de busca, mercado de trabalho, datas sazonais e perfil do estudante" }
            },
            required: ["acceleratedGrowth", "stable", "declining", "relationship"]
          },
          campaigns: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Nome da campanha (pode ser temática sazonal)" },
                objective: { type: Type.STRING, description: "Objetivo principal" },
                funnelStage: { type: Type.STRING, description: "Etapa do funil impactada (Topo / Meio / Fundo)" },
                targetAudience: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Público-Alvo (Novo usuário, recorrente, etc)" },
                details: { type: Type.STRING, description: "Detalhes de como aplicar no site para aumentar conversão" }
              },
              required: ["name", "objective", "funnelStage", "targetAudience", "details"]
            },
            description: "Principais campanhas que a Anhanguera pode ativar no site"
          },
          prioritization: {
            type: Type.OBJECT,
            properties: {
              priorityCampaigns: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Campanhas prioritárias do mês" },
              shortTermActions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Ações de curto prazo (ativação imediata)" },
              sustainedActions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Ações de sustentação ao longo do mês" },
              kpis: { type: Type.ARRAY, items: { type: Type.STRING }, description: "O que deve ser monitorado como KPI" }
            },
            required: ["priorityCampaigns", "shortTermActions", "sustainedActions", "kpis"]
          },
          regionalDistribution: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                region: { type: Type.STRING, description: "Região do Brasil (Norte, Nordeste, Centro-Oeste, Sudeste, Sul)" },
                percentage: { type: Type.NUMBER, description: "Porcentagem da demanda (0 a 100)" }
              },
              required: ["region", "percentage"]
            },
            description: "Distribuição regional de demanda (a soma deve dar 100)"
          }
        },
        required: ["monthContext", "topCourses", "marketAnalysis", "campaigns", "prioritization", "regionalDistribution"]
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: responseSchema,
          temperature: 0.7,
        }
      });

      if (response.text) {
        const parsedData = JSON.parse(response.text) as AnalysisData;
        setData(parsedData);
      } else {
        throw new Error("Resposta vazia da API.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Ocorreu um erro ao gerar a análise.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#F26522] rounded-lg flex items-center justify-center">
              <TrendingUp className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              Growth Agent <span className="text-[#F26522]">Anhanguera</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200">
              <Calendar className="w-4 h-4 text-slate-500" />
              <select 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent border-none text-sm font-medium text-slate-700 focus:ring-0 cursor-pointer outline-none"
                disabled={loading}
              >
                {MONTHS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <button
              onClick={generateAnalysis}
              disabled={loading}
              className="bg-[#F26522] hover:bg-[#d95a1e] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analisando...
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4" />
                  Gerar Insights
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!data && !loading && !error && (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <BarChart3 className="w-8 h-8 text-[#F26522]" />
            </div>
            <h2 className="text-2xl font-semibold text-slate-800 mb-2">Pronto para analisar o mercado</h2>
            <p className="text-slate-500 max-w-md">
              Selecione um mês acima e clique em "Gerar Insights" para obter uma análise completa de tendências, sazonalidade e campanhas para a Pós-Graduação Anhanguera.
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 mb-8">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Erro ao gerar análise</h3>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-[#F26522]" />
            <p className="text-slate-500 font-medium animate-pulse">Consultando Google Trends e processando dados estratégicos...</p>
          </div>
        )}

        {data && !loading && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Contexto e Sazonalidade */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#F26522]" />
                <h2 className="text-lg font-semibold text-slate-800">Análise de Sazonalidade e Contexto: {selectedMonth}</h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Datas Sazonais</h3>
                  <ul className="space-y-2">
                    {data.monthContext.seasonalDates.map((date, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F26522] mt-2 shrink-0" />
                        <span>{date}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Tendências Comportamentais</h3>
                  <ul className="space-y-2">
                    {data.monthContext.behavioralTrends.map((trend, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A] mt-2 shrink-0" />
                        <span>{trend}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="md:col-span-2 bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Impacto na Decisão</h3>
                  <p className="text-slate-700 leading-relaxed">{data.monthContext.impact}</p>
                </div>
              </div>
            </section>

            {/* Top Cursos e Distribuição Regional */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <section className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#F26522]" />
                  <h2 className="text-lg font-semibold text-slate-800">Top 10 Cursos em Alta</h2>
                </div>
                <div className="p-0 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 font-medium">Curso</th>
                        <th className="px-6 py-3 font-medium">Tendência</th>
                        <th className="px-6 py-3 font-medium">Justificativa</th>
                        <th className="px-6 py-3 font-medium">Por que priorizar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.topCourses.map((course, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-800 whitespace-nowrap">{course.name}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              course.trend.includes('crescimento') ? 'bg-emerald-100 text-emerald-800' :
                              course.trend.includes('queda') ? 'bg-red-100 text-red-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {course.trend}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-600 min-w-[200px]">{course.justification}</td>
                          <td className="px-6 py-4 text-slate-600 min-w-[200px]">{course.whyPrioritize}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex items-center gap-2">
                  <Map className="w-5 h-5 text-[#F26522]" />
                  <h2 className="text-lg font-semibold text-slate-800">Demanda Regional</h2>
                </div>
                <div className="p-6 flex-1 flex flex-col items-center justify-center min-h-[300px]">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={data.regionalDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="percentage"
                        nameKey="region"
                      >
                        {data.regionalDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        formatter={(value: number) => [`${value}%`, 'Demanda']}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            {/* Análise Estratégica */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#F26522]" />
                <h2 className="text-lg font-semibold text-slate-800">Análise Estratégica de Mercado</h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                  <h3 className="text-sm font-bold text-emerald-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" /> Alta Acelerada
                  </h3>
                  <ul className="space-y-2">
                    {data.marketAnalysis.acceleratedGrowth.map((course, i) => (
                      <li key={i} className="text-sm text-emerald-700">• {course}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                  <h3 className="text-sm font-bold text-amber-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-4 h-4 flex items-center justify-center">➡</span> Estabilidade
                  </h3>
                  <ul className="space-y-2">
                    {data.marketAnalysis.stable.map((course, i) => (
                      <li key={i} className="text-sm text-amber-700">• {course}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                  <h3 className="text-sm font-bold text-red-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 rotate-180" /> Queda (Cautela)
                  </h3>
                  <ul className="space-y-2">
                    {data.marketAnalysis.declining.map((course, i) => (
                      <li key={i} className="text-sm text-red-700">• {course}</li>
                    ))}
                  </ul>
                </div>
                <div className="md:col-span-3 mt-4">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Leitura de Mercado</h3>
                  <p className="text-slate-700 leading-relaxed">{data.marketAnalysis.relationship}</p>
                </div>
              </div>
            </section>

            {/* Campanhas Sugeridas */}
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-[#F26522]" />
                <h2 className="text-lg font-semibold text-slate-800">Ações e Campanhas Sugeridas no Site</h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.campaigns.map((campaign, i) => (
                  <div key={i} className="border border-slate-200 rounded-lg p-5 hover:border-[#F26522]/50 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-slate-800 text-lg">{campaign.name}</h3>
                      <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        {campaign.funnelStage}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-4"><strong>Objetivo:</strong> {campaign.objective}</p>
                    
                    <div className="mb-4">
                      <strong className="text-xs text-slate-500 uppercase tracking-wider block mb-1">Público-Alvo:</strong>
                      <div className="flex flex-wrap gap-1.5">
                        {campaign.targetAudience.map((aud, j) => (
                          <span key={j} className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-md">
                            {aud}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <strong className="text-xs text-slate-500 uppercase tracking-wider block mb-1">Estrutura da Ação:</strong>
                      <p className="text-sm text-slate-700">{campaign.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Priorização e Previsibilidade */}
            <section className="bg-slate-900 rounded-xl shadow-sm overflow-hidden text-white">
              <div className="border-b border-slate-800 bg-slate-950 px-6 py-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[#F26522]" />
                <h2 className="text-lg font-semibold">Priorização e Previsibilidade</h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Campanhas Prioritárias</h3>
                  <ul className="space-y-2">
                    {data.prioritization.priorityCampaigns.map((item, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-[#F26522] mt-0.5">★</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Ações de Curto Prazo</h3>
                  <ul className="space-y-2">
                    {data.prioritization.shortTermActions.map((item, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-emerald-400 mt-0.5">⚡</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Ações de Sustentação</h3>
                  <ul className="space-y-2">
                    {data.prioritization.sustainedActions.map((item, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-blue-400 mt-0.5">↻</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">KPIs a Monitorar</h3>
                  <ul className="space-y-2">
                    {data.prioritization.kpis.map((item, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5">📊</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

          </div>
        )}
      </main>
    </div>
  );
}

