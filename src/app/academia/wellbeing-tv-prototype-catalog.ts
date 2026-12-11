// Inventário bibliográfico do PDF de curadoria fornecido pelo Instituto.
// As propostas de aplicação são atividades autorais, sem citações da transcrição.
export const wellbeingTvPrototypeTracks = [
  "Fundamentos do florescimento",
  "Corpo, atenção e gratidão",
  "Escolhas e bem-estar",
  "Emoções e apoio",
  "Generosidade e relações",
  "Hábitos e objetivos",
  "Criatividade e exploração",
  "Presença e conexão",
  "Liderança e trabalho",
] as const;

const entries = [
  ["003", "Do que é feita uma vida boa? Lições do mais longo estudo sobre felicidade", "Robert Waldinger", "robert_waldinger_what_makes_a_good_life_lessons_from_the_longest_study_on_happiness", "Relações de confiança", "Quem você procura quando uma entrega trava? Escolha um contato e combine como pedir ajuda cedo."],
  ["004", "A surpreendente ciência da felicidade", "Dan Gilbert", "dan_gilbert_the_surprising_science_of_happiness", "Previsão emocional", "Antes de uma mudança, anote como espera se sentir. Após uma semana, compare a previsão com o que de fato sentiu."],
  ["005", "O poder da vulnerabilidade", "Brené Brown", "brene_brown_the_power_of_vulnerability", "Pedir apoio com clareza", "Em uma reunião segura, nomeie uma dúvida de trabalho e peça uma ajuda específica sem expor informações pessoais."],
  ["006", "O meu derrame de perspicácia", "Jill Bolte Taylor", "jill_bolte_taylor_my_stroke_of_insight", "Perspectivas sobre saúde", "Ao discutir um relato pessoal sobre saúde, separe a experiência da pessoa de orientações que exigem avaliação profissional."],
  ["007", "Os hábitos da felicidade", "Matthieu Ricard", "matthieu_ricard_the_habits_of_happiness", "Hábitos de atenção", "Escolha um momento cotidiano para observar sua experiência por um minuto. Descreva o que percebeu, sem avaliar desempenho."],
  ["008", "Você não é refém das suas emoções", "Lisa Feldman Barrett", "lisa_feldman_barrett_you_aren_t_at_the_mercy_of_your_emotions_your_brain_creates_them", "Nomear emoções", "Antes de responder a uma mensagem difícil, descreva a situação e considere duas interpretações possíveis para o que sentiu."],
  ["009", "Os benefícios do exercício para o cérebro", "Wendy Suzuki", "wendy_suzuki_the_brain_changing_benefits_of_exercise", "Movimento na rotina", "Observe se há uma pausa em que movimentar-se seja confortável e acessível para você. Considere também uma alternativa sem atividade física."],
  ["010", "Quer ser feliz? Seja grato", "David Steindl-Rast", "david_steindl_rast_want_to_be_happy_be_grateful", "Gratidão específica", "Agradeça a alguém por uma contribuição concreta. Explique o que ela tornou possível para a equipe."],
  ["011", "O paradoxo da escolha", "Barry Schwartz", "barry_schwartz_the_paradox_of_choice", "Escolhas no trabalho", "Para uma decisão pequena, escreva primeiro dois critérios, depois compare apenas as opções que atendem a ambos."],
  ["012", "O enigma da experiência versus memória", "Daniel Kahneman", "daniel_kahneman_the_riddle_of_experience_vs_memory", "Experiência e memória", "Ao revisar uma reunião, compare uma anotação feita na hora com sua lembrança no dia seguinte. O que ficou em cada registro?"],
  ["013", "Temos controle sobre nossas próprias decisões?", "Dan Ariely", "dan_ariely_are_we_in_control_of_our_own_decisions", "Decisões e contexto", "Olhe um formulário de escolha da equipe. Teste se a ordem e a opção pré-selecionada tornam uma alternativa mais fácil de escolher."],
  ["014", "O Índice do Planeta Feliz", "Nic Marks", "nic_marks_the_happy_planet_index", "Indicadores de bem-estar", "Compare dois indicadores de bem-estar. Escreva que pergunta cada um responde e um aspecto que ele deixa de fora."],
  ["015", "Menos coisas, mais felicidade", "Graham Hill", "graham_hill_less_stuff_more_happiness", "Simplicidade e consumo", "Identifique um estoque ou recurso subutilizado. Antes de comprar algo novo, teste se reaproveitar o que existe atende à necessidade."],
  ["016", "O dom e o poder da coragem emocional", "Susan David", "susan_david_the_gift_and_power_of_emotional_courage", "Coragem emocional", "Em uma conversa difícil, escreva em privado o que está sentindo e qual valor profissional gostaria de preservar na resposta."],
  ["017", "Como fazer do estresse seu amigo", "Kelly McGonigal", "kelly_mcgonigal_how_to_make_stress_your_friend", "Demandas e apoio", "Diante de uma entrega tensa, liste a demanda, os recursos disponíveis e qual ajuste pode ser combinado com a equipe."],
  ["018", "Por que todos nós precisamos praticar primeiros socorros emocionais", "Guy Winch", "guy_winch_why_we_all_need_to_practice_emotional_first_aid", "Apoio e cuidado emocional", "Apresente os canais de apoio disponíveis no trabalho. Deixe a decisão de procurá-los com a pessoa e preserve a privacidade."],
  ["019", "Como os piores momentos da vida nos transformam em quem somos", "Andrew Solomon", "andrew_solomon_how_the_worst_moments_in_our_lives_make_us_who_we_are", "Sentido em transições", "Pense numa transição que queira revisitar. Registre em privado um apoio que fez diferença e um limite que deseja respeitar."],
  ["020", "Por que você deve definir seus medos em vez de seus objetivos", "Tim Ferriss", "tim_ferriss_why_you_should_define_your_fears_instead_of_your_goals", "Preparar decisões difíceis", "Escolha uma decisão reversível. Liste o que pode dar errado, uma medida de prevenção e como você voltaria atrás."],
  ["021", "Como comprar felicidade", "Michael Norton", "michael_norton_how_to_buy_happiness", "Generosidade no cotidiano", "Combine com um colega uma forma de compartilhar um recurso que seja útil e caiba no tempo de ambos."],
  ["022", "Ajudar os outros nos torna mais felizes — mas importa como fazemos isso", "Elizabeth Dunn", "elizabeth_dunn_helping_others_makes_us_happier_but_it_matters_how_we_do_it", "Ajudar com autonomia", "Pergunte a quem receberá ajuda qual problema seria mais útil resolver. Combine o tipo de apoio antes de agir."],
  ["023", "Você é um doador ou um tomador?", "Adam Grant", "adam_grant_are_you_a_giver_or_a_taker", "Reciprocidade e limites", "Antes de aceitar mais um pedido, cheque sua capacidade e ofereça o apoio que consegue cumprir, com prazo e limite."],
  ["024", "Estamos vivendo uma escassez de empatia, mas podemos consertar isso", "Jamil Zaki", "jamil_zaki_we_re_experiencing_an_empathy_shortage_but_we_can_fix_it_together", "Empatia e escuta", "Numa discordância, devolva em uma frase o que você ouviu. Pergunte se captou o ponto antes de defender sua posição."],
  ["025", "Meu desejo: A Carta pela Compaixão", "Karen Armstrong", "karen_armstrong_my_wish_the_charter_for_compassion", "Compaixão no trabalho", "Identifique uma dificuldade que possa aliviar sem expor ninguém. Pergunte à pessoa se o gesto seria bem-vindo."],
  ["026", "Garra: O poder da paixão e da perseverança", "Angela Duckworth", "angela_lee_duckworth_grit_the_power_of_passion_and_perseverance", "Persistência e revisão", "Escolha uma meta e um ponto de revisão. Defina um sinal para insistir e outro para ajustar a estratégia."],
  ["027", "Dentro da mente de um mestre da procrastinação", "Tim Urban", "tim_urban_inside_the_mind_of_a_master_procrastinator", "Começar uma tarefa difícil", "Escolha a menor ação que permite começar uma tarefa adiada. Reserve um intervalo curto e observe o que dificultou avançar."],
  ["028", "Tente algo novo por 30 dias", "Matt Cutts", "matt_cutts_try_something_new_for_30_days", "Experimento de hábito", "Escolha uma mudança pequena e registre, por uma semana, em quais condições a experiência coube na rotina."],
  ["029", "Esqueça as grandes mudanças, comece com um minúsculo hábito", "BJ Fogg", "https://www.youtube.com/watch?v=AdKUJxjn-R8", "Gatilhos e hábitos", "Vincule uma ação pequena a um gesto que já faz na rotina. Revise ao fim da semana se o gatilho foi fácil de reconhecer."],
  ["030", "Como alcançar seus objetivos mais ambiciosos", "Stephen Duneier", "https://www.youtube.com/watch?v=TQMbvJNRpLE", "Dividir metas", "Transforme uma meta ampla em três ações observáveis. Escolha o primeiro passo que você consegue concluir hoje."],
  ["031", "As escolas matam a criatividade?", "Sir Ken Robinson", "sir_ken_robinson_do_schools_kill_creativity", "Criatividade e aprendizagem", "Em um problema aberto, convide a equipe a propor soluções em dois formatos, como rascunho e descrição verbal."],
  ["032", "Seu gênio criativo elusivo", "Elizabeth Gilbert", "elizabeth_gilbert_your_elusive_creative_genius", "Processo criativo", "Faça um rascunho de baixa fidelidade antes de pedir feedback sobre uma ideia. Peça uma observação concreta, com foco no processo."],
  ["033", "Brincar é mais do que diversão", "Stuart Brown", "stuart_brown_play_is_more_than_just_fun", "Exploração e brincadeira", "Use materiais simples para explorar uma ideia durante cinco minutos. Ao fim, identifique o que o teste tornou visível."],
  ["034", "Meu ano de dizer sim para tudo", "Shonda Rhimes", "shonda_rhimes_my_year_of_saying_yes_to_everything", "Escolhas e energia", "Ao aceitar uma atividade nova, escolha também o que será adiado ou delegado para preservar tempo e energia."],
  ["035", "Contos de criatividade e brincadeira", "Tim Brown", "tim_brown_tales_of_creativity_and_play", "Prototipagem criativa", "Monte duas versões rápidas de uma proposta. Compare o que cada uma ajuda a testar antes de escolher qual desenvolver."],
  ["036", "A arte da quietude", "Pico Iyer", "pico_iyer_the_art_of_stillness", "Quietude e atenção", "Reserve um intervalo curto sem notificações, se a sua função permitir, e observe o que ficou mais fácil de perceber."],
  ["037", "Nublado com chance de alegria", "Gavin Pretor-Pinney", "gavin_pretor_pinney_cloudy_with_a_chance_of_joy", "Curiosidade no cotidiano", "Observe por um minuto algo familiar à sua volta. Anote um detalhe que você normalmente deixa passar."],
  ["038", "Natureza. Beleza. Gratidão.", "Louie Schwartzberg", "louie_schwartzberg_nature_beauty_gratitude", "Natureza e conexão", "Se houver um lugar acessível, faça uma breve pausa para observar elementos naturais. Considere uma imagem ou som como alternativa."],
  ["039", "5 maneiras de ouvir melhor", "Julian Treasure", "julian_treasure_5_ways_to_listen_better", "Escuta no trabalho", "Em uma passagem de tarefa, repita o que entendeu sobre prazo e próximo passo. Dê à outra pessoa a chance de corrigir."],
  ["040", "Como as árvores conversam umas com as outras", "Suzanne Simard", "suzanne_simard_how_trees_talk_to_each_other", "Interdependência", "Use a interdependência como metáfora. Desenhe quais pessoas e informações permitem uma entrega e confirme onde há um gargalo real."],
  ["041", "Como grandes líderes inspiram ação", "Simon Sinek", "simon_sinek_how_great_leaders_inspire_action", "Propósito na liderança", "Ao apresentar uma tarefa, explique quem será beneficiado e como a entrega ajuda. Peça ao time que formule esse propósito em suas palavras."],
  ["042", "O quebra-cabeça da motivação", "Dan Pink", "dan_pink_the_puzzle_of_motivation", "Autonomia e motivação", "Em uma entrega com prazo fixo, ofereça escolha sobre o modo de execução e explicite quais limites precisam ser respeitados."],
  ["043", "Esqueça a hierarquia no trabalho", "Margaret Heffernan", "margaret_heffernan_forget_the_pecking_order_at_work", "Cooperação e voz", "Numa reunião em que poucas pessoas falam, convide contribuições por um canal alternativo e combine como elas serão devolvidas."],
  ["044", "O segredo feliz para trabalhar melhor", "Shawn Achor", "shawn_achor_the_happy_secret_to_better_work", "Bem-estar e trabalho", "Pergunte o que ajuda as pessoas a trabalhar bem em uma semana exigente. Use as respostas para avaliar um ajuste do ambiente."],
  ["045", "O que nos faz sentir bem com nosso trabalho?", "Dan Ariely", "dan_ariely_what_makes_us_feel_good_about_our_work", "Valor e reconhecimento", "Ao revisar uma entrega, mostre qual parte será usada, por quem e em qual decisão. Pergunte o que ainda falta para a pessoa entender sua contribuição."],
] as const;

export interface WellbeingTvReference {
  id: string;
  title: string;
  speaker: string;
  url: string;
  track: string;
  theme: string;
  practice: string;
}

export const wellbeingTvPrototypeReferences: readonly WellbeingTvReference[] = entries.map(([number, title, speaker, source, theme, practice]) => ({
  id: `ted-${number}`,
  title,
  speaker,
  url: source.startsWith('https://') ? source : `https://www.ted.com/talks/${source}`,
  track: wellbeingTvPrototypeTracks[Math.floor((Number(number) - 1) / 5)]!,
  theme,
  practice,
}));

