/*
 * Configuração da tela de carregamento do Cracker Games BR.
 * Edite este arquivo à vontade — o resto do código não precisa ser tocado
 * pra trocar textos, links ou ligar a API de perfil.
 */
window.CRACKER_CONFIG = {
	// Nome mostrado se o GameDetails do GMod ainda não disparou (primeiro frame).
	fallbackServerName: "Cracker Games BR",

	// Site/loja/forum da comunidade, se tiver.
	siteUrl: "",

	// Logo oficial da Cracker Games BR, mostrada no cabeçalho da tela.
	logoFile: "img/fanarts/cracker-games-logo-02.png",
	// Crédito do autor da arte usada como logo (aparece pequeno, abaixo do
	// nome). Deixe "" se não quiser mostrar nenhum crédito.
	logoCredit: "logo por Muguetos",

	// URL base da API (api/profile.php, api/server_stats.php). Deixe "" para
	// desativar os quadros "Meu Perfil" e o ranking do quadro "Servidor"
	// (mostra um aviso em vez de tentar buscar dados).
	// Ex: "https://painel.crackergamesbr.com/api"
	apiBaseUrl: "",

	// Tempo entre atualizações do ranking ao vivo no quadro "Servidor" (ms).
	serverStatsIntervalMs: 15000,

	// Galeria de imagens de fundo (troca automática entre elas).
	// Por enquanto, desativada de propósito: só entra arte feita pelo
	// Muguetos pra Cracker Games BR. muguetos-bg-02 é a versão nova (sem
	// nenhum texto desenhado nela); a bg-01 (versão antiga, com "CRACKER
	// GAMES" e a assinatura desenhados) fica comentada aqui só de
	// referência. Os screenshots oficiais do Garry's Mod continuam salvos
	// em img/bg/ (gmod-01.jpg a gmod-06.jpg) — é só descomentar as linhas
	// abaixo pra eles voltarem a aparecer na rotação.
	backgrounds: [
		"img/bg/muguetos-bg-02.png",
		// "img/bg/muguetos-bg-01.png",
		// "img/bg/gmod-01.jpg",
		// "img/bg/gmod-02.jpg",
		// "img/bg/gmod-03.jpg",
		// "img/bg/gmod-04.jpg",
		// "img/bg/gmod-05.jpg",
		// "img/bg/gmod-06.jpg",
	],

	// Tempo entre troca automática de imagens de fundo (ms).
	backgroundIntervalMs: 12000,

	// Tempo entre troca automática de curiosidades (ms).
	curiosityIntervalMs: 9000,

	// Curiosidades / fatos sobre o servidor exibidos no quadro "Você sabia?".
	// Troque pelos fatos reais do Cracker Games BR.
	curiosities: [
		"A arte desta tela, o logo e os personagens são do Muguetos, artista da Cracker Games BR.",
		"No servidor você pode ter um pet de verdade: gato ou cachorro com esqueleto 3D que anda atrás de você.",
		"Dá pra vestir acessórios no seu personagem e ajustar a posição de cada um no menu do modelo.",
		"No menu Q as armas da Half-Life 2 são grátis. O resto pode ter preço, definido pelo dono do servidor.",
		"Nos eventos, como Halloween e Invasão Zumbi, o servidor muda de visual e aparecem inimigos novos.",
		"O Biscoitinho, mascote do servidor, ensina tudo na prática — é só seguir o guia no começo.",
		"Existe uma internet dentro do jogo: dá pra criar e visitar sites feitos pelos próprios jogadores.",
		"A música dos menus muda de painel pra painel e continua de onde parou quando você volta.",
		"O servidor tem segredos escondidos pelo mapa. Quem explora com calma acaba achando algum.",
		"Respeite o trabalho dos outros jogadores: destruir base dos outros sem motivo gera punição.",
	],

	// Textos de exemplo pro quadro de Fanarts (título/autor). A imagem de
	// cada entrada é o arquivo dentro de img/fanarts/ com o mesmo índice.
	fanarts: [
		{
			file: "img/fanarts/fanart-01.png",
			title: "Simplificado",
			author: "Muguetos",
		},
	],

	// Música tocando de fundo na tela de carregamento. Toca sozinha (sem
	// precisar de clique, já que o mouse não funciona aqui), em loop
	// permanente. Por decisão do Rhuan, são DUAS músicas (To Damn All... e
	// Eventide), tocando uma depois da outra, em ordem. Dá pra
	// adicionar mais na lista "tracks" abaixo — o sistema de
	// shuffle/troca automática continua funcionando, só está com 1 música
	// só por enquanto.
	// volume vai de 0 (mudo) a 1 (máximo) — 0.15 é baixinho de propósito,
	// só ambiente, pra dar pra conversar/jogar sem a música atrapalhar.
	music: {
		volume: 0.15,

		// Só faz sentido embaralhar com mais de uma música na lista — com
		// uma só, isso não muda nada (fica sempre a mesma, em loop).
		shuffle: true, // sorteia qual música toca (a primeira e as seguintes)

		// Não existe mais nenhum timer que abaixa/corta a música perto do fim
		// do carregamento. Ela só para quando o GMod fecha essa tela de
		// verdade (evento "pagehide"/"unload" do navegador).

		tracks: [
			{
				// versão incompleta/cortada (o Rhuan não achou a música
				// completa) — troque o arquivo aqui se aparecer uma versão
				// completa depois.
				file: "audio/track-01-to-damn-all.mp3",
				title: "To Damn All of the Things I Cannot Do",
				artist: "Zephaniah",
			},
			{
				file: "audio/track-02-eventide.mp3",
				title: "Eventide",
				artist: "Zephaniah",
			},
		],
	},

	// Cidades brasileiras que aparecem em rotação no quadro "Clima &
	// Horário" — o quadro não tenta mais descobrir onde o jogador está, só
	// mostra o clima atual, horário local, mínima/máxima do dia e chance de
	// chuva de cada cidade daqui. Adicione, remova ou troque à vontade — só
	// precisa do nome (pra mostrar), latitude/longitude (pra buscar o clima
	// no Open-Meteo) e um "icon" (o desenho pequeno ao lado do nome, pra não
	// confundir uma cidade com a outra — as opções disponíveis estão
	// listadas em CITY_ICONS no main.js; deixe "" ou tire a linha pra não
	// mostrar nenhum ícone).
	popularCities: [
		{ name: "São Paulo", lat: -23.5505, lon: -46.6333, icon: "skyline" },
		{ name: "Rio de Janeiro", lat: -22.9068, lon: -43.1729, icon: "cristo" },
		{ name: "Sorocaba", lat: -23.5015, lon: -47.4526, icon: "hills" },
		{ name: "Brasília", lat: -15.7939, lon: -47.8828, icon: "congresso" },
		{ name: "Belo Horizonte", lat: -19.9167, lon: -43.9345, icon: "mountain" },
		{ name: "Salvador", lat: -12.9777, lon: -38.5016, icon: "cliff" },
		{ name: "Fortaleza", lat: -3.7172, lon: -38.5433, icon: "beach" },
		{ name: "Curitiba", lat: -25.4284, lon: -49.2733, icon: "greenhouse" },
		{ name: "Recife", lat: -8.0476, lon: -34.8770, icon: "bridge" },
		{ name: "Porto Alegre", lat: -30.0346, lon: -51.2177, icon: "chimneys" },
		{ name: "Manaus", lat: -3.1190, lon: -60.0217, icon: "amazon" },
		{ name: "Goiânia", lat: -16.6869, lon: -49.2648, icon: "park" },
	],

	// Tempo entre a troca automática de cidade mostrada (ms).
	climaCityIntervalMs: 6000,

	// Quem participou do desenvolvimento da Cracker Games BR, mostrado no
	// quadro "Créditos".
	credits: [
		{ name: "Muguet", role: "Artista" },
		{ name: "Arthur", role: "Gerenciador de Servidores" },
		{ name: "CaioMarquezine", role: "Centro de Administração e Monitoramento" },
		{ name: "Nico", role: "Representante autorizado" },
	],
};
