import { defineTool, ToolError } from '@lovable.dev/mcp-js';
import { supabaseForUser } from '../supabase';
export default defineTool({
  name: 'list_my_favorites', title: 'Consultar minha lista',
  description: 'Lista somente os episódios favoritos da conta conectada, respeitando as permissões existentes.',
  inputSchema: {}, annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_args, ctx) => {
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError('Entre no Lanceflix para consultar sua lista.');
    const client = supabaseForUser(ctx);
    const { data, error } = await client.from('episode_favorites').select('episode_id').eq('user_id', userId).order('created_at', { ascending: false }).limit(100);
    if (error) throw new ToolError('Não foi possível consultar sua lista.');
    if (!data?.length) return { content: [{ type: 'text', text: 'Sua lista está vazia.' }], structuredContent: { episodes: [] } };
    const result = await client.from('catalog_entries').select('id,title,description').eq('published', true).eq('kind', 'episode').in('id', data.map(row => row.episode_id));
    if (result.error) throw new ToolError('Não foi possível consultar os episódios.');
    const episodes = data.flatMap(favorite => (result.data ?? []).filter(row => row.id === favorite.episode_id).map(row => ({ id: row.id, title: row.title, description: row.description, url: `https://lanceflix.larimobi.com.br/assistir/${row.id}` })));
    return { content: [{ type: 'text', text: episodes.map(row => `${row.id}: ${row.title}\n${row.url}`).join('\n') || 'Nenhum episódio publicado na sua lista.' }], structuredContent: { episodes } };
  },
});
