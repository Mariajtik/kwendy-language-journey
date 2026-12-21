/**
 * proverbios.ts — Provérbios Ovimbundu com tradução, para a Avó Suzana.
 * Fonte: Gociante Patissa, «Fátussengóla, o Homem do Rádio que Espalhava Dúvidas»
 * (Grecima, 2014); recolha publicada em Ombembwa Angola (2018).
 * Nunca escrever provérbios novos sem uma fonte.
 */
export type Proverbio = {
  umbundu: string;
  traducao: string;
};

export const PROVERBIOS: Proverbio[] = [
  { umbundu: "Ka mwinle ongongo ka kolele", traducao: "Quem não sofreu não amadureceu." },
  { umbundu: "Ombwa ka yiwulila cahenlã", traducao: "Cão não ladra por algo que passou ontem." },
  { umbundu: "Otembo ka yilyalya camãle", traducao: "Aquilo que o tempo tirar, o tempo vai devolver." },
];

export const FONTE_PROVERBIOS =
  "Gociante Patissa, «Fátussengóla, o Homem do Rádio que Espalhava Dúvidas» (2014), via Ombembwa Angola (2018).";

/** Provérbio conforme as conquistas já desbloqueadas (progresso do explorador). */
export function proverbioPara(conquistasDesbloqueadas: number): Proverbio {
  if (conquistasDesbloqueadas >= 10) return PROVERBIOS[2];
  if (conquistasDesbloqueadas >= 4) return PROVERBIOS[1];
  return PROVERBIOS[0];
}
