export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  fechaISO: string;
}

export interface CartaPublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

export const MAX_CARTA_LENGTH = 500;
const MAX_CARTAS_MEMORIA = 30;

type PlantillaSanta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},

¡Ho, ho, ho! Qué alegría tan grande nos dio recibir tu carta desde ${ciudad}. Esta mañana, mientras nevaba suavemente sobre el taller, los elfos me la entregaron junto a una taza de chocolate caliente, y la leí con una sonrisa enorme.

Muchas gracias por tomarte el tiempo de escribirme y compartir tus deseos conmigo. Rodolfo ya está lustrando su nariz roja y revisando las riendas del trineo para que nuestro viaje hacia ${ciudad} sea mágico y puntual.

Sigue llenando tus días de bondad, curiosidad y cariño. ¡Nos vemos muy pronto bajo las estrellas de Nochebuena!

Con todo mi cariño,`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre},

¡Saludos nevados hasta ${ciudad}! Acabo de guardar tu carta en mi gran libro dorado de correspondencia especial. Te agradezco muchísimo por tus palabras tan sinceras y por mantener vivo el espíritu de la Navidad.

Aquí en el taller no paramos: los elfos están envolviendo paquetes con cintas doradas y cantando villancicos, mientras Rodolfo practica sus mejores vuelos de prueba guiando al trineo sobre las montañas heladas.

Recuerda siempre cuidar de quienes te rodean y creer en la magia de los pequeños gestos. Muy pronto pasaré volando por los cielos de ${ciudad}.

Un abrazo gigante lleno de magia navideña,`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}!

Cuando llegó tu carta desde ${ciudad}, hasta los cascabeles del trineo sonaron de emoción. Muchas gracias por escribirme con tanto cariño; cada mensaje que recibo hace que las luces del árbol del Polo Norte brillen un poco más fuerte.

Los elfos ya están al tanto de tu carta y me pidieron que te mande un saludo muy especial desde la carpintería de juguetes. Rodolfo también escuchó tu nombre y movió sus orejas contento, listo para iluminar la ruta hasta ${ciudad} en cuanto llegue la gran noche.

Disfruta mucho estas fiestas junto a tus seres queridos y nunca dejes de soñar en grande.

Con afecto festivo,`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre} de ${ciudad},

¡Ho, ho, ho! Tu carta acaba de aterrizar en mi escritorio cubierta de un poquito de escarcha mágica. Muchas gracias por haberme escrito y por hacerme parte de tus ilusiones de este año.

Los elfos ordenaron el correo de hoy por orden de cariño, ¡y la tuya quedó entre las primeras! Ahora mismo estamos preparando el trineo, cargando sacos de buenos deseos y asegurándonos de que Rodolfo tenga suficiente energía (y zanahorias mágicas) para guiar todo el camino hacia ${ciudad}.

Te deseo una Navidad cálida, luminosa y llena de momentos inolvidables.

Tu amigo de siempre,`,

  ({ nombre, ciudad }) =>
    `Mi querido/a ${nombre},

¡Qué hermoso detalle recibir noticias tuyas desde ${ciudad}! Leí tu carta junto a la chimenea del Polo Norte y quiero darte las gracias de todo corazón por escribirme.

En el taller todo marcha sobre ruedas: los elfos trabajan con entusiasmo entre virutas de madera y papel de regalo, mientras el trineo brilla recién encerado esperando la señal de Rodolfo para despegar rumbo a ${ciudad}.

Mantén siempre esa alegría y generosidad que hacen tan especial esta época del año. ¡La magia de la Navidad siempre encuentra el camino!

Con cariño y mejores deseos,`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus en español.
 *
 * Esta función está aislada intencionalmente para que pueda reemplazarse
 * fácilmente en el futuro por una llamada a un modelo de IA generativa
 * manteniendo la misma firma de entrada y salida.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice] ?? PLANTILLAS_SANTA[0];
  return plantilla({ nombre, ciudad, carta });
}

declare global {
  var __santaCartasStore: CartaRegistro[] | undefined;
}

function getStore(): CartaRegistro[] {
  if (!globalThis.__santaCartasStore) {
    globalThis.__santaCartasStore = [];
  }
  return globalThis.__santaCartasStore;
}

export function guardarCarta(
  input: CartaInput,
  respuesta: string
): CartaRegistro {
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    fechaISO: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);
  if (store.length > MAX_CARTAS_MEMORIA) {
    store.length = MAX_CARTAS_MEMORIA;
  }

  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}
