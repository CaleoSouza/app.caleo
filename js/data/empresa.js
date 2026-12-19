// Dados institucionais exibidos no Menu.
const enc = encodeURIComponent;

export const EMPRESA = {
  nome: 'Souza Foto Art',
  desde: 2016,
  cnpj: '24.419.336/0001-51',
  endereco: {
    linha1: 'Rua Irmãos Trevisol, 1161',
    linha2: 'Centro · Jacinto Machado/SC',
    consulta: 'Rua Irmãos Trevisol, 1161, Centro, Jacinto Machado - SC',
  },
  whatsapp: [
    { setor: 'Orçamentos', pessoa: 'Zé Souza', numero: '48 99638-9589' },
    { setor: 'Design', pessoa: 'Caléo Souza', numero: '48 99646-3128' },
    { setor: 'Impressões', pessoa: 'Julia Santana', numero: '48 93300-7346' },
  ],
  email: 'souzafotoart@outlook.com',
  instagram: { usuario: '@souzafotoart_', url: 'https://www.instagram.com/souzafotoart_/' },
  facebook: { usuario: 'facebook.com/souzafotoart', url: 'https://www.facebook.com/souzafotoart' },
};

export const mapaEmbed = (consulta) => `https://maps.google.com/maps?q=${enc(consulta)}&z=16&output=embed`;
export const mapaLink = (consulta) => `https://www.google.com/maps/search/?api=1&query=${enc(consulta)}`;
export const whatsappLink = (numero) => `https://wa.me/55${numero.replace(/\D/g, '')}`;
