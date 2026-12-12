export const PHASES = [
  {
    id: 'p1',
    title: 'Níveis 1–5 · Ato 1 (Aquecimento)',
    minLevel: 1,
    maxLevel: 5,
    summary: 'Primeiros golpes, geração de Cargas de Poder e cuidado inicial com atributos.',
    items: [
      {
        id: 's-killing-palm',
        type: 'skill',
        badge: 'Skill · Tier 1',
        title: 'Killing Palm',
        req: 'Nv 1',
        desc: 'Avanço rápido que finaliza inimigos com pouca vida (cull) e gera Cargas de Poder.'
      },
      {
        id: 's-glacial-cascade',
        type: 'skill',
        badge: 'Skill · Tier 1',
        title: 'Glacial Cascade / Frozen Locus',
        req: 'Nv 1',
        desc: 'Dano inicial de gelo e controle de área até liberar o Ice Strike no nível 14.'
      },
      {
        id: 't-dex-int',
        type: 'gear',
        badge: 'Dica · Atributos',
        title: 'Equilibrar Destreza e Inteligência na árvore',
        req: 'Nv 1+',
        desc: 'O Monk de Gelo precisa dos dois atributos subindo juntos para equipar cajados e cortar gemas.'
      },
      {
        id: 't-vendor-staff',
        type: 'gear',
        badge: 'Dica · Arma',
        title: 'Checar o vendedor da cidade a cada level up',
        req: 'Nv 2+',
        desc: 'Procure um Quarterstaff com bom dano físico ou dano de gelo adicionado sempre que subir de nível.'
      }
    ]
  },
  {
    id: 'p2',
    title: 'Níveis 6–9 · Ato 1 (O Sino de Chefes)',
    minLevel: 6,
    maxLevel: 9,
    summary: 'Desbloqueie o Tempest Bell para derreter chefes e inimigos raros.',
    items: [
      {
        id: 's-tempest-bell',
        type: 'skill',
        badge: 'Skill · Tier 3',
        title: 'Tempest Bell',
        req: 'Nv 6 · 9 Dex / 9 Int',
        desc: 'Acumule Combo batendo, plante o sino no pé do chefe e bata no sino para soltar ondas de choque.'
      },
      {
        id: 'sup-bell',
        type: 'support',
        badge: 'Suporte',
        title: 'Suportes no Tempest Bell',
        req: 'Nv 6+',
        desc: 'Use Ruthless, Overabundance ou Concentrated Effect no sino conforme liberar gemas de suporte.'
      }
    ]
  },
  {
    id: 'p3',
    title: 'Níveis 10–13 · Ato 1 (Explosões em Cadeia)',
    minLevel: 10,
    maxLevel: 13,
    summary: 'Ative sua primeira aura de Espírito e prepare redução de resistência contra chefes.',
    items: [
      {
        id: 'sp-herald-ice',
        type: 'spirit',
        badge: 'Espírito · Tier 4',
        title: 'Herald of Ice',
        req: 'Nv 10 · 13 Dex / 13 Int · 30 Espírito',
        desc: 'Aura obrigatória: inimigos congelados que morrem estilhaçam em gelo e limpam a tela em cadeia.'
      },
      {
        id: 's-frost-bomb',
        type: 'skill',
        badge: 'Skill · Utilidade',
        title: 'Frost Bomb',
        req: 'Nv 10+',
        desc: 'Jogue no pé dos chefes para aplicar Cold Exposure e derrubar a resistência a gelo deles.'
      }
    ]
  },
  {
    id: 'p4',
    title: 'Níveis 14–21 · Ato 1–2 (Nasce o Ice Strike)',
    minLevel: 14,
    maxLevel: 21,
    summary: 'A habilidade principal da build entra em cena e transforma o ritmo do combate.',
    items: [
      {
        id: 's-ice-strike',
        type: 'skill',
        badge: 'Skill Principal · Tier 5',
        title: 'Ice Strike',
        req: 'Nv 14 · 20 Dex / 20 Int',
        desc: 'Combo de 3 golpes rápidos com dash automático e 80% de conversão de dano físico em gelo.'
      },
      {
        id: 'sup-ice-bite',
        type: 'support',
        badge: 'Suporte · Tier 1',
        title: 'Ice Bite no Ice Strike',
        req: 'Nv 14',
        desc: 'Concede bônus pesado de dano de gelo após congelar os inimigos.'
      },
      {
        id: 'sup-crescendo',
        type: 'support',
        badge: 'Suporte · Tier 1',
        title: 'Crescendo no Ice Strike',
        req: 'Nv 14',
        desc: 'Fortalece o ritmo de sequência e encaixa perfeitamente no combo de 3 golpes.'
      },
      {
        id: 'sup-cold-pen',
        type: 'support',
        badge: 'Suporte · Tier 1–2',
        title: 'Primal Armament ou Cold Penetration / Frost Nexus',
        req: 'Nv 16+',
        desc: 'Aumenta o dano elemental do ataque com arma ou perfura resistência a gelo em chefes.'
      },
      {
        id: 'g-runes-staff',
        type: 'gear',
        badge: 'Equipamento',
        title: 'Colocar Runas de Dano Físico ou Gelo no Cajado',
        req: 'Nv 16+',
        desc: 'Aproveite encaixes do cajado com runas de dano físico/gelo para multiplicar o Ice Strike.'
      }
    ]
  },
  {
    id: 'p5',
    title: 'Níveis 22–30 · Ato 2 (Ascendência Invoker)',
    minLevel: 22,
    maxLevel: 30,
    summary: 'Conclua o Trial of the Sekhemas no Ato 2 e ative camadas extras de dano e defesa.',
    items: [
      {
        id: 'asc-blizzard',
        type: 'ascendancy',
        badge: 'Ascendência · 1º Nó',
        title: 'Invoker: I am the Blizzard...',
        req: 'Ato 2 · Trial of the Sekhemas',
        desc: 'Adiciona 15% de dano extra como Gelo em todos os ataques e cria chão congelado ao congelar.'
      },
      {
        id: 'sp-ghost-dance',
        type: 'spirit',
        badge: 'Espírito · Defesa',
        title: 'Ghost Dance',
        req: 'Nv 22+',
        desc: 'Guarda cargas defensivas que recuperam Escudo de Energia com base na sua Evasão ao levar golpe.'
      },
      {
        id: 'sp-combat-frenzy',
        type: 'spirit',
        badge: 'Espírito · Cargas',
        title: 'Combat Frenzy',
        req: 'Nv 26+',
        desc: 'Gera cargas automaticamente ao congelar inimigos para alimentar o Charged Staff.'
      }
    ]
  },
  {
    id: 'p6',
    title: 'Níveis 31–40 · Ato 3 (Cajado Carregado & Maldição)',
    minLevel: 31,
    maxLevel: 40,
    summary: 'Adicione alcance e rajadas elétricas ao cajado e prepare o peitoral de Evasão/ES.',
    items: [
      {
        id: 's-charged-staff',
        type: 'skill',
        badge: 'Skill · Tier 9',
        title: 'Charged Staff',
        req: 'Nv 31 · 40 Dex / 40 Int',
        desc: 'Consome Cargas de Poder para eletrizar o cajado e disparar ondas de choque extras em todo golpe.'
      },
      {
        id: 's-hypothermia',
        type: 'skill',
        badge: 'Skill · Maldição',
        title: 'Hypothermia',
        req: 'Nv 31+',
        desc: 'Maldição que derruba bastante a resistência a gelo de chefes e raros.'
      },
      {
        id: 'g-chest-ev-es',
        type: 'gear',
        badge: 'Equipamento',
        title: 'Preparar Peitoral forte de Evasão + Escudo de Energia',
        req: 'Nv 35+',
        desc: 'O Peitoral vira a peça mais valiosa da build ao pegar o 2º nó do Invoker.'
      }
    ]
  },
  {
    id: 'p7',
    title: 'Níveis 41–55 · Ato 4–6 (Palma Estilhaçadora & Fúria)',
    minLevel: 41,
    maxLevel: 55,
    summary: 'Clear absurdo com Shattering Palm, explosão de Espírito no peitoral e Unbound Avatar.',
    items: [
      {
        id: 's-shattering-palm',
        type: 'skill',
        badge: 'Skill · Tier 11',
        title: 'Shattering Palm',
        req: 'Nv 41 · 52 Dex / 52 Int',
        desc: 'Salto que planta estilhaços de gelo nos alvos; quando o Ice Strike acerta, tudo detona junto.'
      },
      {
        id: 'asc-grace',
        type: 'ascendancy',
        badge: 'Ascendência · 2º Nó',
        title: 'Invoker: Lead me through Grace...',
        req: '2ª Ascendência',
        desc: 'Dá +1 Espírito por 8 ES e +1 Espírito por 20 Evasão do Peitoral. Atenção: Espírito em anéis/amuletos para de contar!'
      },
      {
        id: 'asc-rage',
        type: 'ascendancy',
        badge: 'Ascendência · 3º Nó',
        title: 'Invoker: ...and I Shall Rage',
        req: '3ª Ascendência',
        desc: 'Libera Unbound Avatar (+50% mais dano elemental e todos os golpes acumulam congelamento, choque e queimadura).'
      },
      {
        id: 'g-res-cap',
        type: 'gear',
        badge: 'Equipamento · Meta',
        title: 'Fechar 75% nas Resistências Elementais (Fogo, Gelo, Raio)',
        req: 'Nv 50+',
        desc: 'Fundamental antes de entrar nos mapas do endgame para não tomar hit-kill elemental.'
      }
    ]
  },
  {
    id: 'p8',
    title: 'Níveis 56+ · Endgame (Mapas — Conquerors of Wraeclast)',
    minLevel: 56,
    maxLevel: 100,
    summary: 'Críticos que ignoram resistência elemental, links finais e otimização de cajado e peitoral.',
    items: [
      {
        id: 'asc-sunder',
        type: 'ascendancy',
        badge: 'Ascendência · 4º Nó',
        title: 'Invoker: Sunder my Enemies',
        req: '4ª Ascendência',
        desc: 'Seus golpes críticos ignoram resistências elementais positivas dos monstros e chefes.'
      },
      {
        id: 'sup-endgame',
        type: 'support',
        badge: 'Suporte · Endgame',
        title: 'Fechar links finais do Ice Strike',
        req: 'Endgame · Tier 2–3',
        desc: 'Combine Primal Armament, Practiced Combo, Close Combat ou Concentrated Effect com Ice Bite / Crescendo.'
      },
      {
        id: 'g-endgame-staff',
        type: 'gear',
        badge: 'Equipamento · Endgame',
        title: 'Cajado Endgame (Físico + Gelo + Vel. Ataque + Crítico + +Melee)',
        req: 'Nv 65+',
        desc: 'Priorize alto Dano Físico, Dano de Gelo adicionado, Attack Speed, Critical Hit Chance e +Level to Melee Skills.'
      },
      {
        id: 'g-endgame-chest',
        type: 'gear',
        badge: 'Equipamento · Endgame',
        title: 'Peitoral Endgame de altíssima Evasão + Escudo de Energia',
        req: 'Nv 65+',
        desc: 'Maximiza sua sobrevivência e gera Espírito de sobra via Lead me through Grace.'
      }
    ]
  }
];

