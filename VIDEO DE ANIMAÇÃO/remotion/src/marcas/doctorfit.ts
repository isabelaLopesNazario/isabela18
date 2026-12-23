import { staticFile } from "remotion";

export const doctorfit = {
  nome: "DoctorFit",
  destaque: "#ccf200",
  texto: "#f8f8f8",
  escuro: "#060706",
  fundo: "#0e100d",
  negativo: "#d63a3a",
  logo: staticFile("df/logo.png"),
  logoEscura: staticFile("df/logo_escura.png"),
  claro: "#eef0ea",
  claroFundo: "#dfe3d8",
  tinta: "#121410",
  destaqueEscuro: "#8fb000",
  logoProporcao: 586 / 148,
  frase: "Saúde, força e movimento em todas as idades.",
  fonteTitulo: "Anton",
  fonteTexto: "Poppins",
};
export type Marca = typeof doctorfit;
