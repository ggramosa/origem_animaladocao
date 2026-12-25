# Origem Animal

[![testes](https://github.com/ggramosa/origem_animaladocao/actions/workflows/testes.yml/badge.svg)](https://github.com/ggramosa/origem_animaladocao/actions/workflows/testes.yml)

Site de adoção de gatos para a ONG Origem Animal, de Brasília. Quem quer adotar vê os gatos disponíveis, filtra por cor e sexo e fala direto com quem cuida do gato pelo WhatsApp. A equipe da ONG cadastra e atualiza tudo num painel com login.

![Página inicial do site](docs/inicio.png)

<p>
  <img src="docs/gatos.png" alt="Lista de gatos disponíveis, com filtros de cor e sexo" width="68%">
  <img src="docs/celular.png" alt="Ficha de um gato no celular" width="22%">
</p>

## O que tem

- Lista de gatos com filtros e uma ficha para cada um: fotos, idade, pelagem, castração e teste de FIV/FeLV.
- Endereço próprio para cada gato (`/gatos/7-amendoa`), para mandar o link no WhatsApp.
- Chave Pix com botão de copiar.
- Painel com login para cadastrar, editar e remover gatos e trocar a senha.

## Tecnologias

| Camada | Escolha |
| --- | --- |
| Front-end | React, TypeScript, Vite e Tailwind CSS |
| API | Node.js e Express, com login por JWT |
| Banco | SQLite no computador e Turso (libSQL) em produção |
| Testes | Jest e Supertest, rodando no GitHub Actions |

## Rodar no computador

Precisa do Node 20 ou mais novo.

```bash
npm install
cp backend/.env.example backend/.env   # e preencha o JWT_SECRET
npm run seed                           # cria o banco com 6 gatos de exemplo
npm run dev:all                        # site em localhost:5173 e API em localhost:3001
```

O painel fica em `/entrar`. No banco de exemplo, o login é `admin@origemanimal.org` com a senha `origem2026`, que só serve para desenvolvimento.

```bash
npm run test:backend   # 28 testes: login, senha inicial, cadastro de gatos, filtros, validação e rotas protegidas
npm run build
```

## Como está organizado

```
src/app/
  App.tsx        rotas e dados dos gatos
  pages/         uma tela por arquivo: início, lista, ficha, login e painel
  components/    menu, rodapé, card do gato, filtros, chave Pix
  lib/           cliente da API, endereços do site e link do WhatsApp
backend/         API Express: rotas, controllers, models e testes
api/index.js     a mesma API como função serverless da Vercel
docs/deploy.md   como publicar na Vercel com o Turso
```

## Decisões

- **O filtro é por cor, não por pelagem.** Quase todo gato que chega à ONG tem pelo curto, então filtrar por pelagem não separaria nada.
- **Nenhum número inventado.** O único número da página inicial é a quantidade de gatos disponíveis, que vem do banco.
- **Um `package.json` só.** A Vercel entende um segundo `package.json` em `backend/` como outro serviço e quebra o build. Por isso a API usa arquivos `.cjs` e divide as dependências com o front-end.
- **Limite de tentativas no login.** São 10 a cada 15 minutos por IP. Em produção serverless, cada instância conta separado.

## O que falta

- Publicar o site.
- Testes do front-end.
- Envio de fotos pelo painel (hoje o cadastro usa o link da imagem).

A estrutura do projeto partiu do site de outra ONG, o Lar dos Anjos, que era de cães. Aqui mudaram o modelo de dados, os filtros, os textos e toda a identidade visual.

## Autora

Feito por **Maria Rita**, estudante de Engenharia de Software no UniCEUB, em Brasília.
