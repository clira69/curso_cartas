import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { guardarCartaFirestore } from "@/lib/firestore";
import { MAX_CARTA_LENGTH } from "@/lib/santa";

const SANTA_MODEL = "gemini-3.8-flash";

const ai = new GoogleGenAI({
  vertexai: true,
  project: "gdp-event-emijhk",
  location: "global",
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { error: "Formato de datos inválido." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return NextResponse.json(
      { error: "Los campos nombre, ciudad y carta son obligatorios." },
      { status: 400 }
    );
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actual: ${cartaLimpia.length}).`,
      },
      { status: 400 }
    );
  }

  let respuesta: string | undefined;
  try {
    const aiResponse = await ai.models.generateContent({
      model: SANTA_MODEL,
      contents: `Remitente: ${nombreLimpio}\nCiudad: ${ciudadLimpia}\nCarta para Santa:\n${cartaLimpia}`,
      config: {
        systemInstruction:
          "Eres Santa Claus escribiendo una postal de respuesta desde el Polo Norte en español. " +
          "Responde como un santa gruñón pero bonachón, encuentra toda petición muy costosa y ofrece alternativas mas económicas, siempre con sentido del humor, usando el nombre y la ciudad del remitente, " +
          "respondiendo de forma personalizada a lo que escribió en su carta, mencionando a los elfos, " +
          "a Rodolfo o al trineo. Mantén la respuesta entre 2 y 4 párrafos breves y NO incluyas la firma final 'Santa Claus, Polo Norte' porque ya aparece impresa al pie de la postal.",
      },
    });

    respuesta = aiResponse.text?.trim();
  } catch (err) {
    console.error("Error generando respuesta con @google/genai:", err);
    return NextResponse.json(
      {
        error:
          "No se pudo conectar con el taller de Santa en Vertex AI. Inténtalo nuevamente en unos momentos.",
      },
      { status: 502 }
    );
  }

  if (!respuesta) {
    return NextResponse.json(
      { error: "Santa no pudo redactar una respuesta en este momento." },
      { status: 502 }
    );
  }

  let id: string | undefined;
  let createdAt: string | undefined;

  try {
    const guardada = await guardarCartaFirestore({
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
      respuesta,
    });
    id = guardada.id;
    createdAt = guardada.createdAt;
  } catch (firestoreError) {
    console.error("Error al guardar carta en Firestore:", firestoreError);
  }

  return NextResponse.json(
    {
      respuesta,
      ...(id ? { id } : {}),
      ...(createdAt ? { createdAt } : {}),
    },
    { status: 201 }
  );
}
