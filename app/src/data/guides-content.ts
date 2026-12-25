/**
 * Contenido editorial completo de las guías locales de Roldanillo.
 *
 * Solo lo importan el chunk lazy de `GuideDetailPage.tsx` y `scripts/seo-prerender.mjs`
 * (nunca el bundle inicial del Home). Solo describe lugares públicos y referentes
 * conocidos del municipio + Tradicional Coffee, con redacción atemporal y productos
 * verificados contra `products.ts` y `frappes.ts`.
 *
 * Archivo TypeScript puro (sin JSX ni APIs del navegador).
 */
import type { GuideSlug } from './guides-meta.ts';

export type GuideBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: Array<{ title?: string; text: string }> }
  | { type: 'callout'; label: string; text: string; cta?: { label: string; href: string } }
  | { type: 'spot'; name: string; summary: string; tip?: string; distanceNote?: string };

export interface GuideSection {
  id: string;
  heading: string;
  blocks: GuideBlock[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideContent {
  intro: string;
  sections: GuideSection[];
  coffeeBridge: {
    heading: string;
    text: string;
    recommendedItems: string[];
    primaryCta: { label: string; href: '/menu' | '/order' };
  };
  faqs: GuideFaq[];
}

export const guidesContent: Record<GuideSlug, GuideContent> = {
  'que-hacer-en-roldanillo-un-dia': {
    intro:
      'Si vienes por primera vez a Roldanillo Pueblo Mágico, no hace falta correr para disfrutarlo. El centro se recorre bien a pie entre casonas, murales, espacios culturales y el ambiente cálido del norte del Valle del Cauca. Esta ruta organiza lo esencial de mañana, tarde y noche tomando el Parque Central Elías Guerrero como punto de partida.',
    sections: [
      {
        id: 'manana',
        heading: 'Mañana: arquitectura, centro y aire fresco',
        blocks: [
          {
            type: 'paragraph',
            text: 'Arranca temprano para aprovechar las horas más frescas del día antes de que suba la temperatura del mediodía. El centro histórico concentra varios de los puntos más representativos a pocos minutos caminando entre sí.',
          },
          {
            type: 'spot',
            name: 'Parque Central Elías Guerrero',
            summary:
              'Corazón social y punto de orientación de Roldanillo. Sus árboles, bancas y movimiento cotidiano permiten entender el ritmo del municipio desde el primer momento.',
            tip: 'Úsalo como base para dejar el ritmo acelerado y comenzar tu recorrido a pie.',
          },
          {
            type: 'spot',
            name: 'La Ermita de Nuestra Señora de Chiquinquirá',
            summary:
              'Templo tradicional de gran valor arquitectónico y religioso en el casco urbano, muy apreciado por su fachada y su valor histórico para los roldanillenses.',
            distanceNote: 'A pocos minutos a pie desde el centro',
          },
        ],
      },
      {
        id: 'mediodia-tarde',
        heading: 'Mediodía y tarde: arte geométrico y caminata urbana',
        blocks: [
          {
            type: 'paragraph',
            text: 'Cuando el sol aprieta en el valle, lo ideal es combinar un espacio bajo techo con recorridos cortos a la sombra y una pausa fría para hidratarse.',
          },
          {
            type: 'spot',
            name: 'Museo Rayo',
            summary:
              'Referente del arte latinoamericano fundado por el maestro Omar Rayo. Su arquitectura geométrica rodeada de jardines merece visita tranquila, sin afán.',
            tip: 'Revisa sus canales oficiales antes de viajar para confirmar horarios vigentes.',
          },
          {
            type: 'spot',
            name: 'Murales y arte urbano (museo a cielo abierto)',
            summary:
              'Las fachadas y esculturas repartidas por el casco urbano reflejan la identidad artística del pueblo. Llevar cámara o celular cargado vale la pena.',
          },
        ],
      },
      {
        id: 'tarde-noche',
        heading: 'Caída de la tarde: Calle de los Poetas y descanso',
        blocks: [
          {
            type: 'paragraph',
            text: 'Al bajar el sol, el plan cambia hacia caminar sin prisa, sentarse al aire libre y compartir algo dulce o una bebida fría antes de regresar.',
          },
          {
            type: 'spot',
            name: 'Calle de los Poetas (Calle 8)',
            summary:
              'Corredor emblemático para pasear al atardecer y sentir la vida gastronómica y nocturna del municipio.',
          },
          {
            type: 'callout',
            label: 'Consejo práctico de clima',
            text: 'Roldanillo mantiene clima cálido buena parte del día. Lleva ropa ligera, bloqueador solar, calzado cómodo y haz pausas frecuentes de sombra e hidratación.',
          },
        ],
      },
    ],
    coffeeBridge: {
      heading: 'Tu parada estratégica en el Parque Central',
      text: 'En cualquier momento de la ruta puedes pasar por Tradicional Coffee en Cra. 7 #7-40 (Parque Central Elías Guerrero, frente al Ara). Abrimos todos los días de 8:00 a. m. a 10:00 p. m., tanto para tomar un café de origen en la mañana como para refrescarte con frappés en la tarde.',
      recommendedItems: ['Frappé de Oreo ($12.000)', 'Latte frío ($8.000)', 'Limonada Cerezada ($10.000)'],
      primaryCta: { label: 'Pedir frappés o bebidas frías', href: '/order' },
    },
    faqs: [
      {
        question: '¿Se puede recorrer el centro de Roldanillo en un solo día?',
        answer:
          'Sí. El Parque Central Elías Guerrero, La Ermita, los murales urbanos, el Museo Rayo y la Calle de los Poetas quedan a distancias caminables, lo que permite conocer lo principal en una jornada tranquila.',
      },
      {
        question: '¿Qué conviene llevar para caminar por Roldanillo?',
        answer:
          'Ropa fresca, zapatos cómodos para caminar, protección solar y presupuesto de tiempo para pausas de bebida fría durante el mediodía.',
      },
      {
        question: '¿Dónde hacer una pausa de café cerca del Parque Central?',
        answer:
          'Tradicional Coffee está ubicado en Cra. 7 #7-40, Parque Central Elías Guerrero, frente al Ara, abierto todos los días de 8:00 a. m. a 10:00 p. m.',
      },
    ],
  },

  'museo-rayo-y-ruta-cultural': {
    intro:
      'Roldanillo es conocido como la Tierra del Arte por una razón concreta: aquí nació y construyó su museo el maestro Omar Rayo. Esta guía reúne los puntos culturales públicos que forman un paseo coherente a pie, ideal si quieres entender la identidad visual del municipio más allá de las fotos.',
    sections: [
      {
        id: 'museo-rayo',
        heading: 'El Museo Rayo: geometría y arquitectura',
        blocks: [
          {
            type: 'paragraph',
            text: 'Inaugurado para acercar el arte gráfico y el dibujo latinoamericano a la región, el Museo Rayo destaca tanto por su colección como por el edificio mismo: módulos octaédricos blancos pensados para aprovechar la luz natural y rodeados de jardines.',
          },
          {
            type: 'list',
            items: [
              {
                title: 'Qué observar',
                text: 'La obra geométrica y óptica de Omar Rayo, además de las salas temporales de grabado y dibujo.',
              },
              {
                title: 'Ritmo sugerido',
                text: 'Dedícale al menos una o dos horas sin afán para apreciar los patios interiores y las sombras que crea la arquitectura.',
              },
              {
                title: 'Planificación',
                text: 'Antes de tu visita, verifica los días y horarios de apertura vigentes directamente en los canales oficiales del museo.',
              },
            ],
          },
        ],
      },
      {
        id: 'recorrido-urbano',
        heading: 'Extender el paseo: Ermita, murales y parque',
        blocks: [
          {
            type: 'spot',
            name: 'Murales y fachadas artísticas',
            summary:
              'Alrededor del casco urbano encontrarás murales y esculturas que dialogan con la tradición artística y literaria de Roldanillo.',
            tip: 'Mejor luz para fotografías: primera hora de la mañana o final de la tarde.',
          },
          {
            type: 'spot',
            name: 'La Ermita de Nuestra Señora de Chiquinquirá',
            summary:
              'Parada histórica que contrasta la arquitectura religiosa tradicional con el lenguaje moderno del Museo Rayo.',
          },
          {
            type: 'spot',
            name: 'Parque Central Elías Guerrero',
            summary:
              'Ideal para cerrar la caminata cultural, sentarte bajo los árboles y conversar sobre el recorrido.',
          },
        ],
      },
      {
        id: 'para-quien',
        heading: 'Consejos para familias y viajeros de paso',
        blocks: [
          {
            type: 'list',
            items: [
              {
                title: 'Con niños o grupos',
                text: 'Alterna salas interiores con caminatas cortas por los parques y una parada de bebida o postre para mantener el ritmo ameno.',
              },
              {
                title: 'Sin vehículo propio',
                text: 'El recorrido cultural por el casco urbano se disfruta perfectamente a pie.',
              },
            ],
          },
        ],
      },
    ],
    coffeeBridge: {
      heading: 'Después del museo, un café de origen o algo frío',
      text: 'Al volver hacia el Parque Central Elías Guerrero, frente al Ara, te esperamos en Tradicional Coffee (Cra. 7 #7-40) con espresso, capuccinos, chocolate caliente y una torta artesanal o bebidas heladas si vienes caminando bajo el sol.',
      recommendedItems: ['Cappuccino Tradicional ($5.000)', 'Torta artesanal ($4.000)', 'Frappé de Café ($12.000)'],
      primaryCta: { label: 'Explorar el menú completo', href: '/menu' },
    },
    faqs: [
      {
        question: '¿Por qué Roldanillo es conocido como la Tierra del Arte?',
        answer:
          'Por el legado del maestro Omar Rayo, la presencia del Museo Rayo en el municipio y la integración de murales, literatura y esculturas en el espacio público.',
      },
      {
        question: '¿Qué otro punto histórico combinar con el Museo Rayo?',
        answer:
          'La Ermita de Nuestra Señora de Chiquinquirá y el Parque Central Elías Guerrero se complementan muy bien en una sola caminata tranquila.',
      },
      {
        question: '¿Conviene revisar horarios del museo antes de ir?',
        answer:
          'Sí. Como los horarios y la programación de exposiciones temporales pueden variar, lo más seguro es confirmarlos en los canales oficiales del Museo Rayo antes de desplazarte.',
      },
    ],
  },

  'parapente-en-roldanillo': {
    intro:
      'Las condiciones de viento y las corrientes térmicas del Valle del Cauca han posicionado a Roldanillo entre los destinos más reconocidos para el vuelo libre en parapente. Tanto si vienes a volar como si solo quieres observar el cielo lleno de velas, conocer el contexto te ayuda a aprovechar mejor el viaje.',
    sections: [
      {
        id: 'por-que-roldanillo',
        heading: 'Capital del viento y del vuelo libre',
        blocks: [
          {
            type: 'paragraph',
            text: 'La geografía entre la cordillera Occidental y el valle plano genera vientos consistentes durante buena parte del año. Por eso, pilotos de distintos países eligen Roldanillo para entrenar y competir, convirtiendo el cielo en parte del paisaje cotidiano.',
          },
          {
            type: 'spot',
            name: 'Cerro El Volador',
            summary:
              'Principal punto de referencia para el despegue de parapente sobre el valle. Desde el área se obtienen vistas amplias de los cultivos y del trazado urbano de Roldanillo.',
            tip: 'La actividad depende del clima y del viento del día; consulta condiciones y seguridad directamente antes de subir.',
          },
        ],
      },
      {
        id: 'cuando-ir',
        heading: 'Temporada y ambiente en el pueblo',
        blocks: [
          {
            type: 'list',
            items: [
              {
                title: 'Inicio de año (enero y febrero)',
                text: 'Tradicionalmente es temporada alta de vuelo y encuentros internacionales. El ambiente en el Parque Central se llena de viajeros y equipos de distintas nacionalidades.',
              },
              {
                title: 'Resto del año',
                text: 'Roldanillo sigue recibiendo visitantes de fin de semana que buscan vistas del valle, clima cálido y tranquilidad fuera de la temporada de campeonatos.',
              },
            ],
          },
        ],
      },
      {
        id: 'preparacion',
        heading: 'Recomendaciones prácticas de comodidad',
        blocks: [
          {
            type: 'list',
            items: [
              {
                title: 'Protección solar e hidratación',
                text: 'El sol del valle y la brisa engañan fácilmente. Usa protector solar, gafas, gorra y toma pausas para hidratarte bien antes y después.',
              },
              {
                title: 'Vestuario cómodo',
                text: 'Calzado cerrado y ropa que permita moverte con facilidad suelen funcionar mejor tanto para el cerro como para bajar al pueblo.',
              },
              {
                title: 'Descanso en el centro',
                text: 'Al terminar la jornada aérea, el Parque Central es el lugar natural para bajar revoluciones, recargar el celular y compartir una bebida helada.',
              },
            ],
          },
          {
            type: 'callout',
            label: '¿Solo vienes a mirar?',
            text: 'No necesitas volar para disfrutar el ambiente. Ver las velas cruzar el valle desde el centro y combinarlo con un recorrido por el Parque Central y la Calle 8 ya arma un excelente día.',
          },
        ],
      },
    ],
    coffeeBridge: {
      heading: 'Recarga energía con algo bien frío al bajar al parque',
      text: 'En Tradicional Coffee (Cra. 7 #7-40, Parque Central Elías Guerrero, frente al Ara) preparamos bebidas heladas ideales para el calor del valle después del vuelo o la espera. Pide en el local o arma tu pedido para recoger rápido.',
      recommendedItems: ['Frappé de Coco Limón ($12.000)', 'Limonada Cerezada ($10.000)', 'Americano frío ($5.000)'],
      primaryCta: { label: 'Armar pedido de bebidas frías', href: '/order' },
    },
    faqs: [
      {
        question: '¿Cuándo hay más movimiento de parapente en Roldanillo?',
        answer:
          'Los primeros meses del año (especialmente enero y febrero) suelen concentrar competencias y mayor afluencia de pilotos internacionales.',
      },
      {
        question: '¿Cuál es el cerro principal de referencia para el vuelo libre?',
        answer:
          'El Cerro El Volador es el referente más conocido del municipio como zona de despegue y mirador hacia el Valle del Cauca.',
      },
      {
        question: '¿Qué llevar si voy a ver parapente o pasar el día en el valle?',
        answer:
          'Bloqueador solar, gafas, gorra, ropa fresca, calzado cómodo y tiempo para hidratarte con bebidas frías en el centro.',
      },
    ],
  },

  'donde-comer-y-tomar-cafe-roldanillo': {
    intro:
      'Tanto si vives en Roldanillo como si estás de visita, elegir dónde sentarte a comer o tomar algo es más fácil cuando conoces la personalidad de cada zona pública. Aquí tienes un mapa sencillo por ambiente y momento del día.',
    sections: [
      {
        id: 'parque-central',
        heading: 'Parque Central Elías Guerrero: café, frappés y ritmo local',
        blocks: [
          {
            type: 'paragraph',
            text: 'Es la zona más práctica para encontrarse sin perderse. Funciona igual de bien en la mañana para arrancar con café caliente que al mediodía o en la tarde para refrescarse con bebidas frías y conversar.',
          },
          {
            type: 'list',
            items: [
              {
                title: 'Mejor momento',
                text: 'Todo el día: desde el desayuno ligero de la mañana hasta el descanso de la tarde y el cierre tranquilo de la noche.',
              },
              {
                title: 'Qué tipo de antojo resuelve',
                text: 'Café de origen, lattes fríos, frappés helados, chocolate caliente, tortas y pasabocas tradicionales como cuaresmeros.',
              },
            ],
          },
        ],
      },
      {
        id: 'calle-8',
        heading: 'Calle de los Poetas (Calle 8): paseo y vida gastronómica',
        blocks: [
          {
            type: 'paragraph',
            text: 'Cuando cae la tarde, la Calle 8 concentra el movimiento de quienes buscan caminar, ver el ambiente iluminado del pueblo y explorar opciones de cena o sobremesa.',
          },
          {
            type: 'list',
            items: [
              {
                title: 'Mejor momento',
                text: 'Final de la tarde y noche, especialmente fines de semana y festivos.',
              },
              {
                title: 'Cómo combinarla',
                text: 'Puedes iniciar con una bebida fría o café en el Parque Central y luego continuar la caminata hacia la Calle 8.',
              },
            ],
          },
        ],
      },
      {
        id: 'elegir-plan',
        heading: 'Cómo elegir entre plan frío, caliente o dulce',
        blocks: [
          {
            type: 'list',
            items: [
              {
                title: 'Mediodía caluroso',
                text: 'Prioriza bebidas con hielo: limonadas, frappés de fruta o café frío.',
              },
              {
                title: 'Mañana o noche fresca',
                text: 'Un espresso, capuccino, latte caliente o chocolate tradicional acompañados de algo dulce encajan mejor.',
              },
              {
                title: 'Quedarse en casa',
                text: 'Si ya estás descansando en Roldanillo, pedir bebidas frías a domicilio o pasar solo a recoger ahorra tiempo.',
              },
            ],
          },
        ],
      },
    ],
    coffeeBridge: {
      heading: 'Nuestro rincón frente al Parque Central',
      text: 'En Tradicional Coffee (Cra. 7 #7-40, frente al Ara) combinamos carta caliente, fría y postres en el mismo lugar todos los días de 8:00 a. m. a 10:00 p. m., con precios claros en nuestro menú digital.',
      recommendedItems: ['Hielatto ($8.000)', 'Frappé de Nutella ($12.000)', 'Cuaresmeros ($1.200)'],
      primaryCta: { label: 'Ver menú con precios', href: '/menu' },
    },
    faqs: [
      {
        question: '¿Cuál es la zona más central para tomar café en Roldanillo?',
        answer:
          'El entorno del Parque Central Elías Guerrero es el punto más fácil para reunirse y caminar hacia los demás atractivos del municipio.',
      },
      {
        question: '¿Qué zona recomiendan caminar en la tarde o noche?',
        answer:
          'La Calle de los Poetas (Calle 8) y los alrededores del Parque Central son los puntos más concurridos para pasear cuando baja el calor.',
      },
      {
        question: '¿Tradicional Coffee abre todos los días?',
        answer:
          'Sí, atendemos todos los días de 8:00 a. m. a 10:00 p. m. en Cra. 7 #7-40, Parque Central Elías Guerrero, frente al Ara.',
      },
    ],
  },

  'planes-tarde-noche-roldanillo': {
    intro:
      'Cuando baja la temperatura al final de la tarde, Roldanillo muestra su cara más agradable. Esta guía reúne planes sencillos y sin complicaciones para quienes viven aquí o se quedan a pasar la noche.',
    sections: [
      {
        id: 'tardeo',
        heading: 'Tardeo tranquilo (antes de que oscurezca)',
        blocks: [
          {
            type: 'spot',
            name: 'Caminata por el Parque Central Elías Guerrero',
            summary:
              'La luz de la tarde sobre los árboles y la brisa del valle invitan a bajar el ritmo después del trabajo o de un día de paseos.',
          },
          {
            type: 'spot',
            name: 'Ruta corta de murales y fotos',
            summary:
              'Recorrer las calles artísticas del centro en la hora dorada evita el calor fuerte y da mejores colores para fotografías.',
          },
        ],
      },
      {
        id: 'noche',
        heading: 'Cuando cae la noche: planes para compartir',
        blocks: [
          {
            type: 'list',
            items: [
              {
                title: 'Paseo por la Calle de los Poetas (Calle 8)',
                text: 'Un clásico para salir sin afán, caminar en pareja o con amigos y sentir el movimiento nocturno del pueblo.',
              },
              {
                title: 'Sobremesa con café o bebida dulce',
                text: 'Cerrar el encuentro con algo caliente (como chocolate con marshmallow o capuccino) o un frappé cremoso alarga la charla sin excesos.',
              },
              {
                title: 'Plan relajado en casa',
                text: 'Si prefieres quedarte descansando, puedes armar tu pedido de frappés o bebidas frías y coordinar entrega o recogida rápida por WhatsApp.',
              },
            ],
          },
          {
            type: 'callout',
            label: 'Horario de referencia',
            text: 'En Tradicional Coffee estamos abiertos hasta las 10:00 p. m. todos los días, ideal para pasar tanto al inicio del tardeo como para el último café de la noche.',
            cta: { label: 'Ver dirección en el mapa', href: '/#mapa' },
          },
        ],
      },
    ],
    coffeeBridge: {
      heading: 'Un cierre cálido o refrescante frente al parque',
      text: 'Para la tarde o la noche en el Parque Central (Cra. 7 #7-40, frente al Ara), puedes elegir entre bebidas frías, cervezas bien heladas, chocolate con marshmallow o un capuccino especial.',
      recommendedItems: [
        'Cappuccino con marshmallow ($9.000)',
        'Chocolate marshmallow ($6.000)',
        'Frappé de Mocca ($12.000)',
      ],
      primaryCta: { label: 'Ver toda la carta nocturna', href: '/menu' },
    },
    faqs: [
      {
        question: '¿Qué hacer en Roldanillo en la noche sin salir del centro?',
        answer:
          'Caminar por el Parque Central Elías Guerrero, recorrer la Calle de los Poetas (Calle 8) y compartir un café, chocolate o bebida fría son los planes más prácticos y agradables.',
      },
      {
        question: '¿Hasta qué hora abre Tradicional Coffee?',
        answer: 'Abrimos todos los días hasta las 10:00 p. m. (desde las 8:00 a. m.).',
      },
      {
        question: '¿Tienen opciones calientes para la noche?',
        answer:
          'Sí: en el menú completo encuentras espresso, capuccinos, lattes calientes, chocolate tradicional o con marshmallow, Milo caliente y coladas artesanales.',
      },
    ],
  },

  'que-tomar-en-roldanillo-frappes-y-cafe': {
    intro:
      'El clima cálido de Roldanillo permite jugar entre bebidas bien frías durante el día y preparaciones calientes cuando cae la noche. Esta guía te ayuda a escoger según tu antojo real y el momento en que nos visites o pidas.',
    sections: [
      {
        id: 'calor-refrescante',
        heading: 'Para el calor fuerte: cítricos y café con hielo',
        blocks: [
          {
            type: 'paragraph',
            text: 'Si vienes caminando del centro o bajando del Cerro El Volador y buscas algo ligero antes que muy dulce, las opciones refrescantes con hielo son el mejor acierto.',
          },
          {
            type: 'list',
            items: [
              {
                title: 'Limonada Cerezada ($10.000)',
                text: 'Refrescante, natural y con hielo granizado. Disponible también para armar en línea.',
              },
              {
                title: 'Frappé de Coco Limón ($12.000)',
                text: 'Crema de coco con toque cítrico: tropical sin resultar empalagoso.',
              },
              {
                title: 'Americano frío ($5.000)',
                text: 'Espresso doble sobre agua fría y hielo, para quienes prefieren sentir el café puro.',
              },
              {
                title: 'Limonada de Coco ($9.000)',
                text: 'Cremosa y tropical en nuestra carta del local (disponible para ver en el menú completo).',
              },
            ],
          },
        ],
      },
      {
        id: 'cremosos-dulces',
        heading: 'Antojo cremoso y frío: frappés y lattes helados',
        blocks: [
          {
            type: 'list',
            items: [
              {
                title: 'Frappé de Oreo ($12.000) o Nutella ($12.000)',
                text: 'Dos favoritos cuando provocan galleta o cacao con avellanas bien helados.',
              },
              {
                title: 'Frappé de Milo ($12.000) o Mocca ($12.000)',
                text: 'Equilibrio achocolatado; el de Mocca suma carácter de espresso.',
              },
              {
                title: 'Frappé Té Chai ($15.000) y Frappuccino ($15.000)',
                text: 'Alternativas especiales: especias aromáticas en el Té Chai o espresso con crema de whisky en el Frappuccino.',
              },
              {
                title: 'Latte frío ($8.000) y Hielatto ($8.000)',
                text: 'Más suaves que un frappé granizado, ideales para la media tarde.',
              },
            ],
          },
        ],
      },
      {
        id: 'calientes-y-acompanantes',
        heading: 'Mañanas, noches frescas y algo para acompañar',
        blocks: [
          {
            type: 'paragraph',
            text: 'En la carta completa del local encontrarás bebidas calientes tradicionales y panadería para acompañar tu visita al Parque Central.',
          },
          {
            type: 'list',
            items: [
              {
                title: 'Cafés calientes',
                text: 'Desde Americano ($3.500), Espresso ($5.000) y Cappuccino Tradicional ($5.000) hasta Café Moka ($9.000) o Café Irlandés ($10.000).',
              },
              {
                title: 'Tradición colombiana',
                text: 'Aguapanela ($2.000), Chocolate en leche ($4.000), Milo caliente ($5.000) o Colada artesanal ($6.000).',
              },
              {
                title: 'Para acompañar',
                text: 'Porción de torta artesanal ($4.000) o cuaresmeros tradicionales del Valle ($1.200).',
              },
            ],
          },
        ],
      },
    ],
    coffeeBridge: {
      heading: '¿Ya sabes qué se te antoja?',
      text: 'Para frappés, cafés fríos, Milo frío y Limonada Cerezada puedes armar tu pedido en línea y confirmar por WhatsApp (domicilio o recogida en Cra. 7 #7-40, frente al Ara). Para bebidas calientes, Limonada de Coco o postres, revisa la carta completa del local.',
      recommendedItems: ['Frappé de Oreo ($12.000)', 'Frappé Té Chai ($15.000)', 'Hielatto ($8.000)'],
      primaryCta: { label: 'Elegir bebidas frías en línea', href: '/order' },
    },
    faqs: [
      {
        question: '¿Qué bebidas puedo pedir en línea desde /order?',
        answer:
          'En /order están disponibles nuestros frappés (Café, Nutella, Milo, Mocca, Coco Limón, Oreo, Té Chai y Frappuccino), Americano frío, Latte frío, Hielatto, Milo frío y Limonada Cerezada.',
      },
      {
        question: '¿Cuál es la opción más refrescante si no quiero café?',
        answer:
          'La Limonada Cerezada ($10.000), el Frappé de Coco Limón ($12.000) o la Limonada de Coco ($9.000, en carta del local) son excelentes opciones sin café.',
      },
      {
        question: '¿Dónde veo los cafés calientes y postres con precio?',
        answer:
          'En nuestra sección /menu encuentras la carta completa actualizada, incluyendo bebidas calientes, coladas, tortas y cuaresmeros.',
      },
    ],
  },
};
