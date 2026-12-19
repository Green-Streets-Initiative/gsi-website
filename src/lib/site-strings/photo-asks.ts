/**
 * The photo asks (Shift 02014, Keith 2026-12-19): a card on trail and Roam
 * pages that have no real photo yet, a link under each Roam stop, and the box
 * at the top of the Photo of the Month form when someone comes from one.
 * Written with design:ux-copy; the place names come from the database.
 */
import { defineStrings } from '@/lib/site-i18n'

export const photoAskStrings = defineStrings(
  {
    'trail.title': 'Have a photo of the {name}?',
    'trail.body': "Send one of people walking or riding here, and we'll put it on this page with your name. Each month we pick one photo and send whoever took it a $50 gift card.",
    'roam.title': 'Have a photo from {name}?',
    'roam.body': "Send one of people at any of its stops, and we'll put it on this page with your name. Each month we pick one photo and send whoever took it a $50 gift card.",
    'button': 'Send a photo',
    'stop.link': 'Send a photo of this stop',
    'form.place': 'Your photo of the {name}',
    'form.roam': 'Your photo from {name}',
    'form.stop': 'Your photo of {stop}, a stop on {roam}',
    'form.where': 'It can go on that page, with your name. Each month we pick one photo and send whoever took it a $50 gift card.',
  },
  {
    es: {
      'trail.title': '¿Tienes una foto de {name}?',
      'trail.body': 'Envía una de gente caminando o en bici aquí y la pondremos en esta página con tu nombre. Cada mes elegimos una foto y le enviamos a quien la tomó una tarjeta de regalo de $50.',
      'roam.title': '¿Tienes una foto de {name}?',
      'roam.body': 'Envía una de gente en cualquiera de sus paradas y la pondremos en esta página con tu nombre. Cada mes elegimos una foto y le enviamos a quien la tomó una tarjeta de regalo de $50.',
      'button': 'Enviar una foto',
      'stop.link': 'Enviar una foto de esta parada',
      'form.place': 'Tu foto de {name}',
      'form.roam': 'Tu foto de {name}',
      'form.stop': 'Tu foto de {stop}, una parada de {roam}',
      'form.where': 'Puede ir en esa página, con tu nombre. Cada mes elegimos una foto y le enviamos a quien la tomó una tarjeta de regalo de $50.',
    },
    'pt-BR': {
      'trail.title': 'Tem uma foto de {name}?',
      'trail.body': 'Envie uma de pessoas caminhando ou pedalando aqui e vamos colocá-la nesta página com o seu nome. Todo mês escolhemos uma foto e mandamos um vale-presente de $50 para quem a tirou.',
      'roam.title': 'Tem uma foto de {name}?',
      'roam.body': 'Envie uma de pessoas em qualquer uma das paradas e vamos colocá-la nesta página com o seu nome. Todo mês escolhemos uma foto e mandamos um vale-presente de $50 para quem a tirou.',
      'button': 'Enviar uma foto',
      'stop.link': 'Enviar uma foto desta parada',
      'form.place': 'Sua foto de {name}',
      'form.roam': 'Sua foto de {name}',
      'form.stop': 'Sua foto de {stop}, uma parada de {roam}',
      'form.where': 'Ela pode ir para essa página, com o seu nome. Todo mês escolhemos uma foto e mandamos um vale-presente de $50 para quem a tirou.',
    },
    'zh-Hans': {
      'trail.title': '有 {name} 的照片吗？',
      'trail.body': '发一张有人在这里步行或骑车的照片，我们会把它放在这个页面上并署上你的名字。我们每月选出一张照片，并给拍摄者寄一张 $50 礼品卡。',
      'roam.title': '有 {name} 的照片吗？',
      'roam.body': '发一张有人在任一站点的照片，我们会把它放在这个页面上并署上你的名字。我们每月选出一张照片，并给拍摄者寄一张 $50 礼品卡。',
      'button': '发送照片',
      'stop.link': '发送这个站点的照片',
      'form.place': '你拍的 {name}',
      'form.roam': '你拍的 {name}',
      'form.stop': '你拍的 {stop}（{roam} 的一站）',
      'form.where': '它可以放在那个页面上，并署上你的名字。我们每月选出一张照片，并给拍摄者寄一张 $50 礼品卡。',
    },
  },
)

/** The Photo of the Month form, asked for one place: trail:<id>, roam:<id> or stop:<checkpoint id>. */
export function photoAskHref(place: string): string {
  const q = new URLSearchParams({ place, utm_source: 'photo_ask', utm_medium: place.split(':')[0] })
  return `/challenges/photo-of-the-month/enter?${q}`
}
