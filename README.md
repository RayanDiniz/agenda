<h1 align="center">Agenda</h1>

<p align="center">Agenda da ZinidTech com calendário e tarefas num app só: simples, rápida e sem internet. App Android e de desktop para Linux e Windows.</p>

## O que faz

**Calendário**
- Mês inteiro, com o dia de hoje em vermelho e marcas nos dias que têm compromisso (ponto branco) ou tarefa pendente (ponto cinza).
- Tocar num dia mostra os compromissos por horário e as tarefas daquele dia.
- Compromissos com título, data, início e fim (ou dia inteiro) e observação.
- Setas trocam o mês; o botão de calendário volta para hoje. No desktop, as setas do teclado andam pelos dias.

**Tarefas**
- Campo rápido para anotar uma tarefa sem data.
- Tarefas com data aparecem também no calendário.
- Grupos: Atrasadas, Hoje, Próximas, Sem data e Concluídas (com Limpar). A aba mostra quantas estão atrasadas ou para hoje.

**Comum**
- Apagar mostra um aviso com **Desfazer**.
- Exporta e importa uma cópia (arquivo `.json`). No Android, a cópia vai para a área de transferência.
- Tudo fica no aparelho, sem conta e sem internet. Ainda não há lembretes (notificações).

## Estrutura

```
agenda/
├── index.html, app.js, style.css    o app
├── icone.svg                        ícone usado dentro do app (gerado)
├── design/padrao/                   padrão visual dos apps da ZinidTech (cópia): cores, fonte Inter, componentes
├── design/icones/                   ícones no estilo do pacote (gerar-icones.py)
├── capacitor.config.json            app Android com.rayandiniz.agenda
├── scripts/copiar-web.mjs           copia o app e o padrão para www/
├── android/                         projeto Android gerado pelo Capacitor
├── electron/main.cjs                janela do app de desktop (Linux e Windows)
├── build/                           ícones do desktop (icon.png e icon.ico)
├── .github/workflows/               gera o APK e os apps de desktop no GitHub Actions
└── versao-antiga/                   o to-do em React de 2022, guardado como estava
```

## Baixar o APK de teste

No celular, abra https://github.com/RayanDiniz/agenda/releases/download/teste/agenda-teste.apk e instale (o Android pede para permitir apps desta fonte).
O link é sempre o mesmo e traz a versão mais nova da `main`. Cada versão nova instala por cima da anterior, sem perder os dados.
É uma versão de teste, não a da loja.

## Gerar os apps

**Pelo GitHub:** cada push na branch `main` (ou na `master`, enquanto ela for a padrão, ou na `apps-zinidtech`) roda dois workflows. Os arquivos ficam em Actions → execução → Artifacts:
- "APK Android (debug)": `agenda-debug-apk`
- "Apps de desktop (Linux e Windows)": `agenda-linux` (AppImage e .deb) e `agenda-windows` (instalador e portátil)

**No seu PC** (Node 24; para o Android também JDK 21 e Android SDK):

```bash
npm install
npm run desktop            # abre o app no PC
npm run android:apk        # APK em android/app/build/outputs/apk/debug/app-debug.apk
npm run desktop:linux      # instaláveis em dist/
npm run desktop:windows
```

**Ícones:** veja `design/icones/ESTILO.md`. Depois de mudar um glifo, rode `npm run icones`.

**Padrão visual:** veja `design/padrao/PADRAO-VISUAL.md`. É uma cópia do padrão comum dos apps simples da ZinidTech; mude o padrão em todos os apps juntos.
