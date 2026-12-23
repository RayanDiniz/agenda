<p align="center">
  <img src="design/icones/agenda-1024.png" alt="Ícone da Agenda" width="128">
</p>

<h1 align="center">Agenda</h1>

<p align="center">
  Calendário e tarefas num app só, da <b>ZinidTech</b>.<br>
  Funciona no navegador, no Android, no Linux e no Windows, sem anúncios e sem coletar dados.
</p>

<p align="center">
  <a href="https://github.com/RayanDiniz/agenda/releases/download/teste-atual/Agenda-Android-teste.apk"><img src="https://img.shields.io/badge/Android-baixar%20APK-101114?style=flat-square&logo=android&logoColor=3DDC84" alt="Android"></a>
  <a href="https://github.com/RayanDiniz/agenda/releases/latest/download/Agenda-Windows-Instalador.exe"><img src="https://img.shields.io/badge/Windows-baixar-101114?style=flat-square&logo=windows&logoColor=white" alt="Windows"></a>
  <a href="https://github.com/RayanDiniz/agenda/releases/latest/download/Agenda-Linux.AppImage"><img src="https://img.shields.io/badge/Linux-baixar-101114?style=flat-square&logo=linux&logoColor=white" alt="Linux"></a>
</p>

<p align="center">
  <img src="play-store/captura-1-calendario.png" alt="Agenda com o calendário do mês e os compromissos de hoje" width="260">
</p>

## Baixar

A versão mais nova de cada plataforma está em **[Releases → Latest](https://github.com/RayanDiniz/agenda/releases/latest)**,
e as versões antigas continuam na **[lista de versões](https://github.com/RayanDiniz/agenda/releases)**.

| Plataforma | Download |
|---|---|
| 🌐 Web | abra `web/index.html` no navegador (o site ainda não foi criado) |
| 🤖 Android | [APK de teste mais novo](https://github.com/RayanDiniz/agenda/releases/download/teste-atual/Agenda-Android-teste.apk) |
| 🪟 Windows | [Instalador](https://github.com/RayanDiniz/agenda/releases/latest/download/Agenda-Windows-Instalador.exe) · [Portátil, sem instalar](https://github.com/RayanDiniz/agenda/releases/latest/download/Agenda-Windows-Portatil.exe) |
| 🐧 Linux | [AppImage](https://github.com/RayanDiniz/agenda/releases/latest/download/Agenda-Linux.AppImage) · [.deb (Debian, Ubuntu, Mint)](https://github.com/RayanDiniz/agenda/releases/latest/download/Agenda-Linux.deb) |

O APK do Android é sempre o teste mais novo da `main` (atualizado a cada mudança, sem precisar lançar versão).
Os instaláveis de Windows e Linux saem na versão oficial mais nova; veja [docs/VERSOES.md](docs/VERSOES.md).

No Android, permita instalar apps desta fonte quando o celular pedir. No Windows, se aparecer o aviso do SmartScreen,
clique em **Mais informações** e depois em **Executar assim mesmo**.

## Recursos

- Calendário do mês com o dia de hoje em vermelho e marcas nos dias que têm compromisso (ponto branco) ou tarefa pendente (ponto cinza).
- Tocar num dia mostra os compromissos por horário e as tarefas daquele dia.
- Compromissos com título, data, início e fim (ou dia inteiro) e observação.
- Tarefas com ou sem data, em Atrasadas, Hoje, Próximas, Sem data e Concluídas (com Limpar). A aba mostra quantas estão atrasadas ou para hoje.
- Apagar mostra um aviso com Desfazer.
- Exporta e importa uma cópia (`.json`); ao importar, só entram os itens que ainda não existem.
- No computador, as setas andam pelos dias, `PageUp` e `PageDown` trocam o mês e `Esc` fecha a folha.
- Ainda não há lembretes (notificações).
- Funciona sem internet. Sem anúncios, sem conta e sem coleta de dados ([política de privacidade](web/politica-de-privacidade.html)).

## Estrutura

```
web/            o app em HTML, CSS e JavaScript: o site e a base de todas as plataformas
android/        app Android (Capacitor)
desktop/        apps de desktop (Electron): electron/ comum, linux/ e windows/ com os recursos de cada um
play-store/     textos e imagens da página da Play Store
design/icones/  ícone da Agenda e o gerador de todos os tamanhos
tests/          testes das datas e da conferência dos dados
docs/           documentação
versao-antiga/  o to-do em React de 2022, guardado como estava
```

Detalhes em [docs/ESTRUTURA.md](docs/ESTRUTURA.md).

## Desenvolvimento

Precisa do Node 24. O Android pede também o JDK 21 e o Android SDK.

```bash
npm install
npm test                 # testes das datas e da conferência dos dados
npm run desktop          # abre o app de desktop
npm run desktop:linux    # gera AppImage e .deb em dist/
npm run desktop:windows  # gera o instalador e o portátil em dist/
npm run android:apk      # gera o APK de debug
```

Para ver o site, basta abrir `web/index.html` no navegador.

## Documentação

- [Estrutura e decisões](docs/ESTRUTURA.md)
- [Análise de segurança](docs/SEGURANCA.md)
- [Versões oficiais e downloads](docs/VERSOES.md)
- [Publicar na Play Store](docs/PLAY-STORE.md)
- [Ícone e estilo](design/icones/ESTILO.md)

## Ajude o projeto

Para apoiar o trabalho, você pode enviar um Pix pelo link https://livepix.gg/rayandiniz
