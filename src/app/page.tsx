"use client";

import { useEffect, useState, FormEvent, CSSProperties } from "react";
import { MAX_CARTA_LENGTH, type CartaPublica } from "@/lib/santa";

type TabActiva = "postal" | "recientes";

interface PostalVista extends CartaPublica {
  carta?: string;
}

interface SugerenciaChip {
  etiqueta: string;
  texto: string;
}

interface CopoNieve {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
  soloDesktop?: boolean;
}

const COPOS_NIEVE: CopoNieve[] = [
  { id: 1, left: "5%", size: 5, duration: "13s", delay: "-2s", opacity: 0.45, drift: "14px" },
  { id: 2, left: "14%", size: 7, duration: "17s", delay: "-8s", opacity: 0.35, drift: "-18px" },
  { id: 3, left: "23%", size: 4, duration: "12s", delay: "-5s", opacity: 0.5, drift: "12px", soloDesktop: true },
  { id: 4, left: "32%", size: 6, duration: "19s", delay: "-11s", opacity: 0.4, drift: "-12px" },
  { id: 5, left: "41%", size: 5, duration: "15s", delay: "-3s", opacity: 0.45, drift: "20px", soloDesktop: true },
  { id: 6, left: "50%", size: 7, duration: "21s", delay: "-14s", opacity: 0.35, drift: "-15px" },
  { id: 7, left: "59%", size: 4, duration: "14s", delay: "-7s", opacity: 0.5, drift: "10px", soloDesktop: true },
  { id: 8, left: "68%", size: 6, duration: "16s", delay: "-1s", opacity: 0.4, drift: "-20px" },
  { id: 9, left: "77%", size: 5, duration: "18s", delay: "-9s", opacity: 0.45, drift: "15px", soloDesktop: true },
  { id: 10, left: "86%", size: 7, duration: "20s", delay: "-6s", opacity: 0.38, drift: "-14px" },
  { id: 11, left: "94%", size: 4, duration: "13s", delay: "-12s", opacity: 0.48, drift: "12px" },
  { id: 12, left: "10%", size: 5, duration: "22s", delay: "-16s", opacity: 0.35, drift: "18px", soloDesktop: true },
  { id: 13, left: "46%", size: 6, duration: "16s", delay: "-4s", opacity: 0.4, drift: "-10px", soloDesktop: true },
  { id: 14, left: "82%", size: 5, duration: "15s", delay: "-10s", opacity: 0.42, drift: "16px", soloDesktop: true },
];

const SUGERENCIAS_RAPIDAS: SugerenciaChip[] = [
  {
    etiqueta: "Deseo familiar",
    texto:
      "Querido Santa, este año quiero pedir mucha salud, alegría y momentos unidos para toda mi familia.",
  },
  {
    etiqueta: "Saludo a Rodolfo",
    texto:
      "¡Hola Santa! Espero que tú, los elfos y Rodolfo estén listos para volar en el trineo. ¡Les dejaremos galletas!",
  },
  {
    etiqueta: "Agradecer el año",
    texto:
      "Querido Santa, más que pedir regalos quiero darte las gracias por todo lo bueno que viví este año y por la magia de la Navidad.",
  },
  {
    etiqueta: "Regalo especial",
    texto:
      "Querido Santa, me porté muy bien este año y me haría mucha ilusión recibir una sorpresa especial bajo el árbol.",
  },
];

