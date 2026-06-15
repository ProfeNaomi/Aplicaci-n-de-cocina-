export interface Ingredient {
  name: string;
  amount: number; // Base amount for baseServings
  unit: string;
}

export interface Step {
  stepNumber: number;
  description: string;
  durationSeconds?: number; // Optional timer
  temperature?: string; // e.g., "Fuego alto", "180°C"
  recommendation: string; // Chef's tip for beginners
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  difficulty: 'Fácil' | 'Media' | 'Difícil';
  prepTime: number; // minutes
  cookTime: number; // minutes
  imageTheme: string; // keywords for background/design context
  baseServings: number;
  ingredients: Ingredient[];
  steps: Step[];
}

export interface GameOption {
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface GameStep {
  id: number;
  prompt: string;
  options: GameOption[];
  timeLimit: number; // seconds
}

export interface GameRecipe {
  id: string;
  name: string;
  description: string;
  difficulty: 'Fácil' | 'Media' | 'Difícil';
  steps: GameStep[];
}

export const recipes: Recipe[] = [
  {
    id: 'carbonara',
    name: 'Pasta Carbonara Italiana Fácil',
    description: 'La auténtica receta romana. Sin nata, sin champiñones. Solo huevo, queso, pimienta y panceta. Aprende el secreto para lograr una salsa increíblemente cremosa sin arruinarla.',
    difficulty: 'Media',
    prepTime: 10,
    cookTime: 15,
    imageTheme: 'spaghetti carbonara',
    baseServings: 2,
    ingredients: [
      { name: 'Spaghetti de sémola', amount: 200, unit: 'g' },
      { name: 'Panceta ahumada o Guanciale en cubos', amount: 100, unit: 'g' },
      { name: 'Huevos grandes (1 entero + 2 yemas)', amount: 3, unit: 'uds' },
      { name: 'Queso Pecorino Romano o Parmesano rallado', amount: 60, unit: 'g' },
      { name: 'Pimienta negra molida (de preferencia recién molida)', amount: 1, unit: 'cucharadita' },
      { name: 'Sal gruesa (para el agua de la pasta)', amount: 1, unit: 'cucharada' }
    ],
    steps: [
      {
        stepNumber: 1,
        description: 'Pon a calentar abundante agua en una olla grande. Cuando comience a hervir con fuerza, añade la sal gruesa.',
        durationSeconds: 600,
        temperature: 'Fuego Alto',
        recommendation: 'El agua debe estar bien salada, "como el agua del mar". No le eches aceite al agua de la pasta; es un mito que evita que la salsa se adhiera a la pasta más tarde.'
      },
      {
        stepNumber: 2,
        description: 'Mientras el agua calienta, corta la panceta en tiras medianas. Ponla en una sartén fría a fuego medio-bajo sin añadir aceite adicional. Cocina hasta que esté dorada y crujiente.',
        durationSeconds: 300,
        temperature: 'Fuego Medio-Bajo',
        recommendation: 'Empezar con la sartén fría ayuda a que la grasa de la panceta se derrita despacio. Si usas fuego alto, la panceta se quemará por fuera y quedará chiclosa por dentro.'
      },
      {
        stepNumber: 3,
        description: 'En un bol mediano, bate el huevo entero y las dos yemas adicionales. Añade el queso rallado y abundante pimienta negra molida. Mezcla con un tenedor hasta formar una pasta espesa.',
        temperature: 'Sin Fuego (Temperatura Ambiente)',
        recommendation: 'Esta mezcla de huevo y queso se llama "carbocream". Debe quedar espesa y arenosa. La pimienta recién tostada o molida le da el toque picante y aromático auténtico.'
      },
      {
        stepNumber: 4,
        description: 'Añade los spaghetti al agua hirviendo. Cocínalos siguiendo las instrucciones del paquete, pero réstale 1 o 2 minutos para que queden "al dente" (firmes al morder). Guarda una taza de agua caliente de la pasta antes de colarla.',
        durationSeconds: 540,
        temperature: 'Fuego Medio-Alto',
        recommendation: '¡Nunca tires toda el agua de la pasta! El agua de cocción contiene almidón y es el ingrediente secreto indispensable para emulsionar la salsa y que quede cremosa.'
      },
      {
        stepNumber: 5,
        description: 'Apaga el fuego de la sartén con la panceta. Escurre la pasta y échala directamente en la sartén caliente. Remueve durante 30 segundos para que absorba la grasa. Deja templar la sartén unos instantes.',
        durationSeconds: 30,
        temperature: 'Apagado (Solo calor residual)',
        recommendation: 'Si la sartén está demasiado caliente, el huevo se cocinará inmediatamente al verterlo y obtendrás pasta con huevo revuelto. Necesitamos templar un poco antes del paso final.'
      },
      {
        stepNumber: 6,
        description: 'Vierte la mezcla de huevo y queso sobre la pasta en la sartén. Remueve enérgicamente de inmediato de forma circular. Añade 2 o 3 cucharadas del agua de cocción reservada para crear una emulsión sedosa y sirve caliente.',
        durationSeconds: 60,
        temperature: 'Fuera del Fuego (Calor de la pasta)',
        recommendation: '¡Remueve sin parar! El movimiento rápido emulsiona la grasa de la panceta, el queso, el huevo y el agua con almidón en una salsa increíblemente cremosa sin una sola gota de nata.'
      }
    ]
  },
  {
    id: 'hamburguesa',
    name: 'Hamburguesa Gourmet Casera',
    description: 'Olvídate de las hamburguesas secas e insípidas. Aprende el método de sellado para retener los jugos, la caramelización perfecta del pan y cómo derretir el queso como un profesional.',
    difficulty: 'Fácil',
    prepTime: 15,
    cookTime: 10,
    imageTheme: 'gourmet cheeseburger',
    baseServings: 2,
    ingredients: [
      { name: 'Carne picada de res (preferible mezcla aguja/pecho con 20% grasa)', amount: 320, unit: 'g' },
      { name: 'Pan brioche de hamburguesa', amount: 2, unit: 'uds' },
      { name: 'Queso Cheddar real en lonchas', amount: 4, unit: 'lonchas' },
      { name: 'Tiras de tocino ahumado', amount: 4, unit: 'uds' },
      { name: 'Mantequilla a temperatura ambiente', amount: 1, unit: 'cucharada' },
      { name: 'Cebolla caramelizada o lechuga y tomate', amount: 4, unit: 'cucharadas' },
      { name: 'Sal marina fina y pimienta negra', amount: 1, unit: 'al gusto' }
    ],
    steps: [
      {
        stepNumber: 1,
        description: 'Divide la carne en dos porciones de 160g. Forma dos bolas redondas con las manos con cuidado, sin amasar ni apretar demasiado. Luego aplánalas suavemente hasta formar discos que sean unos 2 cm más anchos que el pan.',
        temperature: 'Frío (Manejo con manos)',
        recommendation: 'Si manipulas o amasas mucho la carne de res, las proteínas se entrelazan demasiado y la hamburguesa quedará compacta y dura. Déjala suelta. Hacemos los discos más grandes porque al cocinarse encogerán.'
      },
      {
        stepNumber: 2,
        description: 'En una sartén de hierro o antiadherente a fuego medio, pon las tiras de tocino. Cocínalas dándoles la vuelta de vez en cuando hasta que suelten su grasa y queden bien crujientes. Retíralas a un plato con papel absorbente.',
        durationSeconds: 240,
        temperature: 'Fuego Medio',
        recommendation: 'El tocino debe hacerse lentamente en su propia grasa para quedar crujiente de manera uniforme. No limpies la sartén después de sacarlo, ¡esa grasa tiene todo el sabor!'
      },
      {
        stepNumber: 3,
        description: 'Corta los panes de hamburguesa por la mitad. Unta el interior con una fina capa de mantequilla. Colócalos boca abajo en la sartén caliente con la grasa del tocino y déjalos tostar hasta que tengan una costra dorada.',
        durationSeconds: 90,
        temperature: 'Fuego Medio',
        recommendation: 'Tostar el pan no es solo por sabor: la costra caramelizada actúa como un escudo protector, evitando que los jugos de la carne y las salsas humedezcan el pan y lo rompan.'
      },
      {
        stepNumber: 4,
        description: 'Sube el fuego al máximo. Espolvorea abundante sal y pimienta por la cara de arriba de los discos de carne. Coloca la carne en la sartén humeante (con la parte sazonada hacia abajo) y presiona ligeramente solo una vez. Cocina sin mover por 3 minutos. Añade sal y pimienta a la otra cara antes de voltear.',
        durationSeconds: 180,
        temperature: 'Fuego Alto (Muy Caliente)',
        recommendation: '¡NUNCA aplastes la hamburguesa con la espátula mientras se cocina! Si lo haces, exprimirás todos los jugos de la carne contra la sartén y quedará seca. Queremos sellar para crear la costra sabrosa.'
      },
      {
        stepNumber: 5,
        description: 'Dales la vuelta a las hamburguesas. Inmediatamente coloca dos lonchas de queso cheddar sobre cada una. Vierte una cucharadita de agua en un lateral libre de la sartén y cubre inmediatamente con una tapa o bol metálico durante 1 minuto.',
        durationSeconds: 60,
        temperature: 'Fuego Medio-Alto (Con vapor)',
        recommendation: 'El agua en contacto con la sartén ultra caliente genera vapor instantáneamente. Al taparlo, el vapor envuelve el queso cheddar y lo derrite a la perfección en menos de 45 segundos, fundiéndose sobre la carne.'
      },
      {
        stepNumber: 6,
        description: 'Retira la carne y déjala reposar en una tabla durante 1 o 2 minutos. Monta la hamburguesa colocando las salsas en el pan base, la lechuga/cebolla caramelizada, la carne jugosa con el queso derretido, el tocino crujiente y la tapa superior.',
        durationSeconds: 120,
        temperature: 'Reposo',
        recommendation: 'El reposo de la carne es fundamental: permite que los jugos internos (que se concentraron en el centro debido al calor) se redistribuyan por toda la carne. Si la cortas o la muerdes inmediatamente, todos los jugos saldrán de golpe.'
      }
    ]
  },
  {
    id: 'pizza',
    name: 'Pizza Margarita Sencilla en Sartén y Horno',
    description: '¿No tienes horno de leña? No hay problema. Te enseñamos el truco de la sartén y gratinado al horno para lograr una masa esponjosa por dentro, crujiente por fuera y con el queso en su punto ideal.',
    difficulty: 'Difícil',
    prepTime: 25,
    cookTime: 10,
    imageTheme: 'neapolitan pizza marguerita',
    baseServings: 2,
    ingredients: [
      { name: 'Harina de trigo de fuerza (o tipo 00)', amount: 250, unit: 'g' },
      { name: 'Agua templada (alrededor de 30°C)', amount: 160, unit: 'ml' },
      { name: 'Levadura seca de panadería', amount: 3, unit: 'g' },
      { name: 'Sal fina', amount: 6, unit: 'g' },
      { name: 'Tomate triturado natural o Passata italiana', amount: 120, unit: 'ml' },
      { name: 'Queso Mozzarella fresco (bien escurrido)', amount: 120, unit: 'g' },
      { name: 'Hojas de albahaca fresca y aceite de oliva', amount: 1, unit: 'al gusto' }
    ],
    steps: [
      {
        stepNumber: 1,
        description: 'Disuelve la levadura en el agua templada en un vaso. En un bol grande, mezcla la harina y la sal. Vierte el agua con levadura y mezcla con las manos hasta formar una masa pegajosa y tosca.',
        temperature: 'Agua Templada (~30°C)',
        recommendation: 'El agua debe estar tibia al tacto. Si está demasiado caliente (más de 45°C), matará la levadura y la masa nunca subirá. Si está fría, la fermentación tardará muchas horas.'
      },
      {
        stepNumber: 2,
        description: 'Pasa la masa a una encimera limpia sin harina adicional. Amasa estirando la masa hacia adelante y doblándola sobre sí misma durante 10 minutos. Debe quedar una bola lisa, suave y elástica que ya no se pega a las manos.',
        durationSeconds: 600,
        temperature: 'Temperatura Ambiente',
        recommendation: 'No caigas en la tentación de echar más harina para que no se pegue; eso alterará la hidratación de la masa y quedará pesada. Amasa con ritmo y verás cómo desarrolla el gluten solo.'
      },
      {
        stepNumber: 3,
        description: 'Coloca la masa en un bol pintado con una gota de aceite. Tápalo con un paño húmedo o film plástico y déjalo reposar en un lugar templado y sin corrientes de aire hasta que doble su tamaño (entre 1.5 y 2 horas).',
        durationSeconds: 5400,
        temperature: 'Lugar Templado (~24°C)',
        recommendation: 'Para acelerar el levado en días fríos, puedes meter el bol dentro del horno APAGADO con la luz del horno encendida. El calor de la bombilla genera el microclima perfecto.'
      },
      {
        stepNumber: 4,
        description: 'Enciende el gratinador (broil/máxima potencia) de tu horno. Divide la masa en dos porciones. Estira una bola usando las yemas de tus dedos empujando el aire desde el centro hacia los bordes. Deja el borde elevado.',
        durationSeconds: 300,
        temperature: 'Horno al Máximo (Precalentando)',
        recommendation: '¡Nunca uses rodillo de cocina! El rodillo revienta las burbujas de gas que la levadura creó en el borde de la masa. Estirar con las manos asegura bordes gruesos e inflados (cornicione).'
      },
      {
        stepNumber: 5,
        description: 'Pon una sartén grande apta para horno a fuego alto. Cuando esté muy caliente, coloca la masa estirada con cuidado. Se formarán burbujas al instante. Extiende una capa delgada de tomate, la mozzarella desmenuzada y unas hojas de albahaca.',
        durationSeconds: 120,
        temperature: 'Fuego Alto (En Sartén)',
        recommendation: 'Cocinar la base en sartén primero asegura una base ultra crujiente e imita el calor del suelo de un horno de piedra. Levanta el borde con una espátula para revisar que esté dorado con motas negras.'
      },
      {
        stepNumber: 6,
        description: 'Pasa la sartén directamente al estante superior del horno (bajo el gratinador muy caliente). Hornea hasta que el queso esté burbujeante y los bordes de la masa estén inflados y dorados. Retira con cuidado, echa albahaca fresca y aceite.',
        durationSeconds: 180,
        temperature: 'Horno al Máximo (Gratinador)',
        recommendation: 'La cocción en el horno será súper rápida (2-3 minutos). Vigílala por la ventana del horno; el queso puede pasar de perfectamente fundido a quemado en cuestión de segundos.'
      }
    ]
  }
];

export const gameRecipes: GameRecipe[] = [
  {
    id: 'juego_hamburguesa',
    name: 'Reto: Hamburguesa Gourmet Express',
    description: 'Cocina una hamburguesa jugosa con tocino crujiente y pan caramelizado. ¡Cuidado con pasarte de fuego o aplastar la carne!',
    difficulty: 'Fácil',
    steps: [
      {
        id: 1,
        prompt: 'Paso 1: ¿Cómo debes preparar la carne molida de res para formar las hamburguesas?',
        options: [
          {
            text: 'Amasar la carne con fuerza durante 5 minutos y agregar sal y huevo en la mezcla.',
            isCorrect: false,
            explanation: '¡Grave error! Amasar demasiado la carne activa el colágeno y la vuelve compacta y dura. Tampoco agregues huevo; ¡eso es para albóndigas!'
          },
          {
            text: 'Formar discos blandos suavemente sin amasar mucho, haciéndolos un poco más grandes que el pan, y sazonar solo con sal y pimienta por fuera.',
            isCorrect: true,
            explanation: '¡Excelente! Mantener la carne suelta la hace tierna y jugosa. Salar por fuera crea una costra deliciosa y conserva la humedad interna.'
          },
          {
            text: 'Licuar la carne con cebolla, ajo y aceite antes de asarla.',
            isCorrect: false,
            explanation: '¡No! Destruirás la textura de la carne y quedará con consistencia pastosa y desagradable.'
          },
          {
            text: 'Poner la carne congelada directo a la sartén sin darle forma.',
            isCorrect: false,
            explanation: 'Se quemará por fuera y quedará congelada y cruda en el centro. ¡Pésima idea!'
          }
        ],
        timeLimit: 15
      },
      {
        id: 2,
        prompt: 'Paso 2: Tienes las tiras de tocino crudas en la sartén. ¿Cómo enciendes el fuego?',
        options: [
          {
            text: 'Fuego al máximo para cocinarlo rápido en 45 segundos.',
            isCorrect: false,
            explanation: '¡El tocino se quemará y quedará amargo por fuera antes de que se cocine y suelte su grasa!'
          },
          {
            text: 'Fuego medio-bajo, permitiendo que la grasa se derrita despacio y el tocino se tueste en ella.',
            isCorrect: true,
            explanation: '¡Correcto! Cocinar el tocino despacio desde sartén fría derrite su grasa y lo deja increíblemente crujiente de forma homogénea.'
          },
          {
            text: 'Poner a hervir el tocino en agua primero.',
            isCorrect: false,
            explanation: 'El tocino hervido queda blando, gomoso y pierde su delicioso sabor crujiente.'
          },
          {
            text: 'Apagar el fuego y cocinarlo solo con el calor del sol.',
            isCorrect: false,
            explanation: 'El tocino quedará crudo e inseguro para comer.'
          }
        ],
        timeLimit: 12
      },
      {
        id: 3,
        prompt: 'Paso 3: Vas a tostar el pan en la sartén con la deliciosa grasa del tocino. ¿Cómo lo manejas?',
        options: [
          {
            text: 'Untar mantequilla, ponerlos boca abajo a fuego medio y vigilarlos sin quitarles la vista de encima.',
            isCorrect: true,
            explanation: '¡Perfecto! El pan se tuesta muy rápido (en menos de 90 segundos) y requiere vigilancia constante para no quemarse.'
          },
          {
            text: 'Poner los panes en la sartén e ir a responder mensajes al móvil.',
            isCorrect: false,
            explanation: '¡Alerta de humo! Te distraes un segundo y el pan brioche (rico en azúcar y mantequilla) se convierte en carbón.'
          },
          {
            text: 'Sumergir el pan completamente en aceite de freír hirviendo.',
            isCorrect: false,
            explanation: 'El pan absorberá todo el aceite y quedará como una esponja grasienta incomible.'
          },
          {
            text: 'Meter los panes secos al microondas por 4 minutos.',
            isCorrect: false,
            explanation: 'Saldrán calientes pero en 2 minutos se volverán duros e irrompibles como piedras.'
          }
        ],
        timeLimit: 12
      },
      {
        id: 4,
        prompt: 'Paso 4: ¡La carne está sellándose en la sartén muy caliente! ¿Qué haces mientras se cocina?',
        options: [
          {
            text: 'Aplastar la hamburguesa con fuerza con la espátula para exprimir el jugo rojo.',
            isCorrect: false,
            explanation: '¡No lo hagas! Ese "jugo" es la humedad y sabor de la carne. Si la aplastas, la dejas seca e insípida. ¡El pecado del chef!'
          },
          {
            text: 'Dejarla quieta a fuego alto sin moverla durante 3 minutos para formar la costra dorada antes de darle la vuelta.',
            isCorrect: true,
            explanation: '¡Soberbio! Darle su tiempo sin moverla permite que ocurra la Reacción de Maillard, creando una costra sabrosa y sellando los jugos.'
          },
          {
            text: 'Echarle medio vaso de agua a la sartén caliente para acelerar la cocción.',
            isCorrect: false,
            explanation: '¡Peligro! El agua explotará con la grasa caliente y hervirá la carne en lugar de sellarla, arruinando la hamburguesa.'
          },
          {
            text: 'Darle la vuelta cada 5 segundos para que se cocine uniforme.',
            isCorrect: false,
            explanation: 'No lograrás acumular calor en la superficie y no se formará la deliciosa costra caramelizada.'
          }
        ],
        timeLimit: 15
      },
      {
        id: 5,
        prompt: 'Paso 5: Has volteado la carne y puesto las lonchas de queso cheddar. ¿Cómo consigues fundirlo al instante sin sobrecocer la carne?',
        options: [
          {
            text: 'Darle la vuelta a la carne de nuevo dejando el queso directamente sobre la plancha caliente.',
            isCorrect: false,
            explanation: '¡Qué desastre! El queso cheddar se pegará a la sartén, se quemará y olerá a plástico quemado.'
          },
          {
            text: 'Echar una cucharadita de agua en un lateral de la sartén y taparla inmediatamente por 45 segundos.',
            isCorrect: true,
            explanation: '¡Esa es la técnica! El agua crea vapor caliente que queda atrapado bajo la tapa, fundiendo el queso sobre la carne en segundos.'
          },
          {
            text: 'Usar un soplete de fontanero directamente sobre el queso.',
            isCorrect: false,
            explanation: 'Aunque derrite, puede quemar el queso con sabor a gas y es extremadamente peligroso para un principiante.'
          },
          {
            text: 'Apagar la sartén y soplar fuerte sobre el queso para enfriar la carne.',
            isCorrect: false,
            explanation: 'El queso no se derretirá y solo enfriarás la comida.'
          }
        ],
        timeLimit: 12
      }
    ]
  },
  {
    id: 'juego_carbonara',
    name: 'Reto: La Carbonara del Chef',
    description: 'Consigue la textura perfecta para la crema de yema y queso sin cuajar el huevo. ¡Cuidado con el calor de la sartén!',
    difficulty: 'Media',
    steps: [
      {
        id: 1,
        prompt: 'Paso 1: El agua de la pasta está calentándose en la olla. ¿En qué momento agregamos la sal?',
        options: [
          {
            text: 'En el agua fría antes de encender el fuego.',
            isCorrect: false,
            explanation: 'El agua salada tarda un poco más en alcanzar el punto de ebullición. Es mejor esperar al hervor.'
          },
          {
            text: 'Cuando el agua hierva a borbotones, justo antes de echar la pasta.',
            isCorrect: true,
            explanation: '¡Perfecto! La sal se disuelve inmediatamente en agua hirviendo y la pasta la absorbe uniformemente desde el principio.'
          },
          {
            text: 'Una vez colada la pasta, espolvoreándole sal fina en seco.',
            isCorrect: false,
            explanation: 'La sal no se integrará bien en la masa y la pasta quedará salada por partes y desabrida por dentro.'
          },
          {
            text: 'No echar sal, sino cubitos de caldo de verduras y aceite.',
            isCorrect: false,
            explanation: 'Eso alterará por completo el sabor neutro de la pasta y el aceite impedirá que la salsa carbonara se pegue.'
          }
        ],
        timeLimit: 15
      },
      {
        id: 2,
        prompt: 'Paso 2: Vas a dorar la panceta cortada en cubitos. ¿Qué grasa añades a la sartén?',
        options: [
          {
            text: 'Un buen chorro de aceite de oliva virgen extra y una cucharada de mantequilla.',
            isCorrect: false,
            explanation: '¡Demasiada grasa! La panceta ya tiene mucha grasa natural. Si agregas más aceite, el plato quedará excesivamente pesado y grasoso.'
          },
          {
            text: 'Absolutamente nada. Ponemos la panceta en seco en una sartén fría y encendemos a fuego medio-bajo.',
            isCorrect: true,
            explanation: '¡Excelente! Al calentarse despacio en seco, la panceta suelta su propia grasa y se fríe en ella, quedando perfectamente crujiente.'
          },
          {
            text: 'Manteca de cerdo para darle más sabor.',
            isCorrect: false,
            explanation: 'Innecesario y poco saludable, la grasa propia de la panceta es suficiente y deliciosa.'
          },
          {
            text: 'Un vaso de agua para hervir la panceta.',
            isCorrect: false,
            explanation: 'El tocino hervido es blando y no desarrolla los sabores tostados de la fritura.'
          }
        ],
        timeLimit: 12
      },
      {
        id: 3,
        prompt: 'Paso 3: Tienes que hacer la salsa de huevo tradicional (la carbocream). ¿Qué ingredientes mezclas en el bol?',
        options: [
          {
            text: 'Yemas de huevo, queso rallado Pecorino/Parmesano y pimienta negra molida hasta lograr una pasta espesa.',
            isCorrect: true,
            explanation: '¡Totalmente correcto! Esta es la base tradicional romana. El queso y el huevo forman una crema densa lista para ser emulsionada.'
          },
          {
            text: 'Huevo entero, crema de leche (nata), mantequilla y una pizca de nuez moscada.',
            isCorrect: false,
            explanation: '¡SACRILEGIO! La carbonara tradicional italiana NO lleva crema de leche (nata). La cremosidad se logra emulsionando huevo y queso con el agua de la pasta.'
          },
          {
            text: 'Huevo batido con maicena y leche tibia para espesar.',
            isCorrect: false,
            explanation: 'Eso creará una consistencia de salsa bechamel o natilla, arruinando el perfil de sabor de la carbonara.'
          },
          {
            text: 'Claras de huevo a punto de nieve con queso crema.',
            isCorrect: false,
            explanation: 'La carbonara quedará esponjosa como un merengue salado. Textura totalmente incorrecta.'
          }
        ],
        timeLimit: 15
      },
      {
        id: 4,
        prompt: 'Paso 4: Has colado la pasta para servirla. ¿Qué debes hacer con el agua que queda en la olla?',
        options: [
          {
            text: 'Tirarla toda por el fregadero e inmediatamente lavar la pasta con agua fría.',
            isCorrect: false,
            explanation: '¡Error catastrófico! Lavar la pasta quita el almidón superficial, impidiendo que la salsa se adhiera. Además, ¡necesitas ese agua caliente!'
          },
          {
            text: 'Guardar al menos una taza de agua de cocción caliente y colar el resto.',
            isCorrect: true,
            explanation: '¡Brillante! El agua caliente rica en almidón es la llave mágica para disolver la pasta de huevo y queso y transformarla en crema sedosa.'
          },
          {
            text: 'Hervir el agua de nuevo para hacer una sopa.',
            isCorrect: false,
            explanation: 'No ayuda en la carbonara.'
          },
          {
            text: 'Beberla caliente para probar el punto de sal.',
            isCorrect: false,
            explanation: 'No es necesario y te quemarás la lengua.'
          }
        ],
        timeLimit: 12
      },
      {
        id: 5,
        prompt: 'Paso 5: ¡EL MOMENTO DEFINITIVO! La pasta caliente está en la sartén junto con la panceta. ¿Cómo incorporas la mezcla de huevo?',
        options: [
          {
            text: 'Con la sartén al fuego máximo, echar el huevo y remover hasta que se cuaje como huevos revueltos.',
            isCorrect: false,
            explanation: '¡Tragedia culinaria! El huevo cuajará en grumos secos y perderás la cremosidad. La cocina se llenará de olor a tortilla de pasta.'
          },
          {
            text: 'Apagar el fuego por completo, retirar la sartén del calor, añadir el huevo y remover enérgicamente añadiendo cucharadas de agua de la pasta reservada.',
            isCorrect: true,
            explanation: '¡Eres un maestro! El calor residual de la pasta y la sartén (alrededor de 65°C) es suficiente para pasteurizar el huevo y fundir el queso sin cuajarlo en grumos.'
          },
          {
            text: 'Echar el huevo en el plato frío y meterlo al microondas 3 minutos.',
            isCorrect: false,
            explanation: 'Se secará por los bordes y el centro quedará crudo. Textura y presentación arruinadas.'
          },
          {
            text: 'Echar hielo a la sartén antes del huevo para que no se cocine nada.',
            isCorrect: false,
            explanation: 'La pasta quedará helada, grasosa y con huevo totalmente crudo y líquido.'
          }
        ],
        timeLimit: 15
      }
    ]
  }
];
