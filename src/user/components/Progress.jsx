import React from 'react'
import ProgressBar from "./ProgressBar";

function Progress({
  completadas,
  total,
  mostrarTexto = true,
  texto = "lugares visitados",
  mostrarTitulo = true,
  titulo = "Recorrido",
  colorTexto,
  tamanoTexto
}) {
  return (
       <div >
              <div className="flex gap-20 ">
                {mostrarTitulo && <p className="text-texto font-bold ">{titulo}</p>}
                <p className={`text-${colorTexto} font-normal text-${tamanoTexto}`}>
                  {completadas} de {total} lugares {texto}
                </p>
              </div>
              {/* Barra de progreo */}
              <div className="mt-1">
                <ProgressBar value={completadas} total={total} tamano="grande" />
              </div>
              {mostrarTexto && (
                total - completadas === 0 ? (
                  <p className="font-light text-texto mt-3 text-sm text-center">
                    Felicidades completaste el reto ve a{" "}
                    <span className="text-primary font-semibold">BiCitas</span> y
                    reclama tu premio
                  </p>
                ) : (
                  <p className="font-light text-texto mt-3 text-sm">
                    Visita{" "}
                    <span className="font-semibold">
                      {" "}
                      {total - completadas}{" "}
                      {total - completadas === 1 ? "lugar" : "lugares"} más
                    </span>{" "}
                    y obten una promo en
                    <span className="text-primary font-semibold "> BiCitas</span>
                  </p>
                )
              )}
            </div>
  )
}

export default Progress