function formatearFecha(fechaISO: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(fechaISO));
  } catch {
    return "";
  }
}

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");

  const [postalActual, setPostalActual] = useState<PostalVista | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaPublica[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  useEffect(() => {
    let activo = true;

    async function cargarInicial() {
      try {
        const res = await fetch("/api/cartas", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaPublica[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Ignoramos fallos silenciosos en la carga inicial
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    void cargarInicial();
    return () => {
      activo = false;
    };
  }, []);

  function aplicarSugerencia(textoSugerencia: string) {
    setError(null);
    setCarta((prev) => {
      const base = prev.trim();
      if (!base) {
        return textoSugerencia.slice(0, MAX_CARTA_LENGTH);
      }
      const combinado = `${base} ${textoSugerencia}`;
      return combinado.slice(0, MAX_CARTA_LENGTH);
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta antes de enviarla."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(`Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        id?: string;
        createdAt?: string;
        error?: string;
      };

      const respuestaTexto = data.respuesta;

      if (!res.ok || !respuestaTexto) {
        setError(
          data.error ?? "No se pudo entregar tu carta. Inténtalo nuevamente."
        );
        return;
      }

      const nuevaCarta: CartaPublica = {
        id: data.id ?? crypto.randomUUID(),
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        respuesta: respuestaTexto,
        createdAt: data.createdAt ?? new Date().toISOString(),
      };

      setPostalActual({ ...nuevaCarta, carta: cartaLimpia });
      setCartasRecientes((prev) => [nuevaCarta, ...prev].slice(0, 20));
      setCarta("");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta otra vez."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden text-[#241710]">
      {/* Capa sutil de nieve cayendo en el fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {COPOS_NIEVE.map((copo) => (
          <span
            key={copo.id}
            className={`snowflake ${copo.soloDesktop ? "hidden sm:block" : ""}`}
            style={
              {
                left: copo.left,
                width: `${copo.size}px`,
                height: `${copo.size}px`,
                animationDuration: copo.duration,
                animationDelay: copo.delay,
                "--snow-opacity": copo.opacity,
                "--snow-drift": copo.drift,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Encabezado festivo */}
      <header className="relative z-10 border-b border-[#c8ae82]/80 bg-[#fdf8ec]/90 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#7f1d1d]">
              Oficina Postal del Polo Norte
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-[#241710] sm:text-4xl">
              La Correspondencia de Santa
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#4f3929]">
            Escribe tus deseos y mensajes navideños sobre papel de carta.
            Nuestros elfos los llevarán al Polo Norte para enviarte una postal
            real de vuelta.
          </p>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-10">
        {/* Panel izquierdo: Formulario */}
        <section aria-labelledby="titulo-formulario" className="lg:col-span-5">
          <div className="rounded-2xl border border-[#c8ae82] bg-[#fdf8ec]/95 p-6 shadow-md shadow-[#241710]/10 sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-[#e5d4b3] pb-4">
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-serif text-2xl font-bold text-[#14452f]"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-0.5 text-sm text-[#5a4231]">
                  Todos los campos son necesarios para el envío.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c8ae82] bg-[#f7ebd2] text-xl"
              >
                ✉️
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-[#241710]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía Martínez"
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#c8ae82] bg-[#fffdf8] px-4 py-2.5 text-base text-[#241710] placeholder-[#8c735d] shadow-xs transition focus:border-[#7f1d1d] focus:outline-none focus:ring-2 focus:ring-[#b4832c]/35"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-[#241710]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Santiago, Madrid, Bogotá..."
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#c8ae82] bg-[#fffdf8] px-4 py-2.5 text-base text-[#241710] placeholder-[#8c735d] shadow-xs transition focus:border-[#7f1d1d] focus:outline-none focus:ring-2 focus:ring-[#b4832c]/35"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#241710]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold ${
                      carta.length >= MAX_CARTA_LENGTH
                        ? "text-[#7f1d1d]"
                        : "text-[#5a4231]"
                    }`}
                  >
                    {carta.length} / {MAX_CARTA_LENGTH}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  maxLength={MAX_CARTA_LENGTH}
                  placeholder="Cuéntale a Santa cómo estuvo tu año y qué deseos tienes para esta Navidad..."
                  required
                  className="w-full resize-y rounded-xl border border-[#c8ae82] bg-[#fffdf8] px-4 py-3 text-base leading-relaxed text-[#241710] placeholder-[#8c735d] shadow-xs transition focus:border-[#7f1d1d] focus:outline-none focus:ring-2 focus:ring-[#b4832c]/35"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#5a4231]">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((chip) => (
                    <button
                      key={chip.etiqueta}
                      type="button"
                      onClick={() => aplicarSugerencia(chip.texto)}
                      className="rounded-full border border-[#c8ae82] bg-[#f7ebd2] px-3 py-1.5 text-xs font-semibold text-[#3b281a] transition hover:border-[#14452f] hover:bg-[#e8f1eb] hover:text-[#14452f] focus:outline-none focus:ring-2 focus:ring-[#b4832c]/40"
                    >
                      + {chip.etiqueta}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#b91c1c]/40 bg-[#fef2f2] px-4 py-3 text-sm font-semibold text-[#7f1d1d]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b4832c]/60 bg-[#7f1d1d] px-5 py-3.5 text-base font-semibold text-[#fdf8ec] shadow-sm transition hover:bg-[#6b1414] focus:outline-none focus:ring-2 focus:ring-[#b4832c] focus:ring-offset-2 focus:ring-offset-[#fdf8ec] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {enviando ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#fdf8ec] border-t-transparent"
                    />
                    Enviando al Polo Norte...
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🛷</span>
                    Enviar carta al Polo Norte
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Panel derecho: Buzón postal navideño */}
        <section aria-labelledby="titulo-buzon" className="lg:col-span-7">
          <div className="flex h-full flex-col rounded-2xl border border-[#c8ae82] bg-[#fdf8ec]/95 shadow-md shadow-[#241710]/10">
            {/* Barra superior del buzón con pestañas */}
            <div className="flex flex-col gap-3 border-b border-[#e5d4b3] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="text-2xl">
                  📮
                </span>
                <h2
                  id="titulo-buzon"
                  className="font-serif text-xl font-bold text-[#241710]"
                >
                  Buzón Postal Navideño
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Secciones del buzón"
                className="inline-flex rounded-xl border border-[#d6be96] bg-[#efe1c4] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    tabActiva === "postal"
                      ? "bg-[#7f1d1d] text-[#fdf8ec] shadow-xs"
                      : "text-[#4f3929] hover:text-[#241710]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    tabActiva === "recientes"
                      ? "bg-[#14452f] text-[#fdf8ec] shadow-xs"
                      : "text-[#4f3929] hover:text-[#241710]"
                  }`}
                >
                  Cartas recientes
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs ${
                      tabActiva === "recientes"
                        ? "bg-[#d4af37]/30 text-[#fdf8ec]"
                        : "bg-[#dcc6a0] text-[#241710]"
                    }`}
                  >
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Cuerpo del buzón */}
            <div className="flex-1 p-6 sm:p-7">
              {tabActiva === "postal" ? (
                enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c8ae82] bg-[#f7ebd2]/70 p-8 text-center">
                    <div
                      aria-hidden="true"
                      className="mb-4 flex h-16 w-16 animate-bounce items-center justify-center rounded-full border-2 border-[#b4832c] bg-[#fdf8ec] text-3xl"
                    >
                      🧝
                    </div>
                    <p className="font-serif text-xl font-bold text-[#7f1d1d]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#4f3929]">
                      Nuestro trineo expreso cruza los cielos nevados rumbo al
                      taller del Polo Norte.
                    </p>
                  </div>
                ) : postalActual ? (
                  /* Postal real de respuesta de Santa con borde dentado de sello postal */
                  <article className="postcard-stamp-edge rounded-sm">
                    <div className="postcard-airmail-rim rounded-xs">
                      <div className="relative rounded-xs border border-[#c8ae82] bg-[#fdf8ec] p-5 sm:p-8">
                        {/* Cabecera de la postal con sello y matasellos */}
                        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#c8ae82] pb-5">
                          <div>
                            <span className="inline-block rounded-sm border border-[#14452f]/30 bg-[#e8f1eb] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#14452f]">
                              Correo Aéreo • Polo Norte
                            </span>
                            <p className="mt-3 text-sm font-semibold text-[#5a4231]">
                              Destinatario:{" "}
                              <span className="font-serif text-base font-bold text-[#241710]">
                                {postalActual.nombre}
                              </span>
                            </p>
                            <p className="text-xs font-medium uppercase tracking-wider text-[#7a5d43]">
                              {postalActual.ciudad}
                            </p>
                          </div>

                          {/* Sello postal navideño dentado */}
                          <div className="flex items-center gap-3">
                            <div
                              aria-hidden="true"
                              className="hidden h-14 w-14 flex-col items-center justify-center rounded-full border border-dashed border-[#7f1d1d]/55 text-center text-[9px] font-bold uppercase leading-tight tracking-wider text-[#7f1d1d]/75 sm:flex"
                            >
                              <span>Polo</span>
                              <span>Norte</span>
                              <span>24 Dic</span>
                            </div>
                            <div className="flex flex-col items-center justify-center rounded-xs border-2 border-dotted border-[#b4832c] bg-[#7f1d1d] px-3.5 py-2 text-center text-[#fdf8ec] shadow-xs">
                              <span aria-hidden="true" className="text-2xl">
                                🎅
                              </span>
                              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#f5d98e]">
                                Polo Norte
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Mensaje manuscrito de Santa */}
                        <div className="font-handwriting whitespace-pre-line text-[17px] leading-[1.8] text-[#241710] sm:text-[19px]">
                          {postalActual.respuesta}
                        </div>

                        {/* Firma manuscrita oficial */}
                        <div className="mt-6 flex flex-col items-end border-t border-[#e5d4b3] pt-4">
                          <p className="font-handwriting text-xl font-bold text-[#7f1d1d] sm:text-2xl">
                            Santa Claus, Polo Norte
                          </p>
                          <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9b7124]">
                            ✦ Sello Oficial del Taller ✦
                          </span>
                        </div>

                        {/* Recuerdo de la carta original (si está disponible en la sesión) */}
                        {postalActual.carta && (
                          <div className="mt-6 rounded-lg border border-[#dcc6a0] bg-[#f6ead3]/80 p-4 text-xs text-[#4f3929]">
                            <p className="font-bold uppercase tracking-wider text-[#6e5038]">
                              Tu carta enviada:
                            </p>
                            <p className="mt-1 italic leading-relaxed text-[#241710]">
                              “{postalActual.carta}”
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c8ae82] bg-[#f7ebd2]/70 p-8 text-center">
                    <span aria-hidden="true" className="mb-3 text-4xl">
                      🎄
                    </span>
                    <h3 className="font-serif text-xl font-bold text-[#241710]">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4f3929]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <strong className="text-[#7f1d1d]">
                        “Enviar carta al Polo Norte”
                      </strong>{" "}
                      para recibir la postal manuscrita de Santa Claus.
                    </p>
                  </div>
                )
              ) : (
                /* Pestaña Cartas recientes */
                <div className="space-y-4">
                  {cargandoRecientes ? (
                    <p className="py-12 text-center text-sm text-[#5a4231]">
                      Abriendo el saco de correspondencia...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c8ae82] bg-[#f7ebd2]/70 p-8 text-center">
                      <span aria-hidden="true" className="mb-3 text-3xl">
                        ❄️
                      </span>
                      <p className="font-serif text-lg font-bold text-[#241710]">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1 text-sm text-[#4f3929]">
                        ¡Sé la primera persona en escribirle a Santa hoy!
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#d6be96] bg-[#f8eedb] p-4 transition hover:border-[#b4832c]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[#241710]">
                                {item.nombre}
                              </span>
                              <span className="rounded-full border border-[#c8ae82] bg-[#fdf8ec] px-2.5 py-0.5 text-xs font-semibold text-[#14452f]">
                                {item.ciudad}
                              </span>
                            </div>
                            <time className="text-xs font-medium text-[#5a4231]">
                              {formatearFecha(item.createdAt)}
                            </time>
                          </div>

                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#241710]">
                            {item.respuesta}
                          </p>

                          <div className="mt-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                setPostalActual(item);
                                setTabActiva("postal");
                              }}
                              className="text-xs font-bold text-[#7f1d1d] underline-offset-4 hover:text-[#14452f] hover:underline"
                            >
                              Ver postal de Santa →
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
