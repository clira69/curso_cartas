import { NextResponse } from "next/server";
import { obtenerCartasFirestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cartas = await obtenerCartasFirestore(20);
    return NextResponse.json({ cartas });
  } catch (error) {
    console.error("Error al consultar cartas en Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las cartas recientes.", cartas: [] },
      { status: 500 }
    );
  }
}
