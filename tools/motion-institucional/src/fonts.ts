import { continueRender, delayRender, staticFile } from 'remotion';

// Google Sans, a letra da marca, em 400, 500 e 700. O render espera que as três estejam carregadas.
const PESOS = [400, 500, 700] as const;

let carregado = false;
export const carregarLetra = () => {
  if (carregado || typeof document === 'undefined') return;
  carregado = true;
  const pausa = delayRender('Carregar Google Sans');
  Promise.all(
    PESOS.map((peso) => {
      const face = new FontFace('Google Sans', `url(${staticFile(`fonts/gs${peso}.ttf`)})`, { weight: String(peso) });
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(pausa))
    .catch((erro) => {
      console.error(erro);
      continueRender(pausa);
    });
};
