# Dondza Educacional

Plataforma de ensino online construída com Vue 3, Vite, TypeScript, Tailwind CSS, Pinia, Vue Router, Firebase Authentication e Cloud Firestore (plano gratuito Spark), preparada para alojamento na Vercel.

## Arquitectura e funcionalidades principais

- **Quatro perfis**: Visitante, Estudante, Professor e Administrador.
- **Autenticação**: Entrada com conta Google ou com e-mail e palavra-passe, com recuperação de palavra-passe por e-mail e pedido de ajuda directo à equipa via formulário e WhatsApp.
- **Aprovação e número sequencial de estudante**: As contas novas iniciam no estado `pending` e recebem o número `DONDZA0001` (e seguintes) através de transacção atómica no Firestore quando aprovadas pelo administrador.
- **Inscrição com pagamento externo**: O estudante consulta as instruções editáveis de pagamento, submete a referência (M-Pesa, e-Mola ou transferência bancária), o administrador confirma e é gerado um código único de 8 caracteres.
- **Aulas em vídeo do YouTube (`youtube-nocookie.com`)**: As duas primeiras aulas de cada curso são gratuitas e públicas; as restantes lêem o identificador privado na colecção `lessonVideos` apenas para estudantes com código activado ou equipa docente.
- **Progressão sequencial anti-salto**: A aula seguinte e os módulos seguintes exigem visualização efectiva de pelo menos 90% da aula anterior e aprovação nos questionários de módulo.
- **Certificados PDF com QR Code**: Gerados directamente no navegador com verificação pública em `/verificar/:codigo`.

## Configuração no Firebase (Plano Spark gratuito)

Não utilize Firebase Storage nem Cloud Functions. Toda a lógica de autorização é assegurada pelas regras em `firestore.rules`.

O projecto Firebase gratuito ligado a esta aplicação é `gen-lang-client-0520308744` (base de dados Firestore `ai-studio-dondzaeducaciona-f1bedc5c-3fcf-4d21-aabb-f3a454a6e866`), com o ficheiro `firestore.rules` já publicado.

1. No **Firebase Console** do projecto `gen-lang-client-0520308744`, abra **Authentication > Sign-in method**:
   - O método **Google** já vem configurado pelo provisionamento automático.
   - Active manualmente o método **E-mail/Palavra-passe** (**Email/Password**) para permitir registos directos com e-mail.
2. Mantenha `firebase-applet-config.json` e `public/firebase-applet-config.json` sincronizados sempre que publicar numa conta ou projecto diferente.
3. Caso altere o ficheiro `firestore.rules`, publique novamente com:
   ```bash
   firebase deploy --only firestore:rules
   ```

## Primeiro acesso de Administrador e publicação automática do catálogo

1. Entre no site clicando em **Entrar > Continuar com conta Google** usando o endereço `dondzaeducacional@gmail.com`.
2. O sistema promove automaticamente esse perfil para `role: "admin"` e `status: "active"` no Firestore e publica automaticamente os 6 cursos, 60 módulos, aulas iniciais, questionários e definições na base de dados na primeira entrada.
3. Para promover outros administradores manualmente, abra **Cloud Firestore > `users/{uid}`** na consola do Firebase e defina `role: "admin"` e `status: "active"` (ou altere o perfil directamente no painel `/admin`).

## Desenvolvimento local e testes

```bash
npm install
npm run test
npm run lint
npm run build
npm run dev
```

## Publicação na Vercel

O ficheiro `vercel.json` já inclui as regras de reescrita para suportar rotas de página única (SPA) do Vue Router.

1. Ligue o repositório GitHub na Vercel.
2. Defina o comando de compilação como `npm run build` e o directório de saída como `dist`.
3. Nos **Authorized domains** do Firebase Authentication, adicione o domínio atribuído pela Vercel (ex.: `dondzaeducacional.vercel.app`).
