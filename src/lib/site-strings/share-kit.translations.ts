/**
 * Spanish, Brazilian Portuguese and Simplified Chinese for the Commercial
 * Break share kit (see share-kit.ts for the English and how it's changed).
 */
import type { KitKey } from './share-kit'

type Dict = Record<KitKey, string>

export const kitEs: Dict = {
  'hero.title_judge': '{first}, gracias por ser parte del jurado',
  'hero.title': 'Ayúdanos a correr la voz',
  'hero.lede': 'Si quieres publicar algo sobre el concurso, aquí tienes todo, listo para copiar o cambiar.',

  'link.title': 'Tu enlace',
  'link.lede_tagged':
    'Usa este enlace en tu publicación. Green Streets solo ve un número: cuántas personas visitaron la página del concurso desde tu publicación.',
  'link.lede': 'Usa este enlace en tu publicación.',
  'link.copy': 'Copiar enlace',
  'copy': 'Copiar',
  'copied': 'Copiado',

  'pics.title': 'Imágenes',
  'pics.lede': 'Cuadrada para el feed, vertical para las historias.',
  'pics.save_square': 'Guardar para una publicación',
  'pics.save_story': 'Guardar para una historia',
  'card.contest': 'Tarjeta del concurso',
  'card.contest_alt':
    'Una mano sostiene un teléfono que muestra las barras de color de la televisión en el andén de la Línea Verde en Medford/Tufts, con las palabras "Haz un anuncio que anime a caminar, ir en bici o usar el transporte público. Envía un video o una imagen. Seis anuncios ganan tarjetas de regalo, $500 al mejor video, y los seis salen en Instagram y Facebook con el nombre de su autor. Hasta el 17 de enero."',
  'card.judge': 'Tu tarjeta de jurado',
  'card.judge_alt':
    'Una tarjeta que dice "Soy jurado de un concurso de anuncios, {name}, {org}", con el logo de {org}, y "Haz un anuncio en video o en imagen sobre caminar, la bici o el transporte público. El mejor video gana $500 en tarjeta de regalo. Hasta el 17 de enero."',

  'words.title': 'Textos para publicar',
  'words.lede': 'Copia uno y cambia lo que quieras. Tu enlace ya está incluido.',
  'post.short_label': 'Publicación corta (Bluesky, X, Threads)',
  'post.short':
    'Haz un video de 30‑60 seg o un anuncio en imagen sobre caminar, bici o transporte público en MA. Tarjeta de regalo de $500 al mejor video y $125 al mejor anuncio en imagen, y los ganadores salen en Instagram y Facebook la semana del Super Bowl. Hasta el 17/1: {link}',
  'post.news_label': 'Párrafo para un boletín',
  'post.news':
    'Green Streets Initiative, una organización sin fines de lucro de Somerville que ayuda a la gente a caminar, andar en bici y usar el transporte público, organiza Commercial Break, un concurso de anuncios que animen a la gente de Massachusetts a caminar, andar en bici o tomar el autobús o el tren. Se puede hacer un video de 30 a 60 segundos o un anuncio en imagen: una sola imagen, como una publicación en tu feed. Es gratis para cualquier persona de 13 años o más que viva en Massachusetts o estudie en una universidad de allí, y quienes tienen de 13 a 17 años necesitan el permiso de su padre, madre o tutor. Se participa en la página del concurso, sin crear una cuenta. Seis anuncios ganan premios: $500 al mejor anuncio en video, $125 a cada uno de los mejores videos de caminar, de bici y de transporte público, $125 para el Premio del Público y $125 al mejor anuncio en imagen. Green Streets paga para publicar los seis en Facebook e Instagram en todo Massachusetts durante la semana del Super Bowl, con el nombre de quien lo hizo, y los derechos de autor siguen siendo de cada autor.',
  'post.news_end_judge':
    '{name}, de {org}, es parte del jurado, y las inscripciones cierran el 17 de enero: {link}',
  'post.news_end': 'Las inscripciones cierran el 17 de enero: {link}',
  'post.own_label': 'Para tu propia cuenta',
  'post.own':
    'Soy parte del jurado de un concurso de anuncios y me encantaría ver lo que haces. Commercial Break busca videos de 30 a 60 segundos, o anuncios en imagen, que animen a la gente a caminar, andar en bici o tomar el autobús o el tren. Basta con un teléfono, y es gratis para cualquier persona de 13 años o más que viva en Massachusetts o estudie en una universidad de allí. Seis anuncios ganan premios, $500 al mejor video y $125 al mejor anuncio en imagen, y Green Streets Initiative paga para publicar los seis en Facebook e Instagram durante la semana del Super Bowl con tu nombre. Tu anuncio sigue siendo tuyo. Participa hasta el 17 de enero: {link}',
  'post.org_label': 'Para la cuenta de tu organización',
  'post.org':
    '¿Conoces a alguien que haga videos o diseño gráfico? {name}, de nuestro equipo, es parte del jurado de Commercial Break, un concurso de anuncios de Green Streets Initiative, una organización sin fines de lucro de Massachusetts. Haz un video de 30 a 60 segundos o una imagen que anime a la gente a caminar, andar en bici o tomar el autobús o el tren. Basta con un teléfono. El mejor video gana una tarjeta de regalo de $500, otros cinco anuncios ganan $125 cada uno, y los seis salen en Facebook e Instagram la semana del Super Bowl con tu nombre. Los derechos de tu anuncio siguen siendo tuyos. Es gratis para cualquier persona de 13 años o más en Massachusetts. Participa hasta el 17 de enero: {link}',

  'facts.title': '¿Vas a escribir tu propio texto?',
  'facts.lede': 'Estos son los datos que hay que poner bien.',
  'facts.make_k': 'Qué hacer',
  'facts.make_v':
    'Un anuncio en video de 30 a 60 segundos, o un anuncio en imagen (una sola imagen), que anime a la gente a caminar, andar en bici o tomar el autobús o el tren en Massachusetts. Basta con un teléfono.',
  'facts.wins_k': 'Qué gana',
  'facts.wins_v':
    'Que sea gracioso, que emocione, o que simplemente den ganas de salir. Muestra algo real del viaje, del lugar o de la gente, y trata bien a todos, incluidos los conductores.',
  'facts.who_k': 'Quién puede participar',
  'facts.who_v':
    'Cualquier persona de 13 años o más que viva en Massachusetts o estudie en una universidad de aquí. De 13 a 17 años se necesita el permiso de un padre, madre o tutor por correo. Gratis, hasta 3 anuncios por persona.',
  'facts.how_k': 'Cómo participar',
  'facts.how_v':
    'Sube el video o la imagen, o pega un enlace de YouTube, Vimeo o TikTok, en la página del concurso. No hace falta una cuenta.',
  'facts.prizes_k': 'Premios',
  'facts.prizes_v':
    '$500 al mejor anuncio en video. $125 a cada uno de los mejores anuncios de caminar, de bici y de transporte público. $125 para el Premio del Público, por votación pública. $125 al mejor anuncio en imagen, elegido por el jurado.',
  'facts.run_k': 'La campaña',
  'facts.run_v':
    'Green Streets paga para publicar los seis anuncios ganadores en Facebook e Instagram en todo Massachusetts durante la semana del Super Bowl, con el nombre de quien lo hizo. Los derechos de cada anuncio siguen siendo de quien lo hizo.',
  'facts.dates_k': 'Fechas',
  'facts.dates_v': 'Las inscripciones cierran el 17 de enero. El jurado elige hasta 10 finalistas, entre videos y anuncios en imagen, para una votación pública del 27 de enero al 7 de febrero. Los ganadores se anuncian el 9 de febrero.',

  'end.rules': 'Lee las reglas completas',
  'end.questions': '¿Preguntas? Escribe a {email}.',
}

