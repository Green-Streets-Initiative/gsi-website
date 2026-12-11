/**
 * Spanish, Brazilian Portuguese and Simplified Chinese for the Commercial
 * Break page (see commercial-break.ts for the English and how it's changed).
 */
import type { BreakKey } from './commercial-break'

type Dict = Record<BreakKey, string>

export const breakEs: Dict = {
  'meta.description':
    'Haz un anuncio en video de 30 a 60 segundos o un anuncio en imagen que convenza a la gente de Massachusetts de caminar, ir en bici o tomar el autobús o el tren. $1,125 en premios en tarjetas de regalo. Participa hasta el 17 de enero.',

  // First screen
  'hero.lede': 'Haz un anuncio en video o en imagen que anime a la gente de Massachusetts a caminar, ir en bici o tomar el autobús o el tren. El mejor video gana $500. Los mejores videos de caminar, de bici y de transporte público ganan $125 cada uno, igual que el mejor anuncio en imagen y el Premio del Público, que se elige por votación pública. Los seis anuncios ganadores salen en Facebook e Instagram durante la semana del Super Bowl.',
  'hero.lede_short': 'Haz un anuncio en video o en imagen que anime a la gente de Massachusetts a caminar, ir en bici o tomar el autobús o el tren. Los seis anuncios ganadores salen en Facebook e Instagram durante la semana del Super Bowl.',
  'card.total': 'en tarjetas de regalo',
  'card.top': '{amount} para el mejor video',
  'hero.lede_judging': 'Ya no se aceptan anuncios y el jurado está calificando cada uno. Después, el público vota entre los finalistas por el Premio del Público. Los seis anuncios ganadores salen en Facebook e Instagram durante la semana del Super Bowl.',
  'hero.lede_vote': 'El jurado eligió a los finalistas. Ahora tú eliges el Premio del Público: mira los finalistas abajo y vota por el anuncio que más te guste. Los seis anuncios ganadores salen en Facebook e Instagram durante la semana del Super Bowl.',
  'hero.lede_results': 'Ya tenemos ganadores. Aquí están los seis anuncios que salen en Facebook e Instagram durante la semana del Super Bowl, y las personas que los hicieron.',
  'hero.photo_alt':
    'Una mano sostiene un teléfono que muestra las barras de color de la televisión en el andén de la Línea Verde en Medford/Tufts. Un tranvía verde espera junto al andén, sobre vías con nieve.',
  // The picture shown when the page link is pasted in a post or message.
  'og.alt':
    'Una mano sostiene un teléfono que muestra las barras de color de la televisión en el andén de la Línea Verde en Medford/Tufts, con las palabras "Haz un anuncio que anime a caminar, ir en bici o usar el transporte público. Envía un video o una imagen. Seis anuncios ganan tarjetas de regalo, $500 al mejor video, y los seis salen en Instagram y Facebook con el nombre de su autor. Hasta el 17 de enero."',
  'hero.photo_place': 'Estación Medford/Tufts, Medford',
  'hero.rec': 'REC',
  'facts.top': 'premio mayor en tarjeta de regalo',
  'facts.prizes_n': '{n} premios',
  'facts.total': '{total} en total',
  'facts.length': 'de {min} a {max} seg',
  'facts.shape': 'vertical, cuadrado u horizontal',
  'facts.last': 'último día para participar',
  // The prize log: six rows, one per winning ad (direction A, Keith 2026-12-09)
  'log.title': 'Los seis anuncios ganadores salen la semana del Super Bowl',
  'log.where': 'En Facebook e Instagram en todo Massachusetts, {range}',
  'log.col_prize': 'Premio',
  'log.col_who': 'Lo elige',
  'log.col_length': 'Duración',
  'log.col_card': 'Tarjeta de regalo',
  'log.who_grand': 'Elige el jurado',
  'log.who_judges': 'Elige el jurado',
  'log.who_vote': 'Voto del público, {range}',
  'log.len_video': 'de {min} a {max} seg',
  'log.len_still': 'Una imagen',
  'log.len_any': 'Video o imagen',
  'log.vote_tile': 'Voto del público',
  'log.foot': 'Cada anuncio puede ganar un premio. Sale con el nombre de pila y la inicial del apellido de quien lo hizo o, si tienes 18 años o más, con otro nombre que elijas al participar. Anunciamos a los ganadores el {date}.',
  'log.total': '{total} en total',
  // Keith's words, 2026-12-09.
  'hero.enter_by': 'Participa hasta el {date}',
  'hero.open_to': 'Abierto a personas de 13 años o más:',
  'hero.rules_link': 'consulta las reglas oficiales',
  'hero.keep': 'Puede participar cualquier persona de 13 años o más que viva o estudie en la universidad en Massachusetts. Participar no cuesta nada. Los premios son tarjetas de regalo de tiendas locales, Amazon o Visa. Los derechos de autor siguen siendo tuyos y puedes publicar tu anuncio donde quieras.',
  'hero.brief_1': 'Haz que trate de caminar, la bici, o el autobús o el tren.',
  'hero.brief_2': 'Que den ganas de probarlo. Puede ser divertido o serio.',
  'hero.brief_3': 'Hazlo en tu teléfono o computadora y súbelo aquí. No necesitas cuenta.',
  'hero.runby': 'Green Streets Initiative organiza este concurso y paga para mostrar los anuncios ganadores. Somos una organización sin fines de lucro de Somerville que ayuda a la gente a caminar, andar en bici y tomar el autobús o el tren.',
  'flyer.who': 'Somos una organización sin fines de lucro de Somerville que ayuda a la gente a caminar, andar en bici y tomar el autobús o el tren. Organizamos este concurso y pagamos para mostrar los anuncios ganadores.',

  // Links down the page
  'nav.aria': 'En esta página',
  'nav.for': 'Qué promover',
  'nav.prizes': 'Premios',
  'nav.dates': 'Fechas',
  'nav.judges': 'Jurado',
  'nav.allowed': 'Qué se permite',
  'nav.faq': 'Preguntas',

  // What your ad is for
  'for.title': 'Qué debe promover tu anuncio',
  'for.p1':
    'Tu anuncio promueve una de tres cosas: caminar, andar en bici o viajar en autobús o tren en Massachusetts. Si es un anuncio en video, eliges una en el formulario de inscripción. Si muestra más de una, elige aquella de la que trata sobre todo. Puede ser gracioso o serio, y puede terminar como tú quieras.',
  'for.p2': 'Haz el anuncio sobre caminar, andar en bici o viajar en transporte público, y deja fuera el nombre y el logo de Green Streets. Nuestro nombre va en la publicación alrededor de tu anuncio. A un video ganador también le agregamos una línea al final: “Brought to you by Green Streets Initiative.”. Esa línea no cuenta para tus 60 segundos.',
  'for.still': 'También puedes participar con un anuncio en imagen: una sola imagen, como un anuncio que verías en tu feed de Facebook o Instagram. Un carrusel de varias imágenes no cuenta. Valen fotos, dibujos, diseño y collage. Los anuncios en imagen tienen su propio premio, Mejor anuncio en imagen ({still}), que elige el jurado, y también pueden ser finalistas en la votación pública del Premio del Público.',
  'for.credit_still': 'En un anuncio en imagen, nosotros escribimos el texto de la publicación encima de tu imagen: tu nombre y esa frase. A la imagen no se le agrega nada.',
  'card.walking': 'Caminar',
  'card.biking': 'Bici',
  'card.transit': 'Autobús o tren',
  'card.prize': '{label}: {amount}',
  'card.walking_place': 'Derby Square, Salem',
  'card.biking_place': 'Norwottuck Rail Trail, Northampton',
  'card.transit_place': 'Un autobús de la PVTA en Main Street, Springfield',
  'card.walking_alt': 'Gente caminando por una plaza de ladrillo frente al Old Town Hall de Salem.',
  'card.biking_alt': 'Dos personas cruzan en bici el puente del Norwottuck Rail Trail en Northampton.',
  'card.transit_alt': 'Un autobús rojo, blanco y azul de la PVTA en Main Street, en Springfield.',

  // Prizes
  'prizes.title': 'Premios',
  // The prize names as the challenge row has them, so they can be shown in each language.
  'prize.grand': 'Mejor anuncio en video',
  'prize.walking': 'Mejor video de caminar',
  'prize.biking': 'Mejor video de bici',
  'prize.transit': 'Mejor video de transporte público',
  'prize.peoples_choice': 'Premio del Público',
  'prize.still': 'Mejor anuncio en imagen',
  'group.video': 'Anuncios en video',
  'group.still': 'Anuncios en imagen',
  'group.all': 'Todos los anuncios',
  'prizes.note': 'Cada premio es una tarjeta de regalo digital que te llega por correo. Tú eliges la tarjeta: Amazon o Visa, que sirven en cualquier lugar, o una de más de 120 tiendas locales de todo Massachusetts. Puedes participar con más de un anuncio, y cada uno puede ganar.',
  'prizes.shops_title': 'Algunas de las tiendas que puedes elegir',
  'prizes.shop_where': '{kind} en {town}',
  'prizes.kind_bike': 'Tienda de bicicletas',
  'prizes.kind_bakery': 'Panadería y café',
  'prizes.kind_cafe': 'Café',
  'prizes.kind_restaurant': 'Restaurante',
  'prizes.kind_books': 'Librería',

  // Where the winning ads run
  'run.title': 'Dónde se publican los anuncios ganadores',
  'run.p': 'Compramos espacio publicitario para publicar los seis anuncios ganadores en Facebook e Instagram en todo Massachusetts del {range}, la semana del Super Bowl. Salen desde nuestra cuenta, cada uno con el nombre con el que lo inscribió quien lo hizo. También podemos usar los anuncios ganadores en nuestros propios anuncios hasta tres años después del 9 de febrero, donde publiquemos, con ese mismo nombre. Otras organizaciones sin fines de lucro de Massachusetts que promueven caminar, andar en bici o el transporte público pueden hacer lo mismo, durante los mismos tres años.',
  'run.caption': 'Así se ve un anuncio ganador en un feed, publicado desde nuestra cuenta',
  'feed.sponsored': 'Publicidad',
  'feed.adby': 'Anuncio de',
  'feed.yourname': 'tu nombre',
  'feed.endcard': 'Brought to you by Green Streets Initiative',
  'feed.photo_place': 'Estación Union de Worcester, Worcester',
  'feed.alt': 'Un tren morado del tren de cercanías de la MBTA en el andén de Worcester Union Station.',

  // Dates
  'range': '{start} al {end}',
  'dates.title': 'Fechas',
  'dates.enter': 'Envía tu anuncio',
  'dates.enter_d': 'Hasta el {date}, a las 11:59 p. m.',
  'dates.judges': 'El jurado elige a los finalistas',
  'dates.judges_d': 'El jurado califica cada anuncio y da a conocer hasta {n} finalistas el {date}.',
  'dates.vote': 'El público vota',
  'dates.vote_d':
    'Del {range}. Cualquiera puede votar una vez por el Premio del Público confirmando un correo electrónico.',
  'dates.winners': 'Se anuncian los ganadores',
  'dates.winners_d':
    'El {date}. Les enviamos un correo a todos los que participaron, y los anuncios ganadores se publican del {range}.',

  // Judges
  'judges.title': 'El jurado',
  'judge.itri': 'Gerente de Desarrollo y Comunicaciones',
  'judge.torroella': 'Asistente de Medios',
  'judge.friend': 'Dirección Ejecutiva Interina',
  'judge.katzchristy': 'Fundadora emérita',
  'judge.doyle': 'Directora de Marca y Marketing de Canales',
  'judge.schmitt': 'Miembro de la junta directiva',
  'judge.cogell': 'Directora ejecutiva interina',
  'judges.score': 'Cada juez califica cada anuncio del 1 al 5 en las mismas cuatro cosas:',
  'score.1': 'Transmite su mensaje',
  'score.2': 'Una idea original',
  'score.3': 'Da ganas de caminar, andar en bici o tomar el transporte público',
  'score.4': 'Bien hecho, lo hayas hecho con lo que sea',
  'judges.note':
    'Los jueces no califican cuánto costó hacer un anuncio. Un juez no califica ningún anuncio de su propia escuela, programa o empleador.',

  // What's allowed
  'allowed.title': 'Qué se permite',
  'allowed.1': 'Dura de {min} a {max} segundos.',
  'allowed.2': 'Vertical, cuadrado u horizontal.',
  'allowed.3': 'Sube un archivo MP4, MOV o WebM de hasta 100 MB, o pega un enlace de YouTube, Vimeo o TikTok.',
  'allowed.4': 'Música que hiciste tú, o música que tengas licencia para usar en un anuncio.',
  'allowed.5':
    'Todas las personas que se puedan reconocer en tu anuncio aceptaron salir en él, y cualquier menor de 18 años tiene además el permiso de su padre, madre o tutor. A las personas del fondo que no se distinguen no hace falta preguntarles.',
  'allowed.6':
    'Los chistes sobre el tráfico o el estacionamiento están bien. Los anuncios que menosprecien a los conductores o a cualquier grupo de personas no pueden ganar.',
  'allowed.7':
    'Los anuncios que muestren formas inseguras o ilegales de caminar, andar en bici o manejar no pueden ganar, como pasarse un semáforo en rojo en bici o manejar con el teléfono en la mano.',
  'allowed.8': 'Hasta {n} anuncios distintos por persona.',
  'allowed.still': 'Un anuncio en imagen es una sola imagen: JPEG, PNG, WebP o HEIC, de hasta 40 MB y de al menos 1,080 píxeles en su lado más largo. Sirve exportarla en tamaño completo desde tu teléfono, Procreate o Canva. Cuadrada o un poco más alta que ancha (como 1,080 × 1,350 píxeles) se ve mejor en los feeds de Facebook e Instagram, y se aceptan otras formas. Se vale poner texto en la imagen.',
  'allowed.9': 'Se puede participar en equipo. Una persona inscribe al equipo y recibe la tarjeta de regalo, y el equipo decide cómo repartirla. Si es un equipo de una escuela o de un programa juvenil, lo inscribe alguien del personal y la tarjeta de regalo es para el programa.',

  // Using AI
  'ai.title': '¿Usaste IA?',
  'ai.p':
    'Si usaste herramientas de IA para hacer tu anuncio, marca Sí en el formulario de inscripción y di para qué las usaste. ¿No sabes si algo cuenta? Di lo que usaste. El jurado ve tu respuesta, y también cualquiera que abra la página de tu anuncio.',

  // Questions
  'faq.title': 'Preguntas',
  'faq.who_q': '¿Quién organiza esto?',
  'faq.who_a':
    'Green Streets Initiative, una organización sin fines de lucro de Somerville. Hacemos Shift, una app gratuita para planear viajes a pie, en bici, en autobús y en tren.',
  'faq.own_q': '¿De quién es mi anuncio?',
  'faq.own_a':
    'Tuyo, y puedes usarlo como quieras. Al participar, permites que Green Streets lo muestre y lo comparta en nuestro sitio web y en nuestras redes sociales con tu nombre, y que lo acorte, le ponga leyendas o subtítulos, o lo traduzca. Si tu anuncio es uno de los diez finalistas, otras organizaciones sin fines de lucro de Massachusetts que promueven caminar, andar en bici o el transporte público, como WalkMass y MassBike, y los canales de televisión comunitaria también pueden mostrarlo y compartirlo, con tu nombre. Si gana, los grupos de caminar, bici y transporte público también pueden usarlo como anuncio hasta por tres años.',
  'faq.down_q': '¿Puedo retirar mi anuncio después?',
  'faq.down_a':
    'Sí, aunque haya ganado un premio. Escribe a info@gogreenstreets.org. En una semana desde tu correo, lo quitamos de nuestro sitio web, se detiene cualquier anuncio pagado que lo use y no lo usamos en nada nuevo.\n\nSi es finalista, las otras organizaciones que pueden compartirlo también detienen sus anuncios pagados con él y no lo usan en nada nuevo. Si ganó, conservas tu premio.',
  'faq.enter_q': '¿Quién puede participar?',
  'faq.enter_a': 'Cualquier persona de 13 años o más que viva en Massachusetts o estudie en la universidad aquí. Participar no cuesta nada. Eso incluye a estudiantes que viven en Massachusetts y estudian en otro estado. Si tienes de 13 a 17 años, primero un padre, una madre o un tutor da su permiso por correo. El personal puede inscribir a un equipo de una escuela o un programa juvenil, y la tarjeta de regalo sale a nombre del programa.',
  'faq.where_q': 'No estoy cerca de Boston. ¿Esto es para mí?',
  'faq.where_a':
    'Sí. El concurso es para todo Massachusetts. Autobús o tren quiere decir cualquiera que sea público: la WRTA en Worcester, la PVTA en el Pioneer Valley, el tren de cercanías, el T.',
  'faq.need_q': '¿Qué necesito para participar?',
  'faq.need_a':
    'Tu video o tu imagen y un correo electrónico. Te enviamos un código para confirmar tu correo y luego llenas un solo formulario corto: un título, una línea sobre lo que dice tu anuncio, si es un video, si trata de caminar, de andar en bici o del transporte público, tu nombre y tu ciudad o pueblo, y si usaste IA. No necesitas una cuenta.\n\nTu correo, tu ciudad o pueblo y tu apellido completo quedan en privado. Los usamos para comprobar que puedes participar y para enviar un premio.\n\nTu anuncio sale con tu nombre y la inicial de tu apellido, como Sam R. Si tienes 18 años o más, puedes cambiarlo en el campo «Crédito a nombre de» por el nombre que quieras, como tu nombre completo, el de tu equipo o tu usuario de Instagram.',
  'faq.gear_q': '¿Necesito una cámara o saber editar?',
  'faq.gear_a': 'No. Basta con un teléfono para hacerlo, y los jueces lo califican por estar «bien hecho, lo hayas hecho con lo que sea».',
  'faq.music_q': '¿Puedo usar un sonido de moda o música de CapCut?',
  'faq.music_a': 'Solo música con licencia para anuncios. Los sonidos de moda en Instagram y TikTok no la tienen. Un enlace de TikTok sirve si la música que lleva tiene licencia para anuncios. En CapCut, usa pistas marcadas para uso comercial. Las pistas gratis de Pixabay Music sirven, y también la música que hagas tú.',
  'faq.examples_q': '¿Dónde puedo sacar ideas?',
  // {sam}, {utc} and {rovelo} become links to their Instagram pages.
  'faq.examples_a':
    'Mira a gente que ya hace videos sobre caminar, andar en bici y el transporte público, como {sam}, {utc}, {rovelo}, {pd}, {njb} y {otu}. No forman parte del concurso.',
  'faq.win_q': '¿Cómo se eligen los ganadores?',
  'faq.win_a': 'El jurado califica cada anuncio y elige hasta {n} finalistas para la votación pública, entre videos y anuncios en imagen. El anuncio en imagen con mejor puntuación siempre es finalista, y otros anuncios en imagen también pueden serlo. El video con mejor puntuación gana {grand}, los mejores videos de caminar, bici y transporte público ganan {category} cada uno, y el anuncio en imagen con mejor puntuación del jurado gana {still}. El Premio del Público, también de {category}, es para el finalista con más votos del público, sea video o imagen.',
  'faq.vote_q': '¿Cómo funciona la votación?',
  'faq.vote_a':
    'Del {range}, cualquiera puede votar por un finalista en esta página. Confirmas un correo electrónico, sin necesidad de una cuenta, y puedes cambiar tu voto hasta que cierre la votación.',
  'faq.change_q': '¿Puedo cambiar mi anuncio después de participar?',
  'faq.change_a':
    'No puedes editar un anuncio una vez enviado. Para mandar una nueva versión, escribe a info@gogreenstreets.org y quitamos el anterior; luego envía el nuevo hasta el {date} a las 11:59 p. m. Un anuncio que retiraste no cuenta para tu límite de {n} anuncios.',
  'faq.seen_q': '¿La gente verá mi anuncio antes de la fecha límite?',
  'faq.seen_a': 'Sí. Una revisión automática rápida busca desnudos o contenido sexual, sangre o violencia, y contenido de odio. Luego tu anuncio aparece en esta página con los demás, normalmente en pocos minutos. Si tienes de 13 a 17 años, aparece cuando tu madre, padre o tutor dé su permiso.',
  'faq.hear_q': '¿Cómo me entero de los resultados?',
  'faq.hear_a':
    'Escribimos a todos los que participaron la noche del {date}, cuando anunciamos a los ganadores.',

  // Closing
  'closing.nfl': 'Los anuncios se publican durante la semana del Super Bowl, pero el concurso no tiene relación con la NFL ni con ninguna liga.',
  'closing.email': 'info@gogreenstreets.org',

  // Pass it on
  'share.title': '¿Conoces a alguien que hace videos, fotos o diseños?',
  'share.lede': 'Mándale esta página.',
  'share.email': 'Correo',
  'share.flyer': 'Imprimir un volante',
  'share.copy_link': 'Copiar enlace',
  'share.save_square': 'Guardar para una publicación',
  'share.save_story': 'Guardar para una historia',
  'share.copy_post': 'Copiar publicación',
  'share.copied': 'Copiado',

  // The bar that stays at the foot of a phone screen
  'bar.by': 'Hasta el {date}',

  // The entry form's AI question, and the line on an ad's page
  // The email step says what comes next, so nobody confirms an email without knowing what the form asks.
  'enter.intro':
    'Primero, tu correo electrónico. Te enviaremos un código para confirmarlo, y te escribiremos con los resultados cuando estén listos. Luego agregas tu video o tu imagen y llenas un solo formulario corto: un título, una línea sobre lo que dice tu anuncio, si usaste IA, y tu nombre y tu ciudad o pueblo.',
  'form.ai_q': '¿Usaste herramientas de IA para hacer este anuncio?',
  'form.ai_no': 'No',
  'form.ai_yes': 'Sí',
  'form.ai_what': '¿Para qué usaste la IA?',
  'form.ai_what_hint':
    'Con unas pocas palabras basta: la app y lo que hizo.',
  'form.ai_err': 'Dinos si usaste herramientas de IA.',
  'form.ai_what_err': 'Di para qué usaste la IA.',
  'form.confirm_err': 'Marca las tres primeras casillas para participar.',
  'entry.ai_made': 'IA usada para: {what}',
  'entry.still': 'Anuncio en imagen',
  'form.kind_q': '¿Con qué participas?',
  'form.kind_video': 'Un anuncio en video, de {min} a {max} segundos',
  'form.kind_still': 'Un anuncio en imagen, una sola imagen',
  'form.still_label': 'Tu imagen',
  'form.still_choose': 'Elige tu imagen',
  // After a reload: the browser drops a chosen file, the rest of the form is kept.
  'form.checking_still': 'Revisando tu imagen…',
  'form.file_again':
    'Tus respuestas están guardadas, pero el archivo que elegiste ({name}) no, porque la página se recargó. Vuelve a elegirlo, por favor.',
  'form.still_hint': 'Sirve exportarla en tamaño completo desde tu teléfono, Procreate o Canva: JPEG, PNG, WebP o HEIC, de hasta 40 MB y de al menos 1,080 píxeles en el lado más largo. Cuadrada o un poco más alta que ancha (como 1,080 × 1,350) se ve mejor en el feed. Se vale poner texto en la imagen.',
  'form.still_small':
    'Esta imagen tiene {px} píxeles en su lado más largo. Los anuncios en imagen necesitan al menos {min}. Elige un archivo más grande.',
  'done.send_still': 'Compártelo ya. Si queda entre los finalistas, quienes lo hayan visto serán los que voten. El jurado también elige el mejor anuncio en imagen, y te escribiremos cuando estén los resultados.',
  'mine.full': 'Ya enviaste tus {n} anuncios, el máximo por persona.',
}

