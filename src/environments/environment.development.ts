export const environment = {
  production: false,
  /** Defina como true após preencher as credenciais do Firebase */
  firebaseEnabled: false,
  firebase: {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT.appspot.com',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID',
  },
  site: {
    name: 'Auto Prime Motors',
    phone: '(11) 99999-9999',
    whatsapp: '5511999999999',
    email: 'contato@autoprime.com.br',
    address: 'Av. Paulista, 1000 — São Paulo, SP',
    hours: 'Seg–Sáb: 9h às 18h',
  },
};
