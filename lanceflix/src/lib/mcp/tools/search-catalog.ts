import { defineTool, ToolError } from '@lovable.dev/mcp-js';
import { z } from 'zod';
import { supabaseForUser } from '../supabase';

export default defineTool({
  name: 'search_catalog', title: 'Pesquisar catálogo Lanceflix',
  description: 'Pesquisa temporadas, episódios e seleções de ofertas publicadas; não fornece arquivos de vídeo nem libera acesso pago.',
  inputSchema: { query: z.string().max(160).default('').describe('Texto a pesquisar no título e descrição.'), kind: z.enum(['all', 'season', 'episode', 'offer']).default('all').describe('Tipo de conteúdo.'), limit: z.number().int().min(1).max(50).default(20).describe('Máximo de resultados.') },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, kind, limit }, ctx) => {
    const client = supabaseForUser(ctx);
    let request = client.from('catalog_entries').select('id,kind,title,description,season_number,chapter_number,href').eq('published', true).order('position').limit(500);
    if (kind !== 'all') request = request.eq('kind', kind);
    const { data, error } = await request;
    if (error) throw new ToolError('Não foi possível consultar o catálogo.');
    const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('pt-BR');
    const term = normalize(query.trim());
    const items = (data ?? []).filter(row => normalize(`${row.title} ${row.description}`).includes(term)).slice(0, limit).map(row => ({
      id: row.id, kind: row.kind, title: row.title, description: row.description, season: row.season_number, chapter: row.chapter_number,
      url: row.kind === 'offer' ? row.href : row.kind === 'episode' ? `https://lanceflix.larimobi.com.br/assistir/${row.id}` : `https://lanceflix.larimobi.com.br/serie/bastidores-do-leilao?temporada=${row.season_number}`,
    }));
    return { content: [{ type: 'text', text: items.length ? items.map(row => `${row.id}: ${row.title}\n${row.description}\n${row.url}`).join('\n\n') : 'Nenhum resultado.' }], structuredContent: { items } };
  },
});
