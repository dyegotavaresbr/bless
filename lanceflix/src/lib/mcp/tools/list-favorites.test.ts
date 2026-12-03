import { expect, it, vi } from 'vitest';
const { clientForUser } = vi.hoisted(() => ({ clientForUser: vi.fn() }));
vi.mock('@lovable.dev/mcp-js', () => ({ defineTool: (tool: unknown) => tool, ToolError: Error }));
vi.mock('../supabase', () => ({ supabaseForUser: clientForUser }));
import tool from './list-favorites';
it('refuses favorites without a verified owner', async () => {
  await expect(tool.handler({}, { getUserId: () => undefined } as never)).rejects.toThrow('Entre no Lanceflix');
  expect(clientForUser).not.toHaveBeenCalled();
});
it('queries favorites using only the verified caller identity', async () => {
  const eq = vi.fn().mockReturnThis();
  const limit = vi.fn().mockResolvedValue({ data: [], error: null });
  const query = { select: vi.fn().mockReturnThis(), eq, order: vi.fn().mockReturnThis(), limit };
  clientForUser.mockReturnValue({ from: vi.fn().mockReturnValue(query) });
  await tool.handler({}, { getUserId: () => 'verified-account' } as never);
  expect(eq).toHaveBeenCalledWith('user_id', 'verified-account');
});
