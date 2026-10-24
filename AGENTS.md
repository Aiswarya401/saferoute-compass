<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Frontend data goes through src/lib/api.ts: uses the Express+MySQL backend in /backend when VITE_API_URL is set, else localStorage demo mode — user required MySQL, not Supabase/Cloud.
- All map/route/place/safety data is simulated in src/lib/sim-data.ts and must stay labeled as simulated in the UI; SOS never claims an alert was sent.
