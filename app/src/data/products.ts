import type { Product, AccordionItemData } from '../types';


//menu completo
export const exploreProducts: Product[] = [
    // CAFÉ CALIENTE 
    { id: 4, name: "Espresso", description: "Extracción pura de café colombiano de origen, concentrado, aromático y con crema persistente.", price: "$5.000", image: "", alt: "Espresso de café colombiano en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 5, name: "Café Irlandés", description: "Doble shot de espresso caliente mezclado con whisky y un acabado cremoso para tardes en Roldanillo.", price: "$10.000", image: "", alt: "Café Irlandés artesanal en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 6, name: "Café Moka", description: "Espresso intenso combinado con chocolate fundido, leche cremada y un toque aromático de canela.", price: "$9.000", image: "", alt: "Café Moka caliente en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 7, name: "Americano", description: "Espresso sencillo diluido en agua caliente para disfrutar un café suave, limpio y balanceado.", price: "$3.500", image: "", alt: "Café Americano caliente en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 8, name: "Latte", description: "Espresso artesanal con abundante leche vaporizada y textura sedosa.", price: "$5.000", image: "", alt: "Café Latte caliente en Tradicional Coffee Roldanillo", category: 'latte' },
    { id: 9, name: "Latte pequeño", description: "Versión compacta de nuestro Latte clásico con espresso suave y leche cremada.", price: "$4.000", image: "/images/latte-pequeno.webp", alt: "Latte pequeño servido en Tradicional Coffee Roldanillo", category: 'latte' },
    { id: 10, name: "Cappuccino Tradicional", description: "Un espresso sencillo coronado con leche cremada y espuma aterciopelada.", price: "$5.000", image: "/images/capuccino.webp", alt: "Cappuccino Tradicional en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 11, name: "Cappuccino Especial", description: "Espresso doble con leche cremada y una generosa porción de crema chantilly.", price: "$7.000", image: "/images/capuccino-especial.webp", alt: "Cappuccino Especial con crema chantilly en Roldanillo", category: 'hot' },
    { id: 12, name: "Cappuccino con licor", description: "Espresso caliente, leche cremada y el licor de tu elección para compartir en el Parque Central.", price: "$9.000", image: "/images/capuccino.webp", alt: "Cappuccino con licor en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 13, name: "Cappuccino con marshmallow", description: "Espresso aromático con leche cremada, crema chantilly y malvaviscos tostados.", price: "$9.000", image: "/images/marshmallow.webp", alt: "Cappuccino con marshmallow en Tradicional Coffee Roldanillo", category: 'hot' },

    // CAFÉS FRÍOS
    { id: 14, name: "Americano frío", description: "Espresso doble servido sobre agua fría y hielo, refrescante y con notas intensas de café.", price: "$5.000", image: "/images/americano-frio.webp", alt: "Café Americano frío con hielo en Roldanillo", category: 'cold' },
    { id: 15, name: "Latte frío", description: "Espresso sencillo mezclado con leche fría y hielo para refrescar tu tarde en Roldanillo.", price: "$8.000", image: "/images/latte-frio.webp", alt: "Latte frío de especialidad en Tradicional Coffee Roldanillo", category: 'latte' },
    { id: 16, name: "Hielatto", description: "Nuestra mezcla fría de leche condensada, espresso y leche espumada sobre hielo.", price: "$8.000", image: "/images/hielatto.webp", alt: "Hielatto frío de café y leche condensada en Roldanillo", category: 'cold' },

    // AGUAPANELA, JUGOS Y CHOCOLATE
    { id: 17, name: "Aguapanela", description: "Bebida caliente tradicional de panela colombiana, reconfortante y auténtica.", price: "$2.000", image: "", alt: "Aguapanela caliente tradicional en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 18, name: "Aguapanela con leche", description: "Aguapanela caliente y cremosa preparada con leche entera.", price: "$3.500", image: "", alt: "Aguapanela con leche en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 19, name: "Jugo natural en agua", description: "Jugo refrescante preparado al instante con fruta natural de temporada en agua.", price: "$6.000", image: "", alt: "Jugo natural en agua en Tradicional Coffee Roldanillo", category: 'cold' },
    { id: 20, name: "Jugo natural en leche", description: "Batido cremoso de fruta natural del día preparado en leche fría.", price: "$7.000", image: "", alt: "Jugo natural en leche en Tradicional Coffee Roldanillo", category: 'cold' },
    { id: 21, name: "Chocolate en agua", description: "Chocolate caliente tradicional batido a la manera clásica colombiana.", price: "$3.000", image: "", alt: "Chocolate caliente en agua en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 22, name: "Chocolate en leche", description: "Chocolate caliente cremoso preparado en leche para acompañar tu visita.", price: "$4.000", image: "/images/chocolate.webp", alt: "Chocolate caliente en leche en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 23, name: "Chocolate marshmallow", description: "Chocolate caliente espumoso coronado con suaves malvaviscos dulces.", price: "$6.000", image: "/images/chocolatemars.webp", alt: "Chocolate caliente con marshmallow en Roldanillo", category: 'hot' },

    // COLADAS Y MILO
    { id: 24, name: "Colada (Cereza, Vainilla, Milo o Café)", description: "Colada artesanal caliente y espesa: elige entre sabor cereza, vainilla, Milo o café.", price: "$6.000", image: "/images/colada.webp", alt: "Colada artesanal de sabores en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 25, name: "Milo frío", description: "Bebida achocolatada fría y cremosa preparada con abundante Milo y hielo.", price: "$8.000", image: "/images/milo-frio.webp", alt: "Milo frío en Tradicional Coffee Roldanillo", category: 'cold' },
    { id: 26, name: "Milo caliente", description: "Milo caliente reconfortante y espumoso, ideal para las noches frescas de Roldanillo.", price: "$5.000", image: "", alt: "Milo caliente en Tradicional Coffee Roldanillo", category: 'hot' },
    { id: 27, name: "Milo marshmallow", description: "Milo caliente cremoso acompañado de malvaviscos derretidos.", price: "$7.000", image: "", alt: "Milo caliente con marshmallow en Tradicional Coffee Roldanillo", category: 'hot' },

    // FRAPPES
    { id: 28, name: "Frappé de Milo", description: "Granizado cremoso de Milo batido con hielo y un sabor achocolatado único.", price: "$12.000", image: "/images/frappe-milo.webp", alt: "Frappé de Milo en Tradicional Coffee Roldanillo", category: 'frappe' },
    { id: 29, name: "Frappé de Café", description: "Nuestro clásico frappé de café colombiano helado, cremoso y refrescante.", price: "$12.000", image: "/images/frappe-cafe.webp", alt: "Frappé de Café en Tradicional Coffee Roldanillo", category: 'frappe' },
    { id: 30, name: "Frappé de Nutella", description: "Granizado cremoso con auténtica crema de cacao y avellanas para los amantes del chocolate.", price: "$12.000", image: "/images/frappe-nutella.webp", alt: "Frappé de Nutella en Tradicional Coffee Roldanillo", category: 'frappe' },
    { id: 31, name: "Frappé de Mocca", description: "Equilibrio helado entre café espresso, chocolate y crema batida.", price: "$12.000", image: "/images/frappe-moca.webp", alt: "Frappé de Mocca en Tradicional Coffee Roldanillo", category: 'frappe' },
    { id: 32, name: "Frappé de Coco Limón", description: "Combinación tropical y refrescante de crema de coco con un toque cítrico de limón.", price: "$12.000", image: "/images/frappe-coco-limon.webp", alt: "Frappé de Coco Limón en Tradicional Coffee Roldanillo", category: 'frappe' },
    { id: 40, name: "Frappé de Oreo", description: "Delicioso frappé cremoso con trozos de galleta Oreo y crema chantilly.", price: "$12.000", image: "/images/frappe-oreo.webp", alt: "Frappé de Oreo con crema chantilly en Tradicional Coffee Roldanillo", category: 'frappe' },
    { id: 33, name: "Frappé Té Chai", description: "Preparación cremosa fría con té negro, canela y especias aromáticas.", price: "$15.000", image: "/images/frappe-te-chai.webp", alt: "Frappé Té Chai en Tradicional Coffee Roldanillo", category: 'frappe' },
    { id: 41, name: "Frappuccino", description: "Café espresso batido con hielo, crema de whisky y crema chantilly.", price: "$15.000", image: "/images/frappucchino.webp", alt: "Frappuccino especial en Tradicional Coffee Roldanillo", category: 'frappe' },

    // LIMONADAS Y BEBIDAS
    { id: 34, name: "Limonada de Coco", description: "Limonada cremosa y tropical batida con leche de coco natural y hielo.", price: "$9.000", image: "", alt: "Limonada de Coco en Tradicional Coffee Roldanillo", category: 'cold' },
    { id: 35, name: "Limonada Cerezada", description: "Refrescante limonada natural mezclada con dulce sabor a cereza y hielo granizado.", price: "$10.000", image: "/images/limonada-cereza.webp", alt: "Limonada Cerezada en Tradicional Coffee Roldanillo", category: 'cold' },
    { id: 36, name: "Tamarindo / Michelada", description: "Bebida fría de tamarindo natural, servida sola o michelada con sal y limón.", price: "$4.000 - $6.000", image: "", alt: "Jugo de Tamarindo y Michelada en Tradicional Coffee Roldanillo", category: 'cold' },
    { id: 37, name: "Cervezas (Corona, Club, Águila, Poker)", description: "Selección de cervezas nacionales e importadas bien frías para compartir en el parque.", price: "$4.000 - $7.000", image: "", alt: "Cervezas frías en Tradicional Coffee Roldanillo", category: 'cold' },

    // DELICIAS
    { id: 38, name: "Torta", description: "Porción fresca de torta artesanal del día, perfecta para acompañar tu café o latte.", price: "$4.000", image: "/images/torta.webp", alt: "Porción de torta artesanal en Tradicional Coffee Roldanillo", category: 'dessert' },
    { id: 39, name: "Cuaresmeros", description: "Panecillos crujientes de tradición vallecaucana ideales para acompañar el café caliente.", price: "$1.200", image: "", alt: "Cuaresmeros tradicionales del Valle en Roldanillo", category: 'dessert' }
];


//los mas pedidos 
export const accordionItems: AccordionItemData[] = [
    {
        id: 1,
        title: 'Frappé',
        imageUrl: "/images/frappe-oreo.webp",
    },
    {
        id: 2,
        title: 'Café',
        imageUrl: "/images/torta.webp",
    },
    {
        id: 3,
        title: 'Latte',
        imageUrl: "/images/latte-frio.webp",
    },
    {
        id: 4,
        title: 'Bebidas Calientes',
        imageUrl: "/images/chocolatemars.webp",
    },
    {
        id: 5,
        title: 'Bebidas Frías',
        imageUrl: "/images/limonada-cereza.webp",
    },
];