export const breakPtBR: Dict = {
  'meta.description':
    'Faça um anúncio em vídeo de 30 a 60 segundos ou um anúncio em imagem que convença as pessoas em Massachusetts a caminhar, pedalar ou pegar ônibus ou trem. US$ 1.125 em prêmios em vale-presente. Participe até 17 de janeiro.',

  // First screen
  'hero.lede': 'Faça um anúncio em vídeo ou em imagem que leve as pessoas em Massachusetts a caminhar, pedalar ou pegar ônibus ou trem. O melhor vídeo ganha $500. Os melhores vídeos de caminhada, de bike e de transporte público ganham $125 cada, assim como o melhor anúncio em imagem e o Escolha do Público, decidido por votação pública. Os seis anúncios vencedores passam no Facebook e no Instagram na semana do Super Bowl.',
  'hero.lede_short': 'Faça um anúncio em vídeo ou em imagem que leve as pessoas em Massachusetts a caminhar, pedalar ou pegar ônibus ou trem. Os seis anúncios vencedores passam no Facebook e no Instagram na semana do Super Bowl.',
  'card.total': 'em vales-presente',
  'card.top': '{amount} para o melhor vídeo',
  'hero.lede_judging': 'As inscrições estão encerradas e os jurados estão avaliando cada anúncio. Depois, o público vota entre os finalistas no Escolha do Público. Os seis anúncios vencedores passam no Facebook e no Instagram na semana do Super Bowl.',
  'hero.lede_vote': 'Os jurados escolheram os finalistas. Agora é você quem escolhe o Escolha do Público: veja os finalistas abaixo e vote no anúncio de que mais gostar. Os seis anúncios vencedores passam no Facebook e no Instagram na semana do Super Bowl.',
  'hero.lede_results': 'Saíram os vencedores. Aqui estão os seis anúncios que passam no Facebook e no Instagram na semana do Super Bowl, e as pessoas que os fizeram.',
  'hero.photo_alt':
    'Uma mão segura um celular mostrando as barras coloridas da TV na plataforma da Linha Verde em Medford/Tufts. Um bonde verde espera ao lado da plataforma, nos trilhos cobertos de neve.',
  // The picture shown when the page link is pasted in a post or message.
  'og.alt':
    'Uma mão segura um celular mostrando as barras coloridas da TV na plataforma da Linha Verde em Medford/Tufts, com as palavras "Faça um anúncio que leve a caminhar, pedalar ou usar transporte público. Envie um vídeo ou uma imagem. Seis anúncios ganham vales-presente, US$ 500 para o melhor vídeo, e os seis vão ao ar no Instagram e no Facebook com o nome de quem fez. Até 17 de janeiro."',
  'hero.photo_place': 'Estação Medford/Tufts, Medford',
  'hero.rec': 'REC',
  'facts.top': 'prêmio principal em vale-presente',
  'facts.prizes_n': '{n} prêmios',
  'facts.total': '{total} no total',
  'facts.length': 'de {min} a {max} seg',
  'facts.shape': 'vertical, quadrado ou horizontal',
  'facts.last': 'último dia para participar',
  // The prize log: six rows, one per winning ad (direction A, Keith 2026-12-09)
  'log.title': 'Os seis anúncios vencedores rodam na semana do Super Bowl',
  'log.where': 'No Facebook e no Instagram em todo Massachusetts, {range}',
  'log.col_prize': 'Prêmio',
  'log.col_who': 'Quem escolhe',
  'log.col_length': 'Duração',
  'log.col_card': 'Vale-presente',
  'log.who_grand': 'Escolha dos jurados',
  'log.who_judges': 'Escolha dos jurados',
  'log.who_vote': 'Voto do público, {range}',
  'log.len_video': 'de {min} a {max} seg',
  'log.len_still': 'Uma imagem',
  'log.len_any': 'Vídeo ou imagem',
  'log.vote_tile': 'Voto do público',
  'log.foot': 'Cada anúncio pode ganhar um prêmio. Ele sai com o primeiro nome e a inicial do sobrenome de quem fez ou, se você tem 18 anos ou mais, com outro nome que você escolher na inscrição. Anunciamos os vencedores em {date}.',
  'log.total': '{total} no total',
  // Keith's words, 2026-12-09.
  'hero.enter_by': 'Participe até {date}',
  'hero.open_to': 'Aberto a quem tem 13 anos ou mais:',
  'hero.rules_link': 'veja o regulamento oficial',
  'hero.keep': 'Pode participar qualquer pessoa de 13 anos ou mais que more ou faça faculdade em Massachusetts. Participar não custa nada. Os prêmios são vale-presentes de lojas locais, Amazon ou Visa. Os direitos autorais continuam sendo seus, e você pode publicar seu anúncio onde quiser.',
  'hero.brief_1': 'Faça sobre caminhada, bicicleta, ou ônibus ou trem.',
  'hero.brief_2': 'Dê vontade de experimentar. Pode ser engraçado ou sério.',
  'hero.brief_3': 'Faça no celular ou no computador e envie aqui. Não precisa de conta.',
  'hero.runby': 'A Green Streets Initiative organiza este concurso e paga para exibir os anúncios vencedores. Somos uma organização sem fins lucrativos de Somerville que ajuda as pessoas a caminhar, pedalar e pegar ônibus ou trem.',
  'flyer.who': 'Somos uma organização sem fins lucrativos de Somerville que ajuda as pessoas a caminhar, pedalar e pegar ônibus ou trem. Organizamos este concurso e pagamos para exibir os anúncios vencedores.',

  // Links down the page
  'nav.aria': 'Nesta página',
  'nav.for': 'O que promover',
  'nav.prizes': 'Prêmios',
  'nav.dates': 'Datas',
  'nav.judges': 'Jurados',
  'nav.allowed': 'O que é permitido',
  'nav.faq': 'Perguntas',

  // What your ad is for
  'for.title': 'O que seu anúncio deve promover',
  'for.p1':
    'Seu anúncio promove uma de três coisas: caminhar, pedalar ou andar de ônibus ou trem em Massachusetts. Num anúncio em vídeo, você escolhe uma no formulário de inscrição. Se ele mostrar mais de uma, escolha aquela de que ele mais fala. Pode ser engraçado ou sério, e pode terminar como você quiser.',
  'for.p2': 'Faça o anúncio sobre caminhar, pedalar ou andar de transporte público, e deixe de fora o nome e o logo da Green Streets. Nosso nome vai no post em volta do seu anúncio. Num vídeo vencedor, também colocamos uma linha no final: “Brought to you by Green Streets Initiative.”. Essa linha não conta nos seus 60 segundos.',
  'for.still': 'Você também pode inscrever um anúncio em imagem: uma única imagem, como um anúncio que você veria no seu feed do Facebook ou do Instagram. Um carrossel com várias imagens não vale. Valem fotos, desenhos, design e colagem. Os anúncios em imagem têm o seu próprio prêmio, Melhor anúncio em imagem ({still}), escolhido pelos jurados, e também podem ser finalistas na votação pública do Escolha do Público.',
  'for.credit_still': 'Num anúncio em imagem, nós escrevemos o texto do post acima da sua imagem: o seu nome e essa frase. Nada é acrescentado à imagem.',
  'card.walking': 'Caminhada',
  'card.biking': 'Bike',
  'card.transit': 'Ônibus ou trem',
  'card.prize': '{label}: {amount}',
  'card.walking_place': 'Derby Square, Salem',
  'card.biking_place': 'Norwottuck Rail Trail, Northampton',
  'card.transit_place': 'Um ônibus da PVTA na Main Street, Springfield',
  'card.walking_alt': 'Pessoas caminhando por uma praça de tijolos em frente ao Old Town Hall, em Salem.',
  'card.biking_alt': 'Duas pessoas atravessando de bike a ponte da Norwottuck Rail Trail, em Northampton.',
  'card.transit_alt': 'Um ônibus vermelho, branco e azul da PVTA na Main Street, em Springfield.',

  // Prizes
  'prizes.title': 'Prêmios',
  // The prize names as the challenge row has them, so they can be shown in each language.
  'prize.grand': 'Melhor anúncio em vídeo',
  'prize.walking': 'Melhor vídeo de caminhada',
  'prize.biking': 'Melhor vídeo de bike',
  'prize.transit': 'Melhor vídeo de transporte público',
  'prize.peoples_choice': 'Escolha do Público',
  'prize.still': 'Melhor anúncio em imagem',
  'group.video': 'Anúncios em vídeo',
  'group.still': 'Anúncios em imagem',
  'group.all': 'Todos os anúncios',
  'prizes.note': 'Cada prêmio é um vale-presente digital enviado para o seu e-mail. Você escolhe o vale: Amazon ou Visa, que valem em qualquer lugar, ou um de mais de 120 lojas locais de todo Massachusetts. Você pode inscrever mais de um anúncio, e cada um pode ganhar.',
  'prizes.shops_title': 'Algumas das lojas que você pode escolher',
  'prizes.shop_where': '{kind} em {town}',
  'prizes.kind_bike': 'Loja de bicicletas',
  'prizes.kind_bakery': 'Padaria e café',
  'prizes.kind_cafe': 'Café',
  'prizes.kind_restaurant': 'Restaurante',
  'prizes.kind_books': 'Livraria',

  // Where the winning ads run
  'run.title': 'Onde os anúncios vencedores são veiculados',
  'run.p': 'Compramos espaço publicitário para veicular os seis anúncios vencedores no Facebook e no Instagram em todo Massachusetts de {range}, a semana do Super Bowl. Eles rodam na nossa conta, cada um com o nome usado na inscrição por quem fez. Também podemos usar os anúncios vencedores nos nossos próprios anúncios por até três anos depois de 9 de fevereiro, onde publicarmos, com o mesmo nome. Outras organizações sem fins lucrativos de Massachusetts que promovem a caminhada, a bike ou o transporte público podem fazer o mesmo, pelos mesmos três anos.',
  'run.caption': 'Como um anúncio vencedor aparece num feed, publicado na nossa conta',
  'feed.sponsored': 'Patrocinado',
  'feed.adby': 'Anúncio de',
  'feed.yourname': 'seu nome',
  'feed.endcard': 'Brought to you by Green Streets Initiative',
  'feed.photo_place': 'Estação Union de Worcester, Worcester',
  'feed.alt': 'Um trem roxo do trem metropolitano da MBTA na plataforma da Worcester Union Station.',

  // Dates
  'range': '{start} a {end}',
  'dates.title': 'Datas',
  'dates.enter': 'Envie seu anúncio',
  'dates.enter_d': 'Até {date}, às 23h59.',
  'dates.judges': 'Os jurados escolhem os finalistas',
  'dates.judges_d': 'Os jurados avaliam cada anúncio e divulgam até {n} finalistas em {date}.',
  'dates.vote': 'O público vota',
  'dates.vote_d': 'De {range}. Qualquer pessoa pode votar uma vez na Escolha do Público confirmando um e-mail.',
  'dates.winners': 'Vencedores anunciados',
  'dates.winners_d':
    'Data: {date}. Mandamos um e-mail para todo mundo que participou, e os anúncios vencedores são veiculados de {range}.',

  // Judges
  'judges.title': 'Os jurados',
  'judge.itri': 'Gerente de Desenvolvimento e Comunicação',
  'judge.torroella': 'Assistente de Mídia',
  'judge.friend': 'Direção Executiva Interina',
  'judge.katzchristy': 'Fundadora emérita',
  'judge.doyle': 'Diretora de Marca e Marketing de Canais',
  'judge.schmitt': 'Membro do conselho',
  'judge.cogell': 'Diretora executiva interina',
  'judges.score':
    'Cada jurado dá a cada anúncio uma nota de 1 a 5 nos mesmos quatro pontos:',
  'score.1': 'Passa a mensagem',
  'score.2': 'Uma ideia original',
  'score.3': 'Dá vontade de caminhar, pedalar ou andar de transporte público',
  'score.4': 'Bem feito, não importa com o que você fez',
  'judges.note':
    'Os jurados não avaliam quanto custou fazer um anúncio. Um jurado não avalia nenhum anúncio da própria escola, programa ou empregador.',

  // What's allowed
  'allowed.title': 'O que é permitido',
  'allowed.1': 'De {min} a {max} segundos de duração.',
  'allowed.2': 'Vertical, quadrado ou horizontal.',
  'allowed.3': 'Envie um arquivo MP4, MOV ou WebM de até 100 MB, ou cole um link do YouTube, Vimeo ou TikTok.',
  'allowed.4': 'Música que você fez, ou música que você tem licença para usar em um anúncio.',
  'allowed.5':
    'Toda pessoa que dá para reconhecer no seu anúncio concordou em aparecer, e quem tem menos de 18 anos também tem a autorização do responsável. Pessoas ao fundo que não dá para identificar não precisam ser consultadas.',
  'allowed.6':
    'Piadas sobre trânsito ou estacionamento, tudo bem. Anúncios que rebaixem motoristas ou qualquer grupo de pessoas não podem ganhar.',
  'allowed.7': 'Anúncios que mostrem jeitos inseguros ou ilegais de caminhar, pedalar ou dirigir não podem ganhar, como furar o sinal vermelho de bike ou dirigir com o celular na mão.',
  'allowed.8': 'Até {n} anúncios diferentes por pessoa.',
  'allowed.still': 'Um anúncio em imagem é uma única imagem: JPEG, PNG, WebP ou HEIC, de até 40 MB e com pelo menos 1.080 pixels no lado mais longo. Exportar em tamanho cheio do celular, do Procreate ou do Canva serve. Quadrada ou um pouco mais alta do que larga (como 1.080 × 1.350 pixels) fica melhor nos feeds do Facebook e do Instagram, e outros formatos são aceitos. Pode ter texto na imagem.',
  'allowed.9': 'Equipes podem participar. Uma pessoa inscreve a equipe e recebe o vale-presente, e a equipe decide como dividir. Se for uma equipe de escola ou de programa para jovens, alguém da equipe do programa faz a inscrição e o vale-presente vai para o programa.',

  // Using AI
  'ai.title': 'Você usou IA?',
  'ai.p':
    'Se você usou ferramentas de IA para fazer seu anúncio, marque Sim no formulário de inscrição e diga para que as usou. Não sabe se algo conta? Diga o que você usou. Os jurados veem sua resposta, e também qualquer pessoa que abrir a página do seu anúncio.',

  // Questions
  'faq.title': 'Perguntas',
  'faq.who_q': 'Quem organiza isso?',
  'faq.who_a':
    'A Green Streets Initiative, uma organização sem fins lucrativos de Somerville. Fazemos o Shift, um app gratuito para planejar trajetos a pé, de bike, de ônibus e de trem.',
  'faq.own_q': 'De quem é o meu anúncio?',
  'faq.own_a':
    'Seu, e você pode usá-lo como quiser. Ao participar, você permite que a Green Streets mostre e compartilhe o anúncio no nosso site e nas nossas redes sociais com o seu nome, e que o encurte, coloque legendas ou o traduza. Se o seu anúncio for um dos dez finalistas, outras organizações sem fins lucrativos de Massachusetts que promovem a caminhada, a bike ou o transporte público, como WalkMass e MassBike, e as TVs comunitárias também podem exibi-lo e compartilhá-lo, com o seu nome. Se ele ganhar, os grupos de caminhada, bike e transporte público também podem veiculá-lo como anúncio por até três anos.',
  'faq.down_q': 'Posso tirar meu anúncio do ar depois?',
  'faq.down_a':
    'Sim, mesmo que ele tenha ganhado prêmio. Escreva para info@gogreenstreets.org. Em uma semana a partir do seu e-mail, tiramos o anúncio do nosso site, qualquer anúncio pago com ele para e ele não entra em nada novo.\n\nSe ele for finalista, as outras organizações que podem compartilhá-lo também param os anúncios pagos com ele e não o usam em nada novo. Se ele ganhou, você fica com o prêmio.',
  'faq.enter_q': 'Quem pode participar?',
  'faq.enter_a': 'Qualquer pessoa de 13 anos ou mais que more em Massachusetts ou faça faculdade aqui. Participar não custa nada. Isso inclui estudantes que moram em Massachusetts e estudam em outro estado. Se você tem de 13 a 17 anos, antes um responsável dá o OK por e-mail. A equipe de uma escola ou programa para jovens pode inscrever um time, e o vale-presente sai em nome do programa.',
  'faq.where_q': 'Não estou perto de Boston. Isso é para mim?',
  'faq.where_a':
    'Sim. O concurso é para todo Massachusetts. Ônibus ou trem quer dizer qualquer um que seja público: a WRTA em Worcester, a PVTA no Pioneer Valley, o trem suburbano, o T.',
  'faq.need_q': 'O que eu preciso para participar?',
  'faq.need_a':
    'Seu vídeo ou sua imagem e um e-mail. Mandamos um código para confirmar seu e-mail, e depois você preenche um único formulário curto: um título, uma linha sobre o que seu anúncio diz, se for um vídeo, se ele é sobre caminhada, bike ou transporte público, seu nome e sua cidade, e se você usou IA. Você não precisa de conta.\n\nSeu e-mail, sua cidade e seu sobrenome completo ficam privados. Usamos esses dados para conferir se você pode participar e para enviar um prêmio.\n\nO crédito do seu anúncio leva seu primeiro nome e a inicial do sobrenome, tipo Sam R. Se você tem 18 anos ou mais, pode trocar isso no campo “Crédito para” por qualquer nome, como seu nome completo, o nome da sua equipe ou seu @ do Instagram.',
  'faq.gear_q': 'Preciso de câmera ou saber editar?',
  'faq.gear_a': 'Não. Um celular basta para fazer, e os jurados avaliam se ficou “bem feito, não importa com o que você fez”.',
  'faq.music_q': 'Posso usar um som em alta ou música do CapCut?',
  'faq.music_a': 'Só música licenciada para anúncios. Os sons em alta no Instagram e no TikTok não são. Um link do TikTok serve se a música nele for licenciada para anúncios. No CapCut, use faixas marcadas para uso comercial. As faixas grátis do Pixabay Music servem, e a música que você mesmo fez também.',
  'faq.examples_q': 'Onde posso tirar ideias?',
  // {sam}, {utc} and {rovelo} become links to their Instagram pages.
  'faq.examples_a':
    'Veja quem já faz vídeos sobre caminhar, pedalar e transporte público, como {sam}, {utc}, {rovelo}, {pd}, {njb} e {otu}. Eles não fazem parte do concurso.',
  'faq.win_q': 'Como os vencedores são escolhidos?',
  'faq.win_a': 'Os jurados avaliam cada anúncio e escolhem até {n} finalistas para a votação pública, entre vídeos e anúncios em imagem. O anúncio em imagem com a melhor nota é sempre finalista, e outros anúncios em imagem também podem ser. O vídeo com a melhor nota ganha {grand}, os melhores vídeos de caminhada, bicicleta e transporte público ganham {category} cada, e o anúncio em imagem com a melhor nota dos jurados ganha {still}. A Escolha do Público, também de {category}, vai para o finalista com mais votos do público, seja vídeo ou imagem.',
  'faq.vote_q': 'Como funciona a votação?',
  'faq.vote_a':
    'De {range}, qualquer pessoa pode votar em um finalista nesta página. Você confirma um e-mail, sem precisar de conta, e pode mudar seu voto até a votação encerrar.',
  'faq.change_q': 'Posso mudar meu anúncio depois de me inscrever?',
  'faq.change_a':
    'Não dá para editar um anúncio depois de enviado. Para mandar uma nova versão, escreva para info@gogreenstreets.org e a gente tira o antigo do ar; depois inscreva o novo até {date}, às 23h59. Um anúncio que você tirou do ar não conta no seu limite de {n} anúncios.',
  'faq.seen_q': 'As pessoas vão ver meu anúncio antes do prazo?',
  'faq.seen_a': 'Sim. Uma verificação automática rápida procura nudez ou conteúdo sexual, sangue ou violência e conteúdo de ódio. Depois o seu anúncio aparece nesta página com os outros, geralmente em poucos minutos. Se você tem de 13 a 17 anos, ele aparece quando seu pai, mãe ou responsável autorizar.',
  'faq.hear_q': 'Como vou saber dos resultados?',
  'faq.hear_a':
    'Mandamos um e-mail a todo mundo que participou na noite de {date}, quando anunciamos os vencedores.',

  // Closing
  'closing.nfl': 'Os anúncios vão ao ar na semana do Super Bowl, mas o concurso não tem vínculo com a NFL nem com nenhuma liga.',
  'closing.email': 'info@gogreenstreets.org',

  // Pass it on
  'share.title': 'Conhece alguém que faz vídeos, fotos ou designs?',
  'share.lede': 'Mande esta página para essa pessoa.',
  'share.email': 'E-mail',
  'share.flyer': 'Imprimir um panfleto',
  'share.copy_link': 'Copiar link',
  'share.save_square': 'Salvar para um post',
  'share.save_story': 'Salvar para um story',
  'share.copy_post': 'Copiar post',
  'share.copied': 'Copiado',

  // The bar that stays at the foot of a phone screen
  'bar.by': 'Até {date}',

  // The entry form's AI question, and the line on an ad's page
  // The email step says what comes next, so nobody confirms an email without knowing what the form asks.
  'enter.intro':
    'Primeiro, seu e-mail. Vamos mandar um código para confirmar, e mandamos os resultados por e-mail quando saírem. Depois você adiciona seu vídeo ou sua imagem e preenche um único formulário curto: um título, uma linha sobre o que seu anúncio diz, se você usou IA, e seu nome e sua cidade.',
  'form.ai_q': 'Você usou ferramentas de IA para fazer este anúncio?',
  'form.ai_no': 'Não',
  'form.ai_yes': 'Sim',
  'form.ai_what': 'Para que você usou IA?',
  'form.ai_what_hint': 'Poucas palavras bastam: o app e o que ele fez.',
  'form.ai_err': 'Diga se você usou ferramentas de IA.',
  'form.ai_what_err': 'Diga para que você usou IA.',
  'form.confirm_err': 'Marque as três primeiras caixas para participar.',
  'entry.ai_made': 'IA usada para: {what}',
  'entry.still': 'Anúncio em imagem',
  'form.kind_q': 'O que você vai inscrever?',
  'form.kind_video': 'Um anúncio em vídeo, de {min} a {max} segundos',
  'form.kind_still': 'Um anúncio em imagem, uma única imagem',
  'form.still_label': 'Sua imagem',
  'form.still_choose': 'Escolha sua imagem',
  // After a reload: the browser drops a chosen file, the rest of the form is kept.
  'form.checking_still': 'Verificando sua imagem…',
  'form.file_again':
    'Suas respostas estão salvas, mas o arquivo que você escolheu ({name}) não, porque a página recarregou. Escolha o arquivo de novo, por favor.',
  'form.still_hint': 'Exportar em tamanho cheio do celular, do Procreate ou do Canva serve: JPEG, PNG, WebP ou HEIC, de até 40 MB e com pelo menos 1.080 pixels no lado mais longo. Quadrada ou um pouco mais alta do que larga (como 1.080 × 1.350) fica melhor no feed. Pode ter texto na imagem.',
  'form.still_small':
    'Esta imagem tem {px} pixels no lado maior. Anúncios em imagem precisam de pelo menos {min}. Escolha um arquivo maior.',
  'done.send_still': 'Compartilhe agora. Se ele ficar entre os finalistas, quem já viu é quem vai votar. Os jurados também escolhem o melhor anúncio em imagem, e vamos te mandar um e-mail quando saírem os resultados.',
  'mine.full': 'Você já inscreveu os seus {n} anúncios, o máximo por pessoa.',
}

