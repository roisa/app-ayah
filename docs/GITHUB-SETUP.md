# Mo Games on GitHub: repo `mogames` at babymo.id/mogames

## How the address works

GitHub Pages serves a repo named `mogames` at `<your-user-site>/mogames/`. A `CNAME` file can only hold a domain
(`babymo.id`), never a path (`babymo.id/mogames`). So **this repo has no CNAME file**: it gets `/mogames` from
its name, and `babymo.id` comes from your user site.

| Piece | Setting |
|---|---|
| Repo | `roisa/mogames` (public; Pages on a private repo needs a paid plan) |
| Pages source | Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` |
| Custom domain | **Leave empty in this repo.** It is inherited from the user site below |
| User site repo | `roisa/roisa.github.io`, with Settings → Pages → Custom domain = `babymo.id` (this writes its `CNAME` file) |
| Result | `https://babymo.id/mogames/` (also every other public Pages repo: `https://babymo.id/<repo>/`) |

### If babymo.id is NOT already on GitHub Pages

1. Create the repo `roisa.github.io` (public) with an `index.html` (it becomes the babymo.id home page).
2. Its Settings → Pages: Deploy from branch `main` / root, Custom domain `babymo.id`, save.
3. At your domain registrar's DNS for babymo.id:
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` records for `@` (optional): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` for `www`: `roisa.github.io`
4. GitHub → your profile Settings → Pages → Add a verified domain → `babymo.id` (TXT record), so nobody else can claim it.
5. Wait for the certificate, then tick **Enforce HTTPS** in the user site's Pages settings.

### If babymo.id is already a different website (Shopify, WordPress, Netlify…)

Then GitHub cannot serve `/mogames` on that domain. Choose one:
- a subdomain: put `games.babymo.id` in this repo's Pages custom domain (this repo gets a `CNAME` file) and add DNS
  `CNAME games → roisa.github.io`. URLs become `https://games.babymo.id/`; or
- a redirect or reverse proxy on the existing host: `babymo.id/mogames/*` → `https://roisa.github.io/mogames/*`.
If you change the address, search the repo for `babymo.id/mogames` and update it (store-kit, privacy, canonical links).

## Repo settings checklist

- [ ] Create `roisa/mogames` (public, no README, no license, no .gitignore: the content is pushed in)
- [ ] Push the content (branch `main`). The full history of app-ayah's `gh-pages` branch comes with it
- [ ] Settings → Pages → Deploy from a branch → `main` / `(root)` → Save
- [ ] Settings → General → Default branch `main`
- [ ] Settings → Branches → add a rule for `main` (optional): require a pull request before merging
- [ ] After the first deploy, open https://babymo.id/mogames/, /privacy/, /support/ and /store-kit/
- [ ] Keep `roisa/app-ayah` live until the app is approved, then turn its old pages into redirects to babymo.id/mogames

## App Store Connect URLs

| Field | URL |
|---|---|
| Marketing URL | https://babymo.id/mogames/ |
| Support URL | https://babymo.id/mogames/support/ |
| Privacy Policy URL | https://babymo.id/mogames/privacy/ |
| Terms of Use (EULA) | Apple's standard EULA: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/ |

## Voice clips (Google Cloud Shell)

`tools/voice/cloudshell.sh` now works from this repo and starts from `main`:
`git clone https://github.com/roisa/mogames.git && cd mogames && bash tools/voice/cloudshell.sh all`
