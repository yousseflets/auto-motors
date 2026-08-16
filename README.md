# Auto Prime Motors

Site público e painel administrativo em **Angular 19** com upload de imagens via **Firebase Storage** (Auth + Firestore + Storage).

## Funcionalidades

### Site público
- Home com hero, busca/filtros e estoque em destaque
- Estoque com filtros por marca, modelo, ano, preço, KM e cor
- Página individual do veículo (galeria, descrição, equipamentos, status)
- Sobre e Contato
- Botão flutuante de WhatsApp

### Painel admin (`/admin`)
- Login administrativo
- Dashboard
- CRUD de veículos (cadastro, edição, exclusão)
- Upload de fotos (máx. 10)
- Preço, descrição, KM, ano, cor, combustível, câmbio
- Detalhamento/equipamentos
- Status: disponível / vendido
- Layout responsivo

## Como rodar

```bash
npm install
npm start
```

Acesse: http://localhost:4200

### Login demo (sem Firebase)

Enquanto `firebaseEnabled` estiver `false`, o app usa dados locais (`localStorage`) e login demo:

- E-mail: `admin@autoprime.com.br`
- Senha: `admin123`

## Configuração Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/).
2. Ative **Authentication** (E-mail/senha), **Firestore** e **Storage**.
3. Crie um usuário admin no Authentication.
4. Preencha `src/environments/environment.development.ts` (e `environment.ts` para produção):

```ts
export const environment = {
  production: false,
  firebaseEnabled: true,
  firebase: {
    apiKey: '...',
    authDomain: '...',
    projectId: '...',
    storageBucket: '...',
    messagingSenderId: '...',
    appId: '...',
  },
  site: {
    name: 'Auto Prime Motors',
    phone: '(11) 99999-9999',
    whatsapp: '5511999999999', // DDI+DDD+número, só dígitos
    email: 'contato@autoprime.com.br',
    address: 'Av. Paulista, 1000 — São Paulo, SP',
    hours: 'Seg–Sáb: 9h às 18h',
  },
};
```

5. Publique as regras de exemplo em `firebase/`:

```bash
firebase deploy --only firestore:rules,storage
```

### Coleção Firestore

`vehicles` — documentos com os campos do modelo `Vehicle` (`marca`, `modelo`, `versao`, `ano`, `km`, `cor`, `combustivel`, `cambio`, `preco`, `descricao`, `equipamentos`, `fotos`, `status`, `portas`, `finalPlaca`, `ipvaPago`, `licenciado`, `destaque`, `createdAt`, `updatedAt`).

## Scripts

| Comando        | Descrição              |
|----------------|------------------------|
| `npm start`    | Servidor de desenvolvimento |
| `npm run build`| Build de produção      |

## Estrutura

```
src/app/
  core/          # models, services, guards
  shared/        # header, footer, cards, filtros, WhatsApp, galeria
  pages/         # Home, Estoque, Detalhe, Sobre, Contato
  admin/         # Login, Dashboard, CRUD veículos
```
