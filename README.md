# +60 Oportunidades para Redução da Carga Tributária

Site estático com oportunidades tributárias para economia e recuperação de créditos.

## Conteúdo

- +60 oportunidades tributárias
- Cards expansíveis com teses, oportunidade e plano de ação
- Busca e filtros por tributo (PIS/COFINS, ICMS, IRPJ/CSLL, Previdenciário, IPI, IBS/CBS etc.)
- Layout responsivo

## Sem bloqueios

O site **não** bloqueia clique direito, atalhos do navegador (Ctrl+U/F12) nem seleção de texto — conteúdo copiável e inspecionável normalmente (os bloqueios antigos, inclusive o `debugger` periódico, foram removidos).

## Testes

```bash
node --test test/            # 60 oportunidades (ids/tags/detailUrl) + ausência de bloqueios
python scripts/test_dados.py # estrutural (main único, aria-pressed/expanded, versão única)
```

## Publicar no GitHub Pages

```bash
git init
git add .
git commit -m "Site +60 Oportunidades"
git branch -M main
git remote add origin https://github.com/silvioalbqrq/60-Oportunidades.git
git push -u origin main
```

Em **Settings → Pages**, escolha a branch `main` e a pasta `/ (root)`.

## Aviso

Material informativo. Não substitui aconselhamento jurídico individualizado.
