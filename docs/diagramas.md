# Diagramas do Alcateia

Desenho proposto, ainda sem implementação. Os blocos Mermaid são renderizáveis no GitHub.

## Estrutural — componentes

```mermaid
flowchart TB
  Pessoa[Pessoa no celular ou desktop] --> UI[React 19 + TypeScript strict]
  UI --> Shell[Rotas e componentes acessíveis / Tailwind]
  Shell --> Hooks[Hooks por módulo / TanStack Query]
  Hooks --> Regras[Domínios puros: compras, agenda, finanças]
  Hooks --> Repo[Repositórios tipados]
  Repo --> Client[Cliente Supabase singleton]
  Client --> Auth[Supabase Auth]
  Client --> API[Data API + RPCs delimitadas]
  API --> RLS[RLS + GRANT mínimo]
  RLS --> DB[(PostgreSQL / alcateia_id)]
  DB --> Pub[Publicação INSERT e UPDATE]
  Pub --> RT[Realtime filtrado por família]
  RT --> Hooks
  Client --> Exclusao[Função servidor: exclusão Auth coordenada]
  Exclusao --> DB
  Exclusao --> Auth
  UI --> SW[Service Worker / Workbox]
  SW --> Assets[CacheFirst: assets versionados]
  SW --> Dados[NetworkFirst GET privado: sem cache persistente]
  SW --> Fallback[Fallback offline e aviso de atualização]
```

## Estrutural — entidades

```mermaid
erDiagram
  AUTH_USERS ||--|| PERFIS : possui
  AUTH_USERS ||--o{ MEMBROS_ALCATEIA : vinculos
  ALCATEIAS ||--|{ MEMBROS_ALCATEIA : contem
  ALCATEIAS ||--o{ CONVITES : emite
  ALCATEIAS ||--|{ LISTAS_COMPRAS : organiza
  LISTAS_COMPRAS ||--o{ ITENS_COMPRA : contem
  ALCATEIAS ||--o{ LEMBRETES : agenda
  LEMBRETES ||--|{ VERSOES_LEMBRETE : vigencias
  LEMBRETES ||--o{ CONCLUSOES_LEMBRETE : ocorrencias
  VERSOES_LEMBRETE ||--o{ CONCLUSOES_LEMBRETE : historico
  MEMBROS_ALCATEIA o|--o{ VERSOES_LEMBRETE : responsavel
  ALCATEIAS ||--o{ TRANSACOES : registra
  ALCATEIAS ||--o{ ORCAMENTOS_MENSAIS : define
  AUTH_USERS ||--o{ PEDIDOS_EXCLUSAO : solicita
```

Uma associação ativa por usuário e até cinco membros ativos por família. Relações históricas podem persistir enquanto permitido pela retenção. FKs de negócio carregam também alcateia_id para não cruzar famílias. Convites/tentativas/pedidos são privados.

## Comportamental — casos de uso

Representação de atores e casos de uso em Mermaid; setas indicam participação, não sequência temporal. Admin herda capacidades do membro.

```mermaid
flowchart LR
  Visitante[Visitante]
  Membro[Membro autenticado]
  Admin[Administrador]
  Calendario[Agenda do celular]
  Admin -. herda .-> Membro
  subgraph Alcateia[Alcateia PWA]
    UC1([Criar conta / entrar / recuperar senha])
    UC2([Criar Alcateia e tornar-se admin])
    UC3([Aceitar convite e entrar como membro])
    UC4([Criar listas e adicionar itens])
    UC5([Usar Modo Compras e marcar itens])
    UC6([Limpar comprados com proteção de conflito])
    UC7([Criar e concluir lembretes recorrentes])
    UC8([Exportar evento .ics])
    UC9([Registrar receita/despesa e consultar mês])
    UC10([Configurar família e orçamento])
    UC11([Gerar / compartilhar / revogar convite])
    UC12([Promover / rebaixar / remover membro])
    UC13([Excluir Alcateia])
    UC14([Exportar dados / excluir conta / sair])
  end
  Visitante --> UC1
  Membro --> UC2
  Membro --> UC3
  Membro --> UC4
  Membro --> UC5
  Membro --> UC6
  Membro --> UC7
  Membro --> UC8
  UC8 --> Calendario
  Membro --> UC9
  Membro --> UC14
  Admin --> UC10
  Admin --> UC11
  Admin --> UC12
  Admin --> UC13
```

Precondição UC2/UC3: conta confirmada sem vínculo ativo. UC12 não pode remover/rebaixar último admin. UC13 exige reautenticação e confirmação. Todos os casos de dados validam associação no servidor.

## Comportamental — marcação concorrente

```mermaid
sequenceDiagram
  actor A as Membro A
  participant UIA as PWA A
  participant DB as PostgreSQL + RLS
  participant RT as Realtime
  participant UIB as PWA B
  A->>UIA: Marcar item comprado
  UIA->>UIA: Feedback otimista e envio bloqueado por item
  UIA->>DB: estado=true, id, versão esperada
  DB->>DB: Validar vínculo, tenant e versão
  alt Versão coincide
    DB-->>UIA: Registro confirmado, versão +1
    DB->>RT: UPDATE persistido
    RT-->>UIB: Evento filtrado e autorizado
    UIB->>DB: Revalidar consulta
    DB-->>UIB: Estado atual autorizado
    UIB->>UIB: Mover item e mostrar autor
  else Versão mudou
    DB-->>UIA: Conflito
    UIA->>UIA: Reconciliar snapshot e avisar usuário
    UIA->>DB: Buscar versão atual
  end
```
