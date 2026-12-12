# Como enviar este repositório ao GitHub

O repositório já vem com o **primeiro commit pronto** (branch `main`). Basta apontar para o GitHub e enviar.

```bash
cd everheart-
git remote add origin https://github.com/cacaxubas/everheart-.git
git branch -M main
git push -u origin main
```

Se o repositório do GitHub já tiver algum arquivo (por exemplo um README criado na interface), o push será recusado. Nesse caso:

```bash
git pull origin main --allow-unrelated-histories --no-edit
# se houver conflito no README.md, fique com o deste projeto:
git checkout --ours README.md && git add README.md && git commit --no-edit
git push -u origin main
```

Depois de enviar, confira no GitHub se aparecem as pastas `src`, `assets`, `docs`, `tests`, `tools` e `archive`, e rode `npm test` (precisa do Node.js) para confirmar que tudo funciona.

**Jogar online (GitHub Pages):** Settings → Pages → Source: "Deploy from a branch" → Branch `main`, pasta `/ (root)`. O endereço será `https://cacaxubas.github.io/everheart-/`.

**Rotina a cada alteração:** `git add -A && git commit -m "descrição" && git push`.
