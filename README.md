# Meu Ciclo: prova de conceito (PF I)

Prova de conceito do Projeto Final de Erica Regnier (Departamento de Informática, PUC-Rio), orientado pela Profa. Greis Francy Mireya Silva Calpa.

O objetivo é verificar se a tecnologia escolhida, **Ionic + Angular** (com Capacitor para gerar o app Android/iOS), atende ao que o protótipo vai precisar:

| O que foi testado | Como aparece no app |
|---|---|
| Dados guardados só no aparelho | Banco local IndexedDB (via Dexie). Nada é enviado para a internet. |
| Carregar um histórico realista | Aba **Registrar**, "Carregar dados de exemplo": importa uma das mulheres (M01, M02 ou M03) do dataset semissintético v1.0. |
| Registro personalizável | Aba **Personalizar**: a usuária cria itens novos (escala, sim/não, número ou texto) e esconde os que não usa. Os itens criados aparecem na tela de registro. |
| Registrar um dia | Aba **Registrar**: escolhe a data, preenche os itens ativos e salva. O app mostra em que dia do ciclo aquela data cai. |
| Calcular ciclos a partir dos dados | Aba **Histórico**: o app identifica o início de cada ciclo pelo fluxo (primeiro dia com fluxo depois de mais de 7 dias sem fluxo) e calcula a duração. Nos três perfis do dataset, o resultado confere 100% com os ciclos rotulados. |
| Comparar dois ciclos | Aba **Histórico**: tabela lado a lado (duração, dias de menstruação, média de cada item, eventos) e gráfico de um item ao longo dos dias dos dois ciclos. |
| Funcionar sem internet | Service worker (PWA): depois de aberto uma vez, o app carrega e mostra os dados com a rede desligada. |

## Como rodar

Requisitos: Node.js 20 ou mais novo.

```bash
npm install
npm start            # abre em http://localhost:4200
```

Para testar sem internet (o service worker só roda no build de produção):

```bash
npm run build
npx http-server dist/poc-ciclo/browser -p 4300
# abra http://localhost:4300, depois desligue a rede e recarregue a página
```

Para gerar o app Android (precisa do Android Studio):

```bash
npm run build
npx cap add android
npx cap sync
npx cap open android
```

## Estrutura

```
src/app/
  core/
    models.ts          tipos: Item, Registro, Ciclo
    db.ts              banco local (IndexedDB/Dexie)
    dados.service.ts   importação do dataset, itens e registros
    ciclos.ts          cálculo dos ciclos, médias e séries
  hoje/                aba Registrar
  historico/           aba Histórico (duração e comparação)
  itens/               aba Personalizar
public/data/dataset_v1.0.csv   dataset semissintético v1.0 (embutido no app)
```

## Tecnologias

Angular 22, Ionic 9, Capacitor 9, Dexie 4 e Angular Service Worker.
