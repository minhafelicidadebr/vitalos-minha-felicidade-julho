// Inventário dos 45 registros do PDF "Mapeamento do Ecossistema TED" (fila de curadoria).
// Só metadados de referência: identificador, título, autoria, ano e a classificação do PDF.
// A classificação PERMA/FIB/ODS do PDF é APROXIMAÇÃO EDITORIAL; nada aqui está publicado nem tem direito revisado.
// Títulos e autoria vieram da extração do PDF e precisam de conferência editorial (alguns títulos quebram em linha).
export interface InventoryRow {
  id: string;
  providerId: string;
  titleOriginal: string | null;
  titlePt: string;
  speaker: string | null;
  year: number;
  perma: string;
  fib: string;
  ods: string;
}

export const TED_INVENTORY: readonly InventoryRow[] = [
  {
    "id": "TED-001",
    "providerId": "martin_seligman_the_new_era_of_positive_psychology",
    "titleOriginal": "The new era of positive psychology",
    "titlePt": "A nova era da psicologia positiva",
    "speaker": "Martin Seligman",
    "year": 2004,
    "perma": "Significado (Meaning) e Engajamento (Engagement)",
    "fib": "Bem-estar Psicológico",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-002",
    "providerId": "mihaly_csikszentmihalyi_flow_the_secret_to_happiness",
    "titleOriginal": "Flow, the secret to happiness",
    "titlePt": "Flow, o segredo da felicidade",
    "speaker": "Mihaly Csikszentmihalyi",
    "year": 2004,
    "perma": "Engajamento (Engagement)",
    "fib": "Uso do Tempo",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-003",
    "providerId": "robert_waldinger_what_makes_a_good_life_lessons_from",
    "titleOriginal": "What makes a good life? Lessons from the longest study on",
    "titlePt": "Do que é feita uma vida boa? Lições do mais longo estudo",
    "speaker": null,
    "year": 2015,
    "perma": "Relacionamentos (Relationships)",
    "fib": "Vitalidade Comunitária",
    "ods": "ODS 3 - Saúde e Bem-estar (fator preventivo de doenças"
  },
  {
    "id": "TED-004",
    "providerId": "dan_gilbert_the_surprising_science_of_happiness",
    "titleOriginal": "The surprising science of happiness",
    "titlePt": "A surpreendente ciência da felicidade",
    "speaker": "Dan Gilbert",
    "year": 2004,
    "perma": "Emoções Positivas (Positive Emotions) e Resiliência",
    "fib": "Bem-estar Psicológico",
    "ods": "ODS 12 - Consumo e Produção Responsáveis"
  },
  {
    "id": "TED-005",
    "providerId": "brene_brown_the_power_of_vulnerability",
    "titleOriginal": "The power of vulnerability",
    "titlePt": "O poder da vulnerabilidade",
    "speaker": "Brené Brown",
    "year": 2010,
    "perma": "Relacionamentos (Relationships) e Significado (Meaning)",
    "fib": "Bem-estar Psicológico e Vitalidade Comunitária",
    "ods": "ODS 5 - Igualdade de Gênero e ODS 10 - Redução das"
  },
  {
    "id": "TED-006",
    "providerId": "jill_bolte_taylor_my_stroke_of_insight",
    "titleOriginal": "My stroke of insight",
    "titlePt": "O meu derrame de perspicácia",
    "speaker": "Jill Bolte Taylor",
    "year": 2008,
    "perma": "Significado (Meaning) e Vitalidade (Vitality)",
    "fib": "Bem-estar Psicológico",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-007",
    "providerId": "matthieu_ricard_the_habits_of_happiness",
    "titleOriginal": "The habits of happiness",
    "titlePt": "Os hábitos da felicidade",
    "speaker": "Matthieu Ricard",
    "year": 2004,
    "perma": "Emoções Positivas (Positive Emotions) e Significado",
    "fib": "Bem-estar Psicológico e Cultura",
    "ods": "ODS 16 - Paz, Justiça e Instituições Eficazes"
  },
  {
    "id": "TED-008",
    "providerId": "lisa_feldman_barrett_you_aren_t_at_the_mercy_of_your_",
    "titleOriginal": "You aren't at the mercy of your emotions",
    "titlePt": "Você não é refém das suas emoções",
    "speaker": "Lisa Feldman Barrett",
    "year": 2017,
    "perma": "Emoções Positivas (Regulação) e Realização",
    "fib": "Educação e Bem-estar Psicológico",
    "ods": "ODS 4 - Educação de Qualidade"
  },
  {
    "id": "TED-009",
    "providerId": "wendy_suzuki_the_brain_changing_benefits_of_exercise",
    "titleOriginal": "The brain-changing benefits of exercise",
    "titlePt": "Os benefícios do exercício para o cérebro",
    "speaker": "Wendy Suzuki",
    "year": 2017,
    "perma": "Vitalidade (Vitality)",
    "fib": "Saúde",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-010",
    "providerId": "david_steindl_rast_want_to_be_happy_be_grateful",
    "titleOriginal": "Want to be happy? Be grateful",
    "titlePt": "Quer ser feliz? Seja grato",
    "speaker": "David Steindl-Rast",
    "year": 2013,
    "perma": "Emoções Positivas e Significado",
    "fib": "Bem-estar Psicológico e Vitalidade Comunitária",
    "ods": "ODS 12 - Consumo e Produção Responsáveis"
  },
  {
    "id": "TED-011",
    "providerId": "barry_schwartz_the_paradox_of_choice",
    "titleOriginal": "The paradox of choice",
    "titlePt": "O paradoxo da escolha",
    "speaker": "Barry Schwartz",
    "year": 2005,
    "perma": "Emoções Positivas",
    "fib": "Bem-estar Psicológico e Padrão de Vida",
    "ods": "ODS 12 - Consumo e Produção Responsáveis"
  },
  {
    "id": "TED-012",
    "providerId": "daniel_kahneman_the_riddle_of_experience_vs_memory",
    "titleOriginal": "The riddle of experience vs. memory",
    "titlePt": "O enigma da experiência versus memória",
    "speaker": "Daniel Kahneman",
    "year": 2010,
    "perma": "Emoções Positivas (Experiência) vs",
    "fib": "Bem-estar Psicológico",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-013",
    "providerId": "dan_ariely_are_we_in_control_of_our_own_decisions",
    "titleOriginal": "Are we in control of our own decisions?",
    "titlePt": "Temos controle sobre nossas próprias decisões?",
    "speaker": "Dan Ariely",
    "year": 2008,
    "perma": "Engajamento (Agência e Tomada de Decisão)",
    "fib": "Boa Governança",
    "ods": "ODS 12 - Consumo e Produção Responsáveis"
  },
  {
    "id": "TED-014",
    "providerId": "nic_marks_the_happy_planet_index",
    "titleOriginal": "The Happy Planet Index",
    "titlePt": "O Índice do Planeta Feliz",
    "speaker": "Nic Marks",
    "year": 2010,
    "perma": "Significado (Meaning) e Vitalidade",
    "fib": "Diversidade Ecológica e Padrão de Vida",
    "ods": "ODS 13 - Ação Contra a Mudança Global do Clima"
  },
  {
    "id": "TED-015",
    "providerId": "graham_hill_less_stuff_more_happiness",
    "titleOriginal": "Less stuff, more happiness",
    "titlePt": "Menos coisas, mais felicidade",
    "speaker": "Graham Hill",
    "year": 2011,
    "perma": "Engajamento (Foco) e Emoções Positivas (Liberdade)",
    "fib": "Padrão de Vida e Uso do Tempo",
    "ods": "ODS 12 - Consumo e Produção Responsáveis"
  },
  {
    "id": "TED-016",
    "providerId": "susan_david_the_gift_and_power_of_emotional_courage",
    "titleOriginal": "The gift and power of emotional courage",
    "titlePt": "O dom e o poder da coragem emocional",
    "speaker": "Susan David",
    "year": 2017,
    "perma": "Emoções Positivas (Regulação) e Significado",
    "fib": "Bem-estar Psicológico",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-017",
    "providerId": "kelly_mcgonigal_how_to_make_stress_your_friend",
    "titleOriginal": "How to make stress your friend",
    "titlePt": "Como fazer do estresse seu amigo",
    "speaker": "Kelly McGonigal",
    "year": 2013,
    "perma": "Relacionamentos (Relationships) e Vitalidade (Vitality)",
    "fib": "Saúde e Vitalidade Comunitária",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-018",
    "providerId": "guy_winch_why_we_all_need_to_practice_emotional_first",
    "titleOriginal": "Why we all need to practice emotional first aid",
    "titlePt": "Por que todos nós precisamos praticar primeiros socorros",
    "speaker": null,
    "year": 2014,
    "perma": "Vitalidade (Vitality) e Emoções Positivas",
    "fib": "Saúde e Uso do Tempo",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-019",
    "providerId": "andrew_solomon_how_the_worst_moments_in_our_lives_",
    "titleOriginal": "How the worst moments in our lives make us who we are",
    "titlePt": "Como os piores momentos da vida nos transformam em",
    "speaker": null,
    "year": 2014,
    "perma": "Significado (Meaning) e Relacionamentos",
    "fib": "Diversidade Cultural e Bem-estar Psicológico",
    "ods": "ODS 10 - Redução das Desigualdades"
  },
  {
    "id": "TED-020",
    "providerId": "tim_ferriss_why_you_should_define_your_fears_instead_o",
    "titleOriginal": "Why you should define your fears instead of your goals",
    "titlePt": "Por que você deve definir seus medos em vez de seus",
    "speaker": null,
    "year": 2017,
    "perma": "Realização (Accomplishment) e Engajamento",
    "fib": "Bem-estar Psicológico e Uso do Tempo",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-021",
    "providerId": "michael_norton_how_to_buy_happiness",
    "titleOriginal": "How to buy happiness",
    "titlePt": "Como comprar felicidade",
    "speaker": "Michael Norton",
    "year": 2011,
    "perma": "Relacionamentos (Relationships) e Significado (Meaning)",
    "fib": "Vitalidade Comunitária e Padrão de Vida",
    "ods": "ODS 10 - Redução das Desigualdades"
  },
  {
    "id": "TED-022",
    "providerId": "elizabeth_dunn_helping_others_makes_us_happier_but_it",
    "titleOriginal": "Helping others makes us happier -- but it matters how we do it",
    "titlePt": "Ajudar os outros nos torna mais felizes -- mas importa como",
    "speaker": null,
    "year": 2019,
    "perma": "Significado (Meaning) e Relacionamentos",
    "fib": "Vitalidade Comunitária",
    "ods": "ODS 17 - Parcerias e Meios de Implementação"
  },
  {
    "id": "TED-023",
    "providerId": "adam_grant_are_you_a_giver_or_a_taker",
    "titleOriginal": "Are you a giver or a taker?",
    "titlePt": "Você é um doador ou um tomador?",
    "speaker": "Adam Grant",
    "year": 2016,
    "perma": "Relacionamentos (Relationships) e Realização",
    "fib": "Uso do Tempo e Vitalidade Comunitária",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-024",
    "providerId": "jamil_zaki_we_re_experiencing_an_empathy_shortage_bu",
    "titleOriginal": "We're experiencing an empathy shortage, but we can fix it",
    "titlePt": "Estamos vivendo uma escassez de empatia, mas podemos",
    "speaker": null,
    "year": 2017,
    "perma": "Relacionamentos (Relationships)",
    "fib": "Educação e Vitalidade Comunitária",
    "ods": "ODS 16 - Paz, Justiça e Instituições Eficazes"
  },
  {
    "id": "TED-025",
    "providerId": "karen_armstrong_my_wish_the_charter_for_compassion",
    "titleOriginal": "My wish: The Charter for Compassion",
    "titlePt": "Meu desejo: A Carta pela Compaixão",
    "speaker": "Karen Armstrong",
    "year": 2008,
    "perma": "Significado (Meaning)",
    "fib": "Cultura e Vitalidade Comunitária",
    "ods": "ODS 16 - Paz, Justiça e Instituições Eficazes"
  },
  {
    "id": "TED-026",
    "providerId": "angela_lee_duckworth_grit_the_power_of_passion_and_p",
    "titleOriginal": "Grit: The power of passion and perseverance",
    "titlePt": "Garra: O poder da paixão e da perseverança",
    "speaker": "Angela",
    "year": 2013,
    "perma": "Realização (Accomplishment) e Engajamento",
    "fib": "Educação e Uso do Tempo",
    "ods": "ODS 4 - Educação de Qualidade"
  },
  {
    "id": "TED-027",
    "providerId": "tim_urban_inside_the_mind_of_a_master_procrastinator",
    "titleOriginal": "Inside the mind of a master procrastinator",
    "titlePt": "Dentro da mente de um mestre da procrastinação",
    "speaker": "Tim Urban",
    "year": 2016,
    "perma": "Realização (Accomplishment) e Engajamento",
    "fib": "Uso do Tempo e Bem-estar Psicológico",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-028",
    "providerId": "matt_cutts_try_something_new_for_30_days",
    "titleOriginal": "Try something new for 30 days",
    "titlePt": "Tente algo novo por 30 dias",
    "speaker": "Matt Cutts",
    "year": 2011,
    "perma": "Realização (Accomplishment) e Engajamento",
    "fib": "Uso do Tempo e Saúde",
    "ods": "ODS 12 - Consumo e Produção Responsáveis (hábitos de"
  },
  {
    "id": "TED-029",
    "providerId": "bj_fogg_forget_big_change_start_with_a_tiny_habit",
    "titleOriginal": "Forget big change, start with a tiny habit",
    "titlePt": "Esqueça as grandes mudanças, comece com um minúsculo",
    "speaker": null,
    "year": 2012,
    "perma": "Realização (Accomplishment) e Emoções Positivas",
    "fib": "Saúde e Bem-estar Psicológico",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-030",
    "providerId": "stephen_duneier_how_to_achieve_your_most_ambitious_",
    "titleOriginal": "How to Achieve Your Most Ambitious Goals",
    "titlePt": "Como alcançar seus objetivos mais ambiciosos",
    "speaker": "Stephen",
    "year": 2017,
    "perma": "Realização (Accomplishment) e Engajamento",
    "fib": "Educação e Uso do Tempo",
    "ods": "ODS 4 - Educação de Qualidade"
  },
  {
    "id": "TED-031",
    "providerId": "sir_ken_robinson_do_schools_kill_creativity",
    "titleOriginal": "Do schools kill creativity?",
    "titlePt": "As escolas matam a criatividade?",
    "speaker": "Sir Ken Robinson",
    "year": 2006,
    "perma": "Realização (Accomplishment) e Engajamento",
    "fib": "Educação e Cultura",
    "ods": "ODS 4 - Educação de Qualidade"
  },
  {
    "id": "TED-032",
    "providerId": "elizabeth_gilbert_your_elusive_creative_genius",
    "titleOriginal": "Your elusive creative genius",
    "titlePt": "Seu gênio criativo elusivo",
    "speaker": "Elizabeth Gilbert",
    "year": 2009,
    "perma": "Significado (Meaning) e Vitalidade (Saúde Mental)",
    "fib": "Bem-estar Psicológico",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-033",
    "providerId": "stuart_brown_play_is_more_than_just_fun",
    "titleOriginal": "Play is more than just fun",
    "titlePt": "Brincar é mais do que diversão",
    "speaker": "Stuart Brown",
    "year": 2008,
    "perma": "Emoções Positivas e Relacionamentos",
    "fib": "Uso do Tempo e Saúde",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-034",
    "providerId": "shonda_rhimes_my_year_of_saying_yes_to_everything",
    "titleOriginal": "My year of saying yes to everything",
    "titlePt": "Meu ano de dizer sim para tudo",
    "speaker": "Shonda Rhimes",
    "year": 2016,
    "perma": "Relacionamentos (Relationships) e Vitalidade",
    "fib": "Uso do Tempo",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-035",
    "providerId": "tim_brown_tales_of_creativity_and_play",
    "titleOriginal": "Tales of creativity and play",
    "titlePt": "Contos de criatividade e brincadeira",
    "speaker": "Tim Brown",
    "year": 2008,
    "perma": "Engajamento e Realização",
    "fib": "Padrão de Vida (Inovação) e Bem-estar Psicológico",
    "ods": "ODS 9 - Indústria, Inovação e Infraestrutura"
  },
  {
    "id": "TED-036",
    "providerId": "pico_iyer_the_art_of_stillness",
    "titleOriginal": "The art of stillness",
    "titlePt": "A arte da quietude",
    "speaker": "Pico Iyer",
    "year": 2014,
    "perma": "Vitalidade (Vitality) e Significado (Meaning)",
    "fib": "Uso do Tempo e Saúde",
    "ods": "ODS 3 - Saúde e Bem-estar"
  },
  {
    "id": "TED-037",
    "providerId": "gavin_pretor_pinney_cloudy_with_a_chance_of_joy",
    "titleOriginal": "Cloudy with a chance of joy",
    "titlePt": "Nublado com chance de alegria",
    "speaker": "Gavin Pretor-Pinney",
    "year": 2013,
    "perma": "Emoções Positivas (Admiração/Awe) e Engajamento",
    "fib": "Diversidade Ecológica e Bem-estar Psicológico",
    "ods": "ODS 15 - Vida Terrestre (Consciência Ambiental)"
  },
  {
    "id": "TED-038",
    "providerId": "louie_schwartzberg_nature_beauty_gratitude",
    "titleOriginal": "Nature. Beauty. Gratitude.",
    "titlePt": "Natureza. Beleza. Gratidão.",
    "speaker": "Louie Schwartzberg",
    "year": 2011,
    "perma": "Significado (Meaning) e Emoções Positivas",
    "fib": "Diversidade Ecológica e Cultura",
    "ods": "ODS 15 - Vida Terrestre"
  },
  {
    "id": "TED-039",
    "providerId": "julian_treasure_5_ways_to_listen_better",
    "titleOriginal": "5 ways to listen better",
    "titlePt": "5 maneiras de ouvir melhor",
    "speaker": "Julian Treasure",
    "year": 2011,
    "perma": "Relacionamentos (Relationships) e Engajamento",
    "fib": "Saúde e Vitalidade Comunitária",
    "ods": "ODS 11 - Cidades e Comunidades Sustentáveis"
  },
  {
    "id": "TED-040",
    "providerId": "suzanne_simard_how_trees_talk_to_each_other",
    "titleOriginal": "How trees talk to each other",
    "titlePt": "Como as árvores conversam umas com as outras",
    "speaker": "Suzanne",
    "year": 2016,
    "perma": "Relacionamentos (Relationships) e Significado",
    "fib": "Diversidade Ecológica e Resiliência Ecológica",
    "ods": "ODS 15 - Vida Terrestre"
  },
  {
    "id": "TED-041",
    "providerId": "simon_sinek_how_great_leaders_inspire_action",
    "titleOriginal": "How great leaders inspire action",
    "titlePt": "Como grandes líderes inspiram ação",
    "speaker": "Simon Sinek",
    "year": 2009,
    "perma": "Significado (Meaning)",
    "fib": "Boa Governança e Padrão de Vida",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-042",
    "providerId": "dan_pink_the_puzzle_of_motivation",
    "titleOriginal": "The puzzle of motivation",
    "titlePt": "O quebra-cabeça da motivação",
    "speaker": "Dan Pink",
    "year": 2009,
    "perma": "Engajamento (Autonomia/Maestria) e Significado",
    "fib": "Uso do Tempo e Padrão de Vida",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  },
  {
    "id": "TED-043",
    "providerId": "margaret_heffernan_forget_the_pecking_order_at_work",
    "titleOriginal": "Forget the pecking order at work",
    "titlePt": "Esqueça a hierarquia no trabalho",
    "speaker": "Margaret Heffernan",
    "year": 2015,
    "perma": "Relacionamentos (Relationships)",
    "fib": "Vitalidade Comunitária",
    "ods": "ODS 17 - Parcerias e Meios de Implementação"
  },
  {
    "id": "TED-044",
    "providerId": "shawn_achor_the_happy_secret_to_better_work",
    "titleOriginal": "The happy secret to better work",
    "titlePt": "O segredo feliz para trabalhar melhor",
    "speaker": "Shawn Achor",
    "year": 2011,
    "perma": "Emoções Positivas (Positive Emotions) e Realização",
    "fib": "Bem-estar Psicológico",
    "ods": "ODS 3 - Saúde e Bem-estar e ODS 8"
  },
  {
    "id": "TED-045",
    "providerId": "dan_ariely_what_makes_us_feel_good_about_our_work",
    "titleOriginal": "What makes us feel good about our work?",
    "titlePt": "O que nos faz sentir bem com nosso trabalho?",
    "speaker": "Dan Ariely",
    "year": 2012,
    "perma": "Significado (Meaning) e Realização",
    "fib": "Uso do Tempo e Bem-estar Psicológico",
    "ods": "ODS 8 - Trabalho Decente e Crescimento Econômico"
  }
];