export const kitPtBR: Dict = {
  'hero.title_judge': '{first}, obrigado por avaliar os anúncios',
  'hero.title': 'Ajude a divulgar',
  'hero.lede': 'Se quiser postar sobre o concurso, está tudo aqui, pronto para copiar ou mudar.',

  'link.title': 'Seu link',
  'link.lede_tagged':
    'Use este link no seu post. A Green Streets só vê um número com ele: quantas pessoas visitaram a página do concurso a partir do seu post.',
  'link.lede': 'Use este link no seu post.',
  'link.copy': 'Copiar link',
  'copy': 'Copiar',
  'copied': 'Copiado',

  'pics.title': 'Imagens',
  'pics.lede': 'Quadrada para o feed, vertical para os stories.',
  'pics.save_square': 'Salvar para um post',
  'pics.save_story': 'Salvar para um story',
  'card.contest': 'Card do concurso',
  'card.contest_alt':
    'Uma mão segura um celular mostrando as barras coloridas da TV na plataforma da Linha Verde em Medford/Tufts, com as palavras "Faça um anúncio que leve a caminhar, pedalar ou usar transporte público. Envie um vídeo ou uma imagem. Seis anúncios ganham vales-presente, US$ 500 para o melhor vídeo, e os seis vão ao ar no Instagram e no Facebook com o nome de quem fez. Até 17 de janeiro."',
  'card.judge': 'Seu card de jurado',
  'card.judge_alt':
    'Um card com o texto "Estou no júri de um concurso de anúncios, {name}, {org}", com o logo de {org}, e "Faça um anúncio em vídeo ou em imagem sobre caminhar, pedalar ou transporte público. O melhor vídeo ganha US$ 500 em vale-presente. Até 17 de janeiro."',

  'words.title': 'Textos para postar',
  'words.lede': 'Copie um e mude o que quiser. Seu link já está nele.',
  'post.short_label': 'Post curto (Bluesky, X, Threads)',
  'post.short':
    'Faça um vídeo de 30‑60 seg ou um anúncio em imagem sobre caminhada, bike ou transporte público em MA. US$ 500 em vale-presente ao melhor vídeo e US$ 125 ao melhor anúncio em imagem, e os vencedores vão ao ar no Instagram e no Facebook na semana do Super Bowl. Até 17/1: {link}',
  'post.news_label': 'Parágrafo para newsletter',
  'post.news':
    'A Green Streets Initiative, uma organização sem fins lucrativos de Somerville que ajuda as pessoas a caminhar, pedalar e usar o transporte público, está promovendo o Commercial Break, um concurso de anúncios que convençam as pessoas em Massachusetts a caminhar, pedalar ou pegar ônibus ou trem. Dá para fazer um vídeo de 30 a 60 segundos ou um anúncio em imagem: uma única imagem, como um post no seu feed. É grátis para qualquer pessoa com 13 anos ou mais que more ou estude numa faculdade em Massachusetts, e quem tem de 13 a 17 anos precisa da autorização do responsável. A inscrição é feita na página do concurso, sem precisar criar conta. Seis anúncios ganham prêmios: US$ 500 para o melhor anúncio em vídeo, US$ 125 para cada um dos melhores vídeos de caminhada, de bike e de transporte público, US$ 125 para a Escolha do Público e US$ 125 para o melhor anúncio em imagem. A Green Streets paga para veicular os seis no Facebook e no Instagram em todo Massachusetts na semana do Super Bowl, com o nome de quem fez, e os direitos autorais continuam sendo de quem fez o anúncio.',
  'post.news_end_judge': '{name}, de {org}, está no júri, e as inscrições fecham em 17 de janeiro: {link}',
  'post.news_end': 'As inscrições fecham em 17 de janeiro: {link}',
  'post.own_label': 'Para a sua própria conta',
  'post.own':
    'Vou avaliar os anúncios de um concurso e adoraria ver o que você faz. O Commercial Break quer vídeos de 30 a 60 segundos, ou anúncios em imagem, que façam as pessoas caminhar, pedalar ou pegar ônibus ou trem. Dá para fazer com o celular, e é grátis para qualquer pessoa com 13 anos ou mais que more ou estude numa faculdade em Massachusetts. Seis anúncios ganham prêmios, US$ 500 para o melhor vídeo e US$ 125 para o melhor anúncio em imagem, e a Green Streets Initiative paga para veicular os seis no Facebook e no Instagram na semana do Super Bowl com o seu nome. Seu anúncio continua sendo seu. Inscreva-se até 17 de janeiro: {link}',
  'post.org_label': 'Para a conta da sua organização',
  'post.org':
    'Conhece alguém que faz vídeos ou design gráfico? {name}, da nossa equipe, está no júri do Commercial Break, um concurso de anúncios da Green Streets Initiative, uma organização sem fins lucrativos de Massachusetts. Faça um vídeo de 30 a 60 segundos ou uma imagem que leve as pessoas a caminhar, pedalar ou pegar ônibus ou trem. Dá para fazer com o celular. O melhor vídeo ganha um vale-presente de US$ 500, outros cinco anúncios ganham US$ 125 cada, e os seis vão ao ar no Facebook e no Instagram na semana do Super Bowl com o seu nome. Os direitos do anúncio continuam sendo seus. É grátis para qualquer pessoa com 13 anos ou mais em Massachusetts. Inscreva-se até 17 de janeiro: {link}',

  'facts.title': 'Vai escrever o seu?',
  'facts.lede': 'Estes são os dados que precisam estar certos.',
  'facts.make_k': 'O que fazer',
  'facts.make_v':
    'Um anúncio em vídeo de 30 a 60 segundos, ou um anúncio em imagem (uma única imagem), que faça as pessoas caminhar, pedalar ou pegar ônibus ou trem em Massachusetts. Dá para fazer com o celular.',
  'facts.wins_k': 'O que ganha',
  'facts.wins_v':
    'Engraçado, emocionante, ou que simplesmente dê vontade de sair. Mostre algo verdadeiro sobre o trajeto, o lugar ou as pessoas, e trate todo mundo bem, inclusive os motoristas.',
  'facts.who_k': 'Quem pode participar',
  'facts.who_v':
    'Qualquer pessoa com 13 anos ou mais que more em Massachusetts ou estude numa faculdade daqui. De 13 a 17 anos, é preciso a autorização do responsável por e-mail. Grátis, até 3 anúncios por pessoa.',
  'facts.how_k': 'Como participar',
  'facts.how_v':
    'Envie o vídeo ou a imagem, ou cole um link do YouTube, Vimeo ou TikTok, na página do concurso. Não precisa de conta.',
  'facts.prizes_k': 'Prêmios',
  'facts.prizes_v':
    'US$ 500 para o melhor anúncio em vídeo. US$ 125 para cada um dos melhores anúncios de caminhada, de bike e de transporte público. US$ 125 para a Escolha do Público, por votação pública. US$ 125 para o melhor anúncio em imagem, escolhido pelos jurados.',
  'facts.run_k': 'A veiculação',
  'facts.run_v':
    'A Green Streets paga para veicular os seis anúncios vencedores no Facebook e no Instagram em todo Massachusetts na semana do Super Bowl, com o nome de quem fez. Os direitos do anúncio continuam sendo de quem fez.',
  'facts.dates_k': 'Datas',
  'facts.dates_v': 'As inscrições fecham em 17 de janeiro. Os jurados escolhem até 10 finalistas, entre vídeos e anúncios em imagem, para uma votação pública de 27 de janeiro a 7 de fevereiro. Os vencedores são anunciados em 9 de fevereiro.',

  'end.rules': 'Leia as regras completas',
  'end.questions': 'Dúvidas? Escreva para {email}.',
}

