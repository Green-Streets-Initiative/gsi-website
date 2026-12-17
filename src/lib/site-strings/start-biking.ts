/**
 * gogreenstreets.org/start-biking: one front door for someone who wants to
 * start biking (Keith 2026-12-17, picked direction B of the mockup). Two
 * pictured answers send them to a free lesson or a neighbor who rides with
 * them; easy group rides are the third way in.
 */
import { defineStrings } from '@/lib/site-i18n'

export const startBikingStrings = defineStrings(
  {
    'meta.title': 'Start biking near home | Green Streets',
    'meta.description': 'A free lesson with an instructor, or a neighbor who rides your first trip with you. Pick one. It takes about a minute.',
    'title': 'Start biking near home',
    'tag_free': 'Free',
    'tag_minute': 'About a minute',
    'question': 'Have you ridden a bike as an adult?',
    'lesson_answer': 'Not yet, or I feel wobbly',
    'lesson_what': 'A free lesson with an instructor',
    'lesson_alt': 'A green bike lane on Washington Street in Downtown Boston',
    'neighbor_answer': 'Yes, but traffic worries me',
    'neighbor_what': 'A neighbor rides your first trip with you',
    'neighbor_alt': 'The Somerville Community Path at Gilman Square',
    'group': 'Rather go with a group? See easy rides',
  },
  {
    es: {
      'meta.title': 'Empieza a andar en bicicleta cerca de casa | Green Streets',
      'meta.description': 'Una clase gratis con un instructor, o un vecino que hace tu primer viaje contigo. Elige uno. Toma un minuto.',
      'title': 'Empieza a andar en bicicleta cerca de casa',
      'tag_free': 'Gratis',
      'tag_minute': 'Un minuto',
      'question': '¿Has andado en bicicleta de adulto?',
      'lesson_answer': 'Todavía no, o me siento inseguro',
      'lesson_what': 'Una clase gratis con un instructor',
      'lesson_alt': 'Un carril verde para bicicletas en Washington Street, en el centro de Boston',
      'neighbor_answer': 'Sí, pero el tráfico me preocupa',
      'neighbor_what': 'Un vecino hace tu primer viaje contigo',
      'neighbor_alt': 'El Community Path de Somerville en Gilman Square',
      'group': '¿Prefieres ir en grupo? Ver paseos tranquilos',
    },
    'pt-BR': {
      'meta.title': 'Comece a andar de bicicleta perto de casa | Green Streets',
      'meta.description': 'Uma aula grátis com um instrutor, ou um vizinho que faz seu primeiro trajeto com você. Escolha um. Leva um minuto.',
      'title': 'Comece a andar de bicicleta perto de casa',
      'tag_free': 'Grátis',
      'tag_minute': 'Um minuto',
      'question': 'Você já andou de bicicleta como adulto?',
      'lesson_answer': 'Ainda não, ou me sinto inseguro',
      'lesson_what': 'Uma aula grátis com um instrutor',
      'lesson_alt': 'Uma ciclofaixa verde na Washington Street, no centro de Boston',
      'neighbor_answer': 'Sim, mas o trânsito me preocupa',
      'neighbor_what': 'Um vizinho faz seu primeiro trajeto com você',
      'neighbor_alt': 'O Community Path de Somerville na Gilman Square',
      'group': 'Prefere ir em grupo? Veja passeios tranquilos',
    },
    'zh-Hans': {
      'meta.title': '在家附近开始骑自行车 | Green Streets',
      'meta.description': '和教练上一节免费课，或者让一位邻居陪你骑第一趟。选一个，大约一分钟。',
      'title': '在家附近开始骑自行车',
      'tag_free': '免费',
      'tag_minute': '大约一分钟',
      'question': '你成年后骑过自行车吗？',
      'lesson_answer': '还没有，或者骑得不稳',
      'lesson_what': '和教练上一节免费课',
      'lesson_alt': '波士顿市中心华盛顿街上的绿色自行车道',
      'neighbor_answer': '骑过，但担心路上的车',
      'neighbor_what': '一位邻居陪你骑第一趟',
      'neighbor_alt': 'Gilman Square 的萨默维尔社区步道',
      'group': '更想跟大家一起？看看轻松骑行',
    },
  },
)
