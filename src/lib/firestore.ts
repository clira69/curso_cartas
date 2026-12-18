import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";
import type { CartaPublica } from "@/lib/santa";

const COLECCION_CARTAS = "cartas";
const DEFAULT_PROJECT_ID = "gdp-event-emijhk";

declare global {
  var __santaFirestore: Firestore | undefined;
}

function getFirestoreClient(): Firestore {
  if (!globalThis.__santaFirestore) {
    globalThis.__santaFirestore = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT ?? DEFAULT_PROJECT_ID,
    });
  }
  return globalThis.__santaFirestore;
}

export interface GuardarCartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

/**
 * Guarda una carta y su respuesta en Cloud Firestore (colección `cartas`)
 * usando Application Default Credentials (ADC) y timestamp del servidor.
 */
export async function guardarCartaFirestore({
  nombre,
  ciudad,
  carta,
  respuesta,
}: GuardarCartaFirestoreInput): Promise<CartaPublica> {
  const db = getFirestoreClient();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre,
    ciudad,
    carta,
    respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });

  return {
    id: docRef.id,
    nombre,
    ciudad,
    respuesta,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Obtiene las cartas más recientes ordenadas por `createdAt` descendente,
 * proyectando únicamente los campos públicos solicitados.
 */
export async function obtenerCartasFirestore(
  limite = 20
): Promise<CartaPublica[]> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    const rawCreatedAt = data.createdAt;
    let createdAt = "";

    if (rawCreatedAt instanceof Timestamp) {
      createdAt = rawCreatedAt.toDate().toISOString();
    } else if (rawCreatedAt && typeof rawCreatedAt.toDate === "function") {
      createdAt = (rawCreatedAt.toDate() as Date).toISOString();
    } else if (typeof rawCreatedAt === "string") {
      createdAt = rawCreatedAt;
    }

    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt,
    };
  });
}