export const GEAR_SLOTS = [
  {
    id: 'weapon',
    label: 'Cajado (Quarterstaff)',
    hint: 'Prioridade: Dano Físico alto (80% vira gelo!), Dano de Gelo adicionado, Velocidade de Ataque, Crítico e +Nível Melee.'
  },
  {
    id: 'body',
    label: 'Peitoral (Body Armour)',
    hint: 'Peça mais importante de defesa + Espírito: busque Evasão + Escudo de Energia altos e Resistências.'
  },
  {
    id: 'helmet',
    label: 'Elmo (Helmet)',
    hint: 'Evasão / Escudo de Energia, Vida máxima e Resistências para fechar 75%.'
  },
  {
    id: 'gloves',
    label: 'Luvas (Gloves)',
    hint: 'Dano físico/gelo adicionado aos ataques, Velocidade de Ataque, Vida e Resistências.'
  },
  {
    id: 'boots',
    label: 'Botas (Boots)',
    hint: 'Velocidade de Movimento (Movement Speed) alta + Vida + Resistências + Evasão/ES.'
  },
  {
    id: 'amulet',
    label: 'Amuleto (Amulet)',
    hint: '+Nível de Skills Melee, Vida, Escudo de Energia, Atributos (Dex/Int) e Resistências. Evite Espírito após 2º nó do Invoker.'
  },
  {
    id: 'ring1',
    label: 'Anel 1 (Ring)',
    hint: 'Dano Físico/Gelo adicionado aos ataques, Vida e Resistências Elementais.'
  },
  {
    id: 'ring2',
    label: 'Anel 2 (Ring)',
    hint: 'Dano Físico/Gelo adicionado aos ataques, Mana/Regen ou Resistências que estiverem faltando.'
  },
  {
    id: 'belt',
    label: 'Cinto (Belt)',
    hint: 'Vida máxima, Resistências Elementais/Caos e espaços para Charmes.'
  },
  {
    id: 'flasks',
    label: 'Frascos & Charmes',
    hint: 'Frasco de Vida instantâneo/rápido, Frasco de Mana e Charmes anti-Congelamento / Sangramento.'
  }
];

