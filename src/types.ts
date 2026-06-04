export type UserRole = 'comprador' | 'vendedor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'ativo' | 'inativo';
  avatarUrl?: string;
  balance: number; // accumulated revenue for sellers
}

export interface Sticker {
  id: string;
  name: string;
  album: string;
  number: string;
  price: number;
  quantity: number;
  sellerId: string;
  sellerName: string;
  imageUrl?: string;
  gradient: string; // for high-fidelity glass cards
  status: 'disponivel' | 'esgotado';
}

export interface Sale {
  id: string;
  stickerId: string;
  stickerName: string;
  stickerNumber: string;
  albumName: string;
  price: number;
  quantity: number;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  date: string; // formatted string
}
