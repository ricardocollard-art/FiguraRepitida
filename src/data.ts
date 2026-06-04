import { User, Sticker, Sale } from './types';

// Helper to generate IDs
export const generateId = () => Math.random().toString(36).substring(2, 11);

// List of vibrant gradients to represent holographic cards on the marketplace
export const CARD_GRADIENTS = [
  'from-yellow-400 via-amber-300 to-amber-500', // Gold Legend
  'from-indigo-500 via-purple-500 to-pink-500', // Mythic Holographic
  'from-cyan-400 via-blue-500 to-indigo-600', // Epic Neon Blue
  'from-emerald-400 via-teal-500 to-cyan-500', // Emerald Shimmer
  'from-rose-500 via-pink-400 to-orange-400', // Radiant Fire
  'from-slate-400 via-neutral-200 to-slate-500', // Silver Chrome
];

// Initial Users List
const INITIAL_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Admin Figura Repetida',
    email: 'admin@figurinha.com',
    role: 'admin',
    status: 'ativo',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    balance: 0,
  },
  {
    id: 'user-vendedor',
    name: 'Vendedor Colecionador',
    email: 'vendedor@figurinha.com',
    role: 'vendedor',
    status: 'ativo',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop',
    balance: 100.00,
  },
  {
    id: 'user-comprador',
    name: 'Roberto Silva (Comprador)',
    email: 'comprador@figurinha.com',
    role: 'comprador',
    status: 'ativo',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
    balance: 500.00,
  },
];

// Initial Stickers List
const INITIAL_STICKERS: Sticker[] = [
  {
    id: 'stick-1',
    name: 'Neymar Jr - Legend (Ouro)',
    album: 'Copa do Mundo Qatar 2022',
    number: 'BRA-EXTRA-01',
    price: 150.00,
    quantity: 2,
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    gradient: CARD_GRADIENTS[0],
    status: 'disponivel',
  },
  {
    id: 'stick-2',
    name: 'Cristiano Ronaldo - Mítica',
    album: 'Copa do Mundo Qatar 2022',
    number: 'POR-07',
    price: 45.00,
    quantity: 5,
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    gradient: CARD_GRADIENTS[1],
    status: 'disponivel',
  },
  {
    id: 'stick-3',
    name: 'Lionel Messi - Escudo FAI',
    album: 'Copa do Mundo Qatar 2022',
    number: 'ARG-10',
    price: 60.00,
    quantity: 3,
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    gradient: CARD_GRADIENTS[2],
    status: 'disponivel',
  },
  {
    id: 'stick-4',
    name: 'Simba (Brilhante)',
    album: 'Disney 100 Anos',
    number: 'DIS-42',
    price: 15.00,
    quantity: 8,
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    gradient: CARD_GRADIENTS[3],
    status: 'disponivel',
  },
  {
    id: 'stick-5',
    name: 'Homem de Ferro (Metalizado)',
    album: 'Marvel Super Heroes',
    number: 'MARV-12',
    price: 25.00,
    quantity: 4,
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    gradient: CARD_GRADIENTS[4],
    status: 'disponivel',
  },
  {
    id: 'stick-6',
    name: 'Pikachu (Holográfico)',
    album: 'Pokémon Scarlet & Violet',
    number: 'POK-25',
    price: 80.00,
    quantity: 1,
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    gradient: CARD_GRADIENTS[5],
    status: 'disponivel',
  },
];

// Initial Sales List (from past simulation)
const INITIAL_SALES: Sale[] = [
  {
    id: 'sale-1',
    stickerId: 'stick-3',
    stickerName: 'Lionel Messi - Escudo FAI',
    stickerNumber: 'ARG-10',
    albumName: 'Copa do Mundo Qatar 2022',
    price: 60.00,
    quantity: 1,
    buyerId: 'user-comprador',
    buyerName: 'Roberto Silva (Comprador)',
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    date: '2026-06-02 14:35',
  },
  {
    id: 'sale-2',
    stickerId: 'stick-4',
    stickerName: 'Simba (Brilhante)',
    stickerNumber: 'DIS-42',
    albumName: 'Disney 100 Anos',
    price: 15.00,
    quantity: 1,
    buyerId: 'user-comprador',
    buyerName: 'Roberto Silva (Comprador)',
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    date: '2026-06-03 10:12',
  },
  {
    id: 'sale-3',
    stickerId: 'stick-5',
    stickerName: 'Homem de Ferro (Metalizado)',
    stickerNumber: 'MARV-12',
    albumName: 'Marvel Super Heroes',
    price: 25.00,
    quantity: 1,
    buyerId: 'user-comprador',
    buyerName: 'Roberto Silva (Comprador)',
    sellerId: 'user-vendedor',
    sellerName: 'Vendedor Colecionador',
    date: '2026-06-04 09:05',
  },
];

export const loadData = () => {
  const usersStr = localStorage.getItem('figuras_users');
  const stickersStr = localStorage.getItem('figuras_stickers');
  const salesStr = localStorage.getItem('figuras_sales');

  let users = INITIAL_USERS;
  let stickers = INITIAL_STICKERS;
  let sales = INITIAL_SALES;

  if (usersStr) {
    try {
      users = JSON.parse(usersStr);
    } catch (e) {
      console.error(e);
    }
  } else {
    localStorage.setItem('figuras_users', JSON.stringify(INITIAL_USERS));
  }

  if (stickersStr) {
    try {
      stickers = JSON.parse(stickersStr);
    } catch (e) {
      console.error(e);
    }
  } else {
    localStorage.setItem('figuras_stickers', JSON.stringify(INITIAL_STICKERS));
  }

  if (salesStr) {
    try {
      sales = JSON.parse(salesStr);
    } catch (e) {
      console.error(e);
    }
  } else {
    localStorage.setItem('figuras_sales', JSON.stringify(INITIAL_SALES));
  }

  return { users, stickers, sales };
};

export const saveData = (users: User[], stickers: Sticker[], sales: Sale[]) => {
  localStorage.setItem('figuras_users', JSON.stringify(users));
  localStorage.setItem('figuras_stickers', JSON.stringify(stickers));
  localStorage.setItem('figuras_sales', JSON.stringify(sales));
};
