/** Things everybody knows how to spell: no accent, no animal and no name, so none is taken as a remark
 * on who gets it. */
const WORDS_V1 = `
Abacate Abacaxi Acerola Apito Areia Balde Bandeira Barco Barraca Batata Bicicleta Borracha Bronze
Cacau Cadeira Caderno Caminho Camisa Campo Caneta Carteira Casaco Castelo Cenoura Chave Chuva
Cidade Cinema Cinto Colher Cometa Corda Cortina Degrau Desenho Envelope Escada Escova Espelho
Espuma Esquina Estojo Estrada Farol Flauta Floresta Foguete Fogueira Folha Garfo Garrafa Girassol
Globo Goiaba Grama Guitarra Janela Jardim Jornal Lagoa Lanterna Livro Madeira Manga Martelo
Medalha Melancia Mercado Mochila Moeda Moldura Montanha Morango Motor Museu Navio Nuvem Oceano
Padaria Palco Panela Papel Parafuso Parede Parque Patinete Pedra Perfume Piano Pincel Pipoca
Piscina Placar Planeta Ponte Porta Praia Prata Prato Quadra Quadro Quintal Raquete Revista
Sabonete Sapato Semente Tambor Tapete Teatro Teclado Telhado Tesoura Tijolo Tinta Toalha Tomate
Torre Trilha Tronco Varanda Vassoura Vento Viagem Vidro Violino Volante
`
  .trim()
  .split(/\s+/u);

/**
 * A password that is easy to say and to type on a phone: a word and some digits, as "Janela4827". Four
 * digits when it opens only the first sign-in, where the person makes their own: there are over a
 * million, and Entra locks the account after ten wrong tries. Six when the person goes on with it.
 */
export function easyPasswordV1(mustChange: boolean): string {
  const [word, number] = crypto.getRandomValues(new Uint32Array(2));
  const digits = mustChange ? 4 : 6;
  return WORDS_V1[word! % WORDS_V1.length]! + String(number! % 10 ** digits).padStart(digits, '0');
}
