<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules

- Keep remote agent tools in src/lib/mcp with OAuth client-claim verification and caller-scoped database reads; browser-local tools stay in their owning screens with fail-open telemetry, so agent access never bypasses app permissions.
- Preserve canonical local OAuth consent return paths across password, signup and social login in the existing account dialog, so connecting clients finish authorization without copying session tokens.

- Keep catalog titles, bundled cover imports, and original destination links in one browser-safe catalog module so cards, search, and details use the same content.
- Store swipe-hint dismissal locally in each mounted content row and trigger it only on actual horizontal movement, so scrolling one row never dismisses another row's hints.
- Use shared design-system controls and global semantic tokens for streaming interactions so the presentation stays consistent.
- Keep student identity, profile queries and private favorite mutations in a single root provider; owner-scoped Cloud policies enforce account isolation.
- Define the student React context in a separate browser-safe module with type-only provider dependencies so hot updates cannot replace the context used by mounted consumers.
- Store favorite catalog IDs only and resolve episode metadata from the shared catalog; private avatar files use owner folders and signed URLs.
- Apply display-order numerals through the shared film card's optional rank prop only in the opportunities row; numbering is presentation, not a popularity claim or catalog identity.
- Render the approved logo (vector trace of the transparent asset, lanceflix-logo.svg) through the reusable LanceflixLogo component so header and footer retain identical lettering and the lower arc.
- Model series seasons and their chapter episodes in the browser-safe catalog; keep existing saved IDs attached to individual episodes so restructuring never invalidates student favorites.
- Use typed internal series/watch links through CatalogAction and private episode_media mappings for videos; protected byte-range streams revalidate purchase and playback leases instead of exposing media URLs.
- Keep purchase recommendations in a POST server function using the AI Gateway SDK with validated goals and catalog IDs; resolve links and covers from the shared catalog so model output cannot invent destinations or listings.
- Present the purchase advisor in a controlled right-side Sheet while keeping its form state mounted, so opening and closing never discards goals or recommendations.
- Derive the sitemap from explicit route inclusion decisions and the public episode catalog; omit auth flows and unverified lastmod timestamps so discoverability tracks public content without exposing account pages.
- Keep payment-provider calls in the shared gateway utility and use stable price lookup keys; signed payment events and owner-verified return reconciliation update environment-scoped purchases so browser state cannot grant access.
- Use atomic database playback leases keyed by account and payment environment, with an HttpOnly device cookie and periodic renewal; concurrent devices cannot race to open protected videos.
- Keep purchase revocation monotonic in a database trigger so delayed payment events never restore refunded or disputed access.
- Resolve editable catalog rows through a browser-safe resolver with bundled image keys and immutable episode IDs; shared public queries keep cards, search, favorites and watch pages consistent.
- Validate administrator roles through authenticated server functions and RLS, with database-controlled verified-email provisioning for designated administrators; visitors never receive private management data.
- Replace plan prices through the shared payment utility using the original lookup key and historical price metadata; price changes must not invalidate purchased access.
- Store Lia contact requests server-side and expose them only in administration; never claim email notification without verified sending and a confirmed delivery event.