export const breakZhHans: Dict = {
  'meta.description':
    '拍一支 30 到 60 秒的视频广告，或做一则图片广告，让马萨诸塞州的人去步行、骑车，或者乘公交或火车。礼品卡奖品共 1,125 美元。1月17日前提交。',

  // First screen
  'hero.lede': '做一个视频广告或图片广告，让马萨诸塞州的人去步行、骑车，或者坐公交、坐火车。最佳视频奖 $500。最佳步行、骑车和公共交通视频各得 $125，最佳图片广告和由公众投票选出的观众选择奖也各得 $125。六个获奖广告会在超级碗那一周登上 Facebook 和 Instagram。',
  'hero.lede_short': '做一个视频广告或图片广告，让马萨诸塞州的人去步行、骑车，或者坐公交、坐火车。六个获奖广告会在超级碗那一周登上 Facebook 和 Instagram。',
  'card.total': '礼品卡奖金',
  'card.top': '最佳视频 {amount}',
  'hero.lede_judging': '投稿已经截止，评委正在给每个广告打分。接下来，公众会在入围作品中投票选出观众选择奖。六个获奖广告会在超级碗那一周登上 Facebook 和 Instagram。',
  'hero.lede_vote': '评委已经选出入围作品。现在由你来选观众选择奖：看看下面的入围作品，给你最喜欢的广告投一票。六个获奖广告会在超级碗那一周登上 Facebook 和 Instagram。',
  'hero.lede_results': '获奖者出炉了。下面是在超级碗那一周登上 Facebook 和 Instagram 的六个广告，以及做出它们的人。',
  'hero.photo_alt': '在 Medford/Tufts 站的绿线站台上，一只手举着手机，屏幕上是电视彩条。一辆绿色电车停在站台旁积雪的轨道上。',
  // The picture shown when the page link is pasted in a post or message.
  'og.alt':
    '在 Medford/Tufts 站的绿线站台上，一只手举着手机，屏幕上是电视彩条，图上写着“做一则广告，让人们去步行、骑车或乘坐公共交通。提交一段视频或一张图片。六则广告赢得礼品卡，最佳视频得 500 美元，六则获奖广告都会署上作者的名字，在 Instagram 和 Facebook 上投放。1月17日前报名。”',
  'hero.photo_place': 'Medford/Tufts 站，Medford',
  'hero.rec': 'REC',
  'facts.top': '最高奖礼品卡',
  'facts.prizes_n': '{n} 个奖',
  'facts.total': '共 {total}',
  'facts.length': '{min} 到 {max} 秒',
  'facts.shape': '竖屏、方形或宽屏',
  'facts.last': '提交截止日',
  // The prize log: six rows, one per winning ad (direction A, Keith 2026-12-09)
  'log.title': '六个获奖广告在超级碗那一周投放',
  'log.where': '在 Facebook 和 Instagram 上投放，覆盖马萨诸塞州，{range}',
  'log.col_prize': '奖项',
  'log.col_who': '评选方式',
  'log.col_length': '时长',
  'log.col_card': '礼品卡',
  'log.who_grand': '评委评选',
  'log.who_judges': '评委评选',
  'log.who_vote': '公众投票，{range}',
  'log.len_video': '{min} 到 {max} 秒',
  'log.len_still': '一张图片',
  'log.len_any': '视频或图片',
  'log.vote_tile': '公众投票',
  'log.foot': '每个广告最多赢一个奖。广告署上作者的名字和姓氏首字母；如果你年满 18 岁，也可以用报名时选的别的名字。我们在{date}公布获奖者。',
  'log.total': '共 {total}',
  // Keith's words, 2026-12-09.
  'hero.enter_by': '截止日期：{date}',
  'hero.open_to': '13 岁及以上均可参加：',
  'hero.rules_link': '查看正式规则',
  'hero.keep': '凡是住在马萨诸塞州或在这里上大学、年满 13 岁的人都可以参加。参赛不收任何费用。奖品是本地商店、Amazon 或 Visa 的礼品卡。版权归你所有，你可以把广告发到任何地方。',
  'hero.brief_1': '主题是步行、骑车，或公交、火车。',
  'hero.brief_2': '让人想去试试。搞笑或严肃都行。',
  'hero.brief_3': '用手机或电脑做，然后在这里上传。不需要注册账号。',
  'hero.runby': '比赛由 Green Streets Initiative 主办，获奖广告的投放费用也由我们支付。我们是萨默维尔的一家非营利组织，帮助人们步行、骑车和乘坐公交或火车。',
  'flyer.who': '我们是萨默维尔的一家非营利组织，帮助人们步行、骑车和乘坐公交或火车。比赛由我们主办，获奖广告的投放费用也由我们支付。',

  // Links down the page
  'nav.aria': '本页内容',
  'nav.for': '宣传什么',
  'nav.prizes': '奖品',
  'nav.dates': '日期',
  'nav.judges': '评委',
  'nav.allowed': '哪些是允许的',
  'nav.faq': '常见问题',

  // What your ad is for
  'for.title': '你的广告该宣传什么',
  'for.p1':
    '你的广告宣传三件事中的一件：在马萨诸塞州步行、骑车，或者乘公交或火车。如果是视频广告，你在参赛表上选一件。如果广告里不止一件，就选它主要讲的那件。可以搞笑，也可以严肃，结尾怎么拍都行。',
  'for.p2': '广告的主题是步行、骑车或乘坐公共交通，不要放 Green Streets 的名字和标志。我们的名字会写在你广告周围的帖子文字里。获奖视频结尾还会加一行字：“Brought to you by Green Streets Initiative.”。这一行不算在你的 60 秒里。',
  'for.still': '你也可以提交图片广告：一张图片，就像你在 Facebook 或 Instagram 信息流里看到的广告。多张图片的轮播不算。照片、绘画、设计和拼贴都可以。图片广告有自己的奖项——最佳图片广告（{still}），由评委选出；图片广告也可以入围观众选择奖的公众投票。',
  'for.credit_still': '如果是图片广告，图片上方的帖子文字由我们来写：你的名字和那句话。图片本身不会加任何东西。',
  'card.walking': '步行',
  'card.biking': '骑车',
  'card.transit': '公交或火车',
  'card.prize': '{label}：{amount}',
  'card.walking_place': 'Derby Square, Salem',
  'card.biking_place': 'Norwottuck Rail Trail, Northampton',
  'card.transit_place': 'Springfield 的 Main Street 上的一辆 PVTA 公交车',
  'card.walking_alt': 'Salem 的 Old Town Hall 前，人们走过一个砖铺的广场。',
  'card.biking_alt': '两个人骑车经过 Northampton 的 Norwottuck Rail Trail 桥。',
  'card.transit_alt': 'Springfield 的 Main Street 上，一辆红、白、蓝三色的 PVTA 公交车。',

  // Prizes
  'prizes.title': '奖品',
  // The prize names as the challenge row has them, so they can be shown in each language.
  'prize.grand': '最佳视频广告',
  'prize.walking': '最佳步行视频',
  'prize.biking': '最佳骑车视频',
  'prize.transit': '最佳公共交通视频',
  'prize.peoples_choice': '人气奖',
  'prize.still': '最佳图片广告',
  'group.video': '视频广告',
  'group.still': '图片广告',
  'group.all': '全部广告',
  'prizes.note': '每个奖项都是一张发到你邮箱的电子礼品卡。卡由你来选：在哪里都能用的 Amazon 或 Visa 卡，或者马萨诸塞州各地 120 多家本地商店之一。你可以提交不止一个广告，每个都有机会获奖。',
  'prizes.shops_title': '你可以选的部分商店',
  'prizes.shop_where': '{town}的{kind}',
  'prizes.kind_bike': '自行车店',
  'prizes.kind_bakery': '面包店和咖啡馆',
  'prizes.kind_cafe': '咖啡馆',
  'prizes.kind_restaurant': '餐厅',
  'prizes.kind_books': '书店',

  // Where the winning ads run
  'run.title': '获奖广告在哪里投放',
  'run.p': '我们购买广告位，在{range}（超级碗那一周）把六个获奖广告投放到马萨诸塞州各地的 Facebook 和 Instagram。广告从我们的账号发布，每个都署上作者报名时用的名字。2月9日之后最多三年内，我们也可能在自己发布广告的任何地方使用获奖广告，并署上同样的名字。马萨诸塞州其他推广步行、骑车或公共交通的非营利组织也可以这样做，期限同样是三年。',
  'run.caption': '获奖广告在信息流里的样子，从我们的账号发布',
  'feed.sponsored': '赞助内容',
  'feed.adby': '广告作者：',
  'feed.yourname': '你的名字',
  'feed.endcard': 'Brought to you by Green Streets Initiative',
  'feed.photo_place': 'Worcester Union Station，Worcester',
  'feed.alt': 'Worcester Union Station 站台上，一列紫色的 MBTA 通勤列车。',

  // Dates
  'range': '{start}至{end}',
  'dates.title': '日期',
  'dates.enter': '提交你的广告',
  'dates.enter_d': '{date}晚上 11:59 前。',
  'dates.judges': '评委选出入围作品',
  'dates.judges_d': '评委为每支广告打分，并在{date}公布最多 {n} 个入围作品。',
  'dates.vote': '大众投票',
  'dates.vote_d': '{range}。任何人确认一个邮箱地址后，都可以为人气奖投一次票。',
  'dates.winners': '公布获奖作品',
  'dates.winners_d': '{date}。我们会给所有参赛者发邮件，获奖广告在{range}投放。',

  // Judges
  'judges.title': '评委',
  'judge.itri': '发展与传播经理',
  'judge.torroella': '媒体助理',
  'judge.friend': '临时执行总监',
  'judge.katzchristy': '荣誉创始人',
  'judge.doyle': '品牌与渠道营销总监',
  'judge.schmitt': '董事会成员',
  'judge.cogell': '临时执行董事',
  'judges.score': '每位评委都从同样的四个方面给每支广告打 1 到 5 分：',
  'score.1': '表达清楚',
  'score.2': '创意新颖',
  'score.3': '让人想步行、骑车或乘坐公共交通',
  'score.4': '做得好，不管是用什么做的',
  'judges.note': '评委不看一支广告花了多少钱制作。评委不为来自自己学校、项目或雇主的任何广告打分。',

  // What's allowed
  'allowed.title': '哪些是允许的',
  'allowed.1': '时长 {min} 到 {max} 秒。',
  'allowed.2': '竖屏、方形或宽屏。',
  'allowed.3': '上传最大 100 MB 的 MP4、MOV 或 WebM 文件，或粘贴 YouTube、Vimeo 或 TikTok 链接。',
  'allowed.4': '你自己做的音乐，或你有许可用在广告里的音乐。',
  'allowed.5':
    '你的广告里能被认出的每个人都同意出镜，未满 18 岁的还要有家长同意。背景里认不出是谁的人，不用去问。',
  'allowed.6': '拿堵车或停车开玩笑没问题。贬低司机或任何群体的广告不能获奖。',
  'allowed.7': '展示不安全或违法的步行、骑车或驾驶行为的广告不能获奖，比如骑车闯红灯，或开车时手里拿着手机。',
  'allowed.8': '每人最多 {n} 支不同的广告。',
  'allowed.still': '图片广告就是一张图片：JPEG、PNG、WebP 或 HEIC，最大 40 MB，长边至少 1,080 像素。从手机、Procreate 或 Canva 以原尺寸导出就可以。正方形或稍微竖一点（比如 1,080 × 1,350 像素）在 Facebook 和 Instagram 信息流里显示效果最好，其他比例也接受。图片上可以有文字。',
  'allowed.9': '可以组队参加。由一人代表团队报名并收取礼品卡，团队自己决定怎么分。如果是学校或青少年项目的团队，由项目工作人员报名，礼品卡归项目所有。',

  // Using AI
  'ai.title': '你用了 AI 吗？',
  'ai.p':
    '如果你做广告时用了 AI 工具，请在参赛表上勾选“用了”，并写明用来做什么。不确定某样东西算不算？把你用了什么写上就行。评委会看到你的回答，打开你广告页面的人也会看到。',

  // Questions
  'faq.title': '常见问题',
  'faq.who_q': '这是谁办的？',
  'faq.who_a':
    'Green Streets Initiative，萨默维尔的一家非营利组织。我们做了 Shift，一款免费应用，用来规划步行、骑车、乘公交和乘火车的行程。',
  'faq.own_q': '我的广告归谁所有？',
  'faq.own_a':
    '归你，你想怎么用都行。参赛即表示你允许 Green Streets 在我们的网站和社交媒体上展示和分享它，并署上你的名字，也可以把它剪短、加字幕或翻译。如果你的广告进入十强决选，马萨诸塞州其他推广步行、骑车或公共交通的非营利组织（如 WalkMass 和 MassBike）以及社区电视台也可以展示和分享它，同样署上你的名字。如果它获奖，推广步行、骑车和公共交通的组织还可以在最多三年内把它作为广告投放。',
  'faq.down_q': '以后可以撤下我的广告吗？',
  'faq.down_a':
    '可以，获奖了也行。发邮件至 info@gogreenstreets.org。收到邮件后一周内，我们会把它从网站上撤下，停止使用它的付费广告，也不会再把它用在任何新的内容里。\n\n如果它是决选作品，可以分享它的其他非营利组织也会停止使用它的付费广告，不再把它用在任何新的内容里。如果它获了奖，奖品仍归你。',
  'faq.enter_q': '谁可以参加？',
  'faq.enter_a': '凡是住在马萨诸塞州或在这里上大学、年满 13 岁的人都可以参加，包括家住马萨诸塞州、在外州上学的学生。参赛不收任何费用。如果你 13 到 17 岁，需要先由父母或监护人通过邮件同意。工作人员可以代表学校或青少年项目的团队报名，礼品卡会以项目名义开出。',
  'faq.where_q': '我不在波士顿附近。这个比赛也是为我办的吗？',
  'faq.where_a':
    '是的。比赛面向整个马萨诸塞州。只要是公共的公交或火车都算：Worcester 的 WRTA、Pioneer Valley 的 PVTA、通勤铁路、T。',
  'faq.need_q': '参赛需要什么？',
  'faq.need_a':
    '你的视频或图片，和一个邮箱地址。我们会发一个验证码确认你的邮箱，然后你只需填一张简短的表：标题、一句话说明你的广告讲什么、视频还要选它讲的是步行、骑车还是公共交通、你的姓名和城镇，以及有没有用 AI。你不需要账号。\n\n你的邮箱、城镇和完整姓氏不会公开。我们只用它们来确认你可以参赛，以及发放奖品。\n\n你的广告署名是你的名字加姓氏首字母，比如 Sam R.。如果你年满 18 岁，可以在“署名”一栏把它改成任何名字，比如你的全名、团队名或你的 Instagram 账号。',
  'faq.gear_q': '需要相机或剪辑技术吗？',
  'faq.gear_a': '不需要。用手机做就够了，评委打分看的是“做得好，不管是用什么做的”。',
  'faq.music_q': '我可以用热门音乐或 CapCut 里的音乐吗？',
  'faq.music_a': '只能用有广告使用授权的音乐。Instagram 和 TikTok 上的热门音效没有这种授权。TikTok 链接可以用，前提是里面的音乐有广告使用授权。在 CapCut 里，请用标注可商用的曲目。Pixabay Music 的免费曲目可以用，你自己做的音乐也可以。',
  'faq.examples_q': '去哪里找灵感？',
  // {sam}, {utc} and {rovelo} become links to their Instagram pages.
  'faq.examples_a':
    '看看已经在拍步行、骑车和公共交通视频的人，比如 {sam}、{utc}、{rovelo}、{pd}、{njb} 和 {otu}。他们和这次比赛无关。',
  'faq.win_q': '获奖者怎么选出？',
  'faq.win_a': '评委为每个广告打分，从视频和图片广告中选出最多 {n} 个入围作品进入公众投票。得分最高的图片广告一定入围，其他图片广告也有机会。得分最高的视频赢得 {grand}，步行、骑车和公共交通的最佳视频各赢得 {category}，评委打分最高的图片广告赢得 {still}。人气奖同为 {category}，归公众投票最多的入围作品，视频或图片都可以。',
  'faq.vote_q': '投票怎么进行？',
  'faq.vote_a':
    '{range}期间，任何人都可以在本页为一个入围作品投票。你确认一个邮箱地址就行，不需要账号，投票截止前可以更改你的投票。',
  'faq.change_q': '提交后还能修改广告吗？',
  'faq.change_a':
    '广告提交后就不能再编辑了。想换一个新版本，请发邮件至 info@gogreenstreets.org，我们会撤下旧的，然后你在{date}晚上 11:59 前提交新的。撤下的广告不计入你最多 {n} 个作品的名额。',
  'faq.seen_q': '截止日期前别人能看到我的广告吗？',
  'faq.seen_a': '会。一个快速的自动检查会查看有没有裸露或色情内容、血腥或暴力内容，以及仇恨内容。之后你的广告就会和其他作品一起显示在这个页面上，通常几分钟之内。如果你 13 到 17 岁，要等你的父母或监护人同意后才会显示。',
  'faq.hear_q': '我怎么知道结果？',
  'faq.hear_a': '{date}晚上我们宣布获奖者时，会给所有参赛者发邮件。',

  // Closing
  'closing.nfl': '广告会在超级碗那一周投放，但本比赛与 NFL 或任何联赛无关。',
  'closing.email': 'info@gogreenstreets.org',

  // Pass it on
  'share.title': '认识拍视频、拍照片或做设计的人吗？',
  'share.lede': '把这个页面发给对方。',
  'share.email': '邮件',
  'share.flyer': '打印传单',
  'share.copy_link': '复制链接',
  'share.save_square': '保存为帖子图',
  'share.save_story': '保存为快拍图',
  'share.copy_post': '复制帖子',
  'share.copied': '已复制',

  // The bar that stays at the foot of a phone screen
  'bar.by': '{date}截止',

  // The entry form's AI question, and the line on an ad's page
  // The email step says what comes next, so nobody confirms an email without knowing what the form asks.
  'enter.intro':
    '先填你的邮箱。我们会发一个验证码让你确认，结果出来后也会发邮件通知你。然后你添加视频或图片，再填一张简短的表：标题、一句话说明你的广告讲什么、有没有用 AI，以及你的姓名和城镇。',
  'form.ai_q': '你做这支广告时用了 AI 工具吗？',
  'form.ai_no': '没用',
  'form.ai_yes': '用了',
  'form.ai_what': '你用 AI 做了什么？',
  'form.ai_what_hint': '写几个字就够了：用的是哪个应用，它做了什么。',
  'form.ai_err': '请告诉我们你有没有用 AI 工具。',
  'form.ai_what_err': '请说明你用 AI 做了什么。',
  'form.confirm_err': '勾选前三个框才能参赛。',
  'entry.ai_made': 'AI 用于：{what}',
  'entry.still': '图片广告',
  'form.kind_q': '你要提交什么？',
  'form.kind_video': '视频广告，{min} 到 {max} 秒',
  'form.kind_still': '图片广告，一张图片',
  'form.still_label': '你的图片',
  'form.still_choose': '选择图片',
  // After a reload: the browser drops a chosen file, the rest of the form is kept.
  'form.checking_still': '正在检查你的图片…',
  'form.file_again':
    '你填的内容都保存了，但因为页面重新加载，你选的文件（{name}）没有保存。请重新选择。',
  'form.still_hint': '从手机、Procreate 或 Canva 以原尺寸导出就可以：JPEG、PNG、WebP 或 HEIC，最大 40 MB，长边至少 1,080 像素。正方形或稍微竖一点（比如 1,080 × 1,350）在信息流里显示效果最好。图片上可以有文字。',
  'form.still_small': '这张图片的长边是 {px} 像素。图片广告至少需要 {min} 像素。请换一个更大的文件。',
  'done.send_still': '现在就分享吧。如果它入围，看过它的人就是会投票的人。评委还会选出最佳图片广告，结果出来后我们会发邮件告诉你。',
  'mine.full': '你已经提交了 {n} 个广告，这是每人最多能提交的数量。',
}