export const kitZhHans: Dict = {
  'hero.title_judge': '{first}，感谢你担任评委',
  'hero.title': '帮忙宣传一下',
  'hero.lede': '如果你想发帖介绍这个比赛，需要的都在这里，可以直接复制，也可以自己改。',

  'link.title': '你的链接',
  'link.lede_tagged': '发帖时请用这个链接。Green Streets 从中只能看到一个数字：有多少人通过你的帖子访问了比赛页面。',
  'link.lede': '发帖时请用这个链接。',
  'link.copy': '复制链接',
  'copy': '复制',
  'copied': '已复制',

  'pics.title': '图片',
  'pics.lede': '方形图用于信息流，竖图用于快拍。',
  'pics.save_square': '保存为帖子图',
  'pics.save_story': '保存为快拍图',
  'card.contest': '比赛卡片',
  'card.contest_alt':
    '在 Medford/Tufts 站的绿线站台上，一只手举着手机，屏幕上是电视彩条，图上写着“做一则广告，让人们去步行、骑车或乘坐公共交通。提交一段视频或一张图片。六则广告赢得礼品卡，最佳视频得 500 美元，六则获奖广告都会署上作者的名字，在 Instagram 和 Facebook 上投放。1月17日前报名。”',
  'card.judge': '你的评委卡片',
  'card.judge_alt': '一张写着“我是一个广告比赛的评委，{name}，{org}”的卡片，带有 {org} 的标志，还写着“做一则视频或图片广告，宣传步行、骑车或公共交通。最佳视频赢得 500 美元礼品卡。1月17日前报名。”',

  'words.title': '可以直接发的文字',
  'words.lede': '复制一段，想改哪里都可以。你的链接已经放在里面了。',
  'post.short_label': '短帖（Bluesky、X、Threads）',
  'post.short':
    '拍一支 30‑60 秒的视频，或做一则图片广告，让马萨诸塞州的人去步行、骑车或乘坐公共交通。最佳视频赢得 500 美元礼品卡，最佳图片广告赢得 125 美元，获奖作品会在超级碗那一周作为广告在 Instagram 和 Facebook 上投放。1月17日截止：{link}',
  'post.news_label': '简报段落',
  'post.news':
    'Green Streets Initiative 是萨默维尔的一家非营利组织，帮助大家步行、骑车和乘坐公共交通。它正在举办 Commercial Break 广告大赛，征集能让马萨诸塞州的人去步行、骑车，或者乘公交或火车的广告。可以拍一支 30 到 60 秒的视频，也可以做一则图片广告：一张图片，就像信息流里的一条帖子。凡是年满 13 岁、住在马萨诸塞州或在这里上大学的人都可以免费参加，13 到 17 岁的需要家长同意。在比赛页面就能报名，不需要注册账号。六则广告会获奖：最佳视频广告 500 美元，最佳步行、骑车和公共交通视频各 125 美元，人气奖 125 美元，最佳图片广告 125 美元。Green Streets 会出钱，在超级碗那一周把六则获奖广告投放到马萨诸塞州各地的 Facebook 和 Instagram 上，并署上作者的名字，版权仍归作者所有。',
  'post.news_end_judge': '{org} 的 {name} 是评委之一，报名 1月17日截止：{link}',
  'post.news_end': '报名 1月17日截止：{link}',
  'post.own_label': '用你自己的账号发',
  'post.own':
    '我在给一个广告比赛当评委，很想看看你会做出什么。Commercial Break 征集 30 到 60 秒的视频或图片广告，让人想去步行、骑车，或者乘公交或火车。用手机就行，凡是年满 13 岁、住在马萨诸塞州或在这里上大学的人都可以免费参加。六则广告会获奖，最佳视频得 500 美元，最佳图片广告得 125 美元，Green Streets Initiative 还会出钱，在超级碗那一周把六则获奖广告投放到 Facebook 和 Instagram 上，并署上你的名字。广告仍然归你。1月17日前报名：{link}',
  'post.org_label': '用你们机构的账号发',
  'post.org':
    '身边有人会做视频或设计吗？我们的 {name} 担任 Commercial Break 的评委。这是马萨诸塞州非营利组织 Green Streets Initiative 举办的广告大赛。拍一支 30 到 60 秒的视频，或做一张图片，让人想去步行、骑车，或者乘公交或火车。用手机就行。最佳视频赢得 500 美元礼品卡，另外五则广告各得 125 美元，六则广告都会在超级碗那一周投放到 Facebook 和 Instagram 上，并署上你的名字。广告的权利仍归你所有。马萨诸塞州年满 13 岁的人都可以免费参加。1月17日前报名：{link}',

  'facts.title': '想自己写？',
  'facts.lede': '这些信息一定要写对。',
  'facts.make_k': '做什么',
  'facts.make_v': '一支 30 到 60 秒的视频广告，或一则图片广告（一张图片），让马萨诸塞州的人去步行、骑车，或者乘公交或火车。用手机就行。',
  'facts.wins_k': '什么样的能获奖',
  'facts.wins_v': '好笑的、感人的，或者就是让人想出门的。展示关于这段路、这个地方或这些人的真实一面，并且对每个人都友善，包括司机。',
  'facts.who_k': '谁可以参加',
  'facts.who_v': '年满 13 岁、住在马萨诸塞州或在这里上大学的任何人。13 到 17 岁的需要家长通过邮件同意。免费，每人最多 3 个作品。',
  'facts.how_k': '怎么参赛',
  'facts.how_v': '在比赛页面上传视频或图片，或粘贴 YouTube、Vimeo 或 TikTok 链接。不需要账号。',
  'facts.prizes_k': '奖品',
  'facts.prizes_v': '最佳视频广告 500 美元。最佳步行、骑车和公共交通广告各 125 美元。人气奖 125 美元，由公众投票选出。最佳图片广告 125 美元，由评委选出。',
  'facts.run_k': '广告投放',
  'facts.run_v': 'Green Streets 会出钱，在超级碗那一周把六则获奖广告投放到马萨诸塞州各地的 Facebook 和 Instagram 上，并署上作者的名字。广告的权利仍归作者所有。',
  'facts.dates_k': '日期',
  'facts.dates_v': '1月17日报名截止。评委从视频和图片广告中选出最多 10 个入围作品，1月27日至2月7日进行公众投票。2月9日公布获奖者。',

  'end.rules': '阅读完整规则',
  'end.questions': '有问题？发邮件至 {email}。',
}