export const GUIDE_CHAPTERS = [
  {
    id: 'cap1',
    title: 'Capítulo 1 · A alma da build',
    paragraphs: [
      'O Monk de Gelo com a ascendência Invoker é um artista marcial elemental. Você luta de perto com um Cajado (Quarterstaff), mas voa de um inimigo para o outro, congela grupos inteiros e explode a tela em reação em cadeia.',
      'Na atualização 1.0 (Conquerors of Wraeclast), essa build saiu muito bem pelos ajustes em dano elemental e congelamento. Congelar monstros e chefes funciona ao mesmo tempo como controle de grupo e defesa contra ataques perigosos.'
    ],
    bullets: []
  },
  {
    id: 'cap2',
    title: 'Capítulo 2 · Skills por nível (do 1 ao Endgame)',
    paragraphs: [
      'No Path of Exile 2 você corta habilidades em pedras chamadas Uncut Skill Gems e auras passivas em Uncut Spirit Gems.'
    ],
    bullets: [
      'Níveis 1–13: Use Killing Palm (finaliza alvos e gera Cargas de Poder) junto com Glacial Cascade ou Frozen Locus até liberar sua skill principal.',
      'Nível 6 — Tempest Bell: Acumule Combo, plante o sino gigante no pé do chefe e bata no sino para disparar ondas de choque em área.',
      'Nível 10 — Herald of Ice: Primeira aura de Espírito obrigatória. Inimigos congelados que morrem estilhaçam e explodem em cadeia.',
      'Nível 14 — Ice Strike: A estrela da build. Combo de 3 golpes com pequeno dash automático e 80% do dano físico convertido em gelo.',
      'Nível 31 — Charged Staff: Consome Cargas de Poder para eletrizar o cajado e soltar ondas de choque extras a cada ataque do Ice Strike.',
      'Nível 41 — Shattering Palm: Salta no meio dos monstros plantando estilhaços que detonam quando você acerta com Ice Strike.',
      'Para chefes: Frost Bomb (aplica Cold Exposure) e a maldição Hypothermia derrubam a resistência a gelo.'
    ]
  },
  {
    id: 'cap3',
    title: 'Capítulo 3 · Gemas de Suporte e Espírito',
    paragraphs: [
      'Combine suportes que aumentam o ritmo de combo e dano de gelo no Ice Strike, e reserve seu Espírito com auras que amplificam clear e sobrevivência.'
    ],
    bullets: [
      'Suportes do Ice Strike: Ice Bite, Crescendo, Primal Armament, Cold Penetration / Frost Nexus, e no endgame Practiced Combo ou Close Combat / Concentrated Effect.',
      'Herald of Ice (30 Espírito): Motor da limpeza de mapas em cadeia.',
      'Ghost Dance: Converte sua Evasão em recuperação de Escudo de Energia ao tomar dano.',
      'Combat Frenzy: Gera cargas automaticamente ao congelar inimigos, mantendo o Charged Staff sempre ativo.'
    ]
  },
  {
    id: 'cap4',
    title: 'Capítulo 4 · A Ascendência Invoker',
    paragraphs: [
      'No Ato 2, ao concluir o Trial of the Sekhemas, escolha Invoker. Os quatro nós centrais são:'
    ],
    bullets: [
      '1. I am the Blizzard...: Adiciona 15% de dano extra como Gelo em todos os ataques e cria chão congelado ao congelar.',
      '2. Lead me through Grace...: Troca o Espírito de equipamentos comuns por +1 de Espírito a cada 8 de ES e +1 a cada 20 de Evasão do seu Peitoral.',
      '3. ...and I Shall Rage: Libera Unbound Avatar (+50% mais dano elemental e todos os golpes contribuem para Congelamento, Choque e Queimadura).',
      '4. Sunder my Enemies: No endgame, seus críticos ignoram resistências elementais positivas dos monstros.'
    ]
  },
  {
    id: 'cap5',
    title: 'Capítulo 5 · Atributos, Defesa e Cajado',
    paragraphs: [
      'Mantenha Destreza e Inteligência equilibrados (chegando a 86 de cada nas gemas nível 20) e foque em armaduras híbridas de Evasão + Escudo de Energia com Resistências Elementais perto de 75%.'
    ],
    bullets: [
      'Ordem de prioridade no Cajado: 1) Dano Físico alto; 2) Dano de Gelo adicionado aos ataques; 3) Velocidade de Ataque; 4) Chance de Crítico e +Nível de Skills Melee.',
      'Olhe o vendedor da cidade a cada level up e coloque Runas de Dano Físico ou Gelo nos encaixes do cajado.'
    ]
  },
  {
    id: 'cap6',
    title: 'Capítulo 6 · 6 Curiosidades da 1.0 (e Dica de PS5)',
    paragraphs: [
      'Detalhes importantes que evitam erro de iniciante durante a campanha e mapas:'
    ],
    bullets: [
      '1. Cajado Físico ganha de cajado só de gelo porque Ice Strike converte 80% do dano físico para gelo.',
      '2. O Tempest Bell herda os elementos do seu Ice Strike e Charged Staff, congelando e eletrocutando chefes juntos.',
      '3. Congelar é defesa pura: enche o medidor oculto dos chefes e interrompe golpes perigosos.',
      '4. Pegadinha do Lead me through Grace: após pegar esse nó, Espírito em anéis ou amuleto para de contar — foque tudo no Peitoral!',
      '5. Na 1.0 o crítico genérico saiu da árvore, mas cajados têm crítico base alto para fechar no endgame sem sofrer na campanha.',
      '6. No PS5, você pode tirar foto do item na TV com o celular (Google Lens / Texto ao Vivo) ou vincular sua PSN no poe.ninja para atualizar o site rapidamente.'
    ]
  }
];

export const DEFAULT_STATE = {
  level: 1,
  act: 'Ato 1',
  profile: {
    accountName: '',
    charName: '',
    poeNinjaUrl: ''
  },
  stats: {
    life: '',
    es: '',
    evasion: '',
    spirit: '',
    resFire: '',
    resCold: '',
    resLightning: '',
    resChaos: '',
    dex: '',
    int: ''
  },
  checked: {},
  gear: {},
  notes: '',
  activeTab: 'tracker',
  filter: 'all'
};
