# All Motors | Frontend

Interface web e mobile do CRM 360° da All Motors, construída com React,
TypeScript, Vite e Tailwind CSS.

## Executar localmente

```bash
npm install
npm run dev
```

O frontend ficará disponível em `http://localhost:5173`.

Configure `VITE_API_URL` usando `.env.example` se a API não estiver em
`http://localhost:8080/api/v1`. O login autentica no backend e mantém o token JWT
e os dados do usuário no armazenamento local do navegador.

## Deploy na Vercel

O arquivo [vercel.json](./vercel.json) configura o fallback do React Router para `index.html` e
cabeçalhos básicos de segurança. No projeto Vercel, use:

- Root Directory: `website-frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_URL=https://api.crm.allmotorsbrasil.com.br/api/v1`

## Verificações

```bash
npm run lint
npm run build
```

## Telas

- Dashboard regional
- Pipeline de vendas
- Test-rides e frota
- Catálogo AIMA
- Omnichannel
- Clientes 360°
- Automações e relatórios
- Login e ações rápidas do CRM

A autenticação está integrada ao backend. Os demais módulos ainda exibem dados
demonstrativos enquanto suas integrações são implementadas.
