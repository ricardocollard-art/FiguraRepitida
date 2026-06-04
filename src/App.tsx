/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Sparkles, 
  TrendingUp, 
  User, 
  Plus, 
  LogOut, 
  Settings, 
  Shield, 
  ShoppingBag, 
  DollarSign, 
  Package, 
  List, 
  Trash2, 
  Edit3, 
  Filter, 
  CheckCircle2, 
  X, 
  Lock, 
  PlusCircle, 
  ArrowRight, 
  Tag, 
  Grid,
  Coins,
  AlertTriangle,
  History,
  Check,
  UserCheck,
  UserX,
  Layers
} from 'lucide-react';
import { loadData, saveData, CARD_GRADIENTS, generateId } from './data';
import { User as UserType, Sticker, Sale, UserRole } from './types';

export default function App() {
  // App Core States
  const [users, setUsers] = useState<UserType[]>([]);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  
  // Navigation: 'home' | 'vendedor' | 'comprador' | 'admin'
  const [currentView, setCurrentView] = useState<'home' | 'vendedor' | 'comprador' | 'admin'>('home');
  
  // Modals
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedStickerToEdit, setSelectedStickerToEdit] = useState<Sticker | null>(null);
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);
  const [selectedStickerToBuy, setSelectedStickerToBuy] = useState<Sticker | null>(null);
  
  // Login/Register Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerRole, setRegisterRole] = useState<UserRole>('comprador');
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Toast Notification System
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Vendedor Form Input States
  const [newAlbum, setNewAlbum] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newQuantity, setNewQuantity] = useState('1');
  const [newGradientIdx, setNewGradientIdx] = useState(0);

  // Edit Sticker Form Input States
  const [editPrice, setEditPrice] = useState('');
  const [editQuantity, setEditQuantity] = useState('');
  const [editName, setEditName] = useState('');

  // Comprador Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAlbumFilter, setSelectedAlbumFilter] = useState('all');
  const [maxPriceFilter, setMaxPriceFilter] = useState('200');

  // Buying dialog quantity state
  const [buyQuantity, setBuyQuantity] = useState(1);

  // Admin section state: 'users' | 'stickers' | 'sales' | 'dash'
  const [adminTab, setAdminTab] = useState<'dash' | 'users' | 'stickers' | 'sales'>('dash');

  // Load Initial Data
  useEffect(() => {
    const loaded = loadData();
    setUsers(loaded.users);
    setStickers(loaded.stickers);
    setSales(loaded.sales);
  }, []);

  // Save changes to localStorage whenever core state updates
  const syncAndSave = (updatedUsers: UserType[], updatedStickers: Sticker[], updatedSales: Sale[]) => {
    setUsers(updatedUsers);
    setStickers(updatedStickers);
    setSales(updatedSales);
    saveData(updatedUsers, updatedStickers, updatedSales);
  };

  // Toast helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4050);
  };

  // Fast Login autofill
  const handleFastLogin = (role: UserRole) => {
    setIsRegistering(false);
    if (role === 'comprador') {
      setLoginEmail('comprador@figurinha.com');
      setLoginPassword('123456');
    } else if (role === 'vendedor') {
      setLoginEmail('vendedor@figurinha.com');
      setLoginPassword('123456');
    } else if (role === 'admin') {
      setLoginEmail('admin@figurinha.com');
      setLoginPassword('123456');
    }
    showToast(`Campos preenchidos para ${role}!`, 'info');
  };

  // Perform login check
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      showToast('Por favor, preencha todos os campos.', 'error');
      return;
    }

    const foundUser = users.find(u => u.email.toLowerCase() === loginEmail.toLowerCase());

    if (!foundUser) {
      showToast('E-mail não cadastrado.', 'error');
      return;
    }

    if (loginPassword !== '123456' && loginPassword !== '') {
      showToast('Senha inválida para teste (use 123456).', 'error');
      return;
    }

    if (foundUser.status === 'inativo') {
      showToast('Sua conta foi desativada pelo administrador.', 'error');
      return;
    }

    setCurrentUser(foundUser);
    setIsLoginModalOpen(false);
    showToast(`Bem-vindo, ${foundUser.name}!`, 'success');

    // Route user based on role
    if (foundUser.role === 'vendedor') {
      setCurrentView('vendedor');
    } else if (foundUser.role === 'comprador') {
      setCurrentView('comprador');
    } else if (foundUser.role === 'admin') {
      setCurrentView('admin');
    }
  };

  // Create account
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerName || !registerEmail || !registerPassword) {
      showToast('Por favor, preencha todos os campos.', 'error');
      return;
    }

    // Check if duplicate
    const exists = users.some(u => u.email.toLowerCase() === registerEmail.toLowerCase());
    if (exists) {
      showToast('Este e-mail já está cadastrado.', 'error');
      return;
    }

    const newUser: UserType = {
      id: generateId(),
      name: registerName,
      email: registerEmail.toLowerCase(),
      role: registerRole,
      status: 'ativo',
      balance: registerRole === 'vendedor' ? 0.00 : 350.00, // Starts buyers with R$350 for mock fun
      avatarUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?q=80&w=150&auto=format&fit=crop`
    };

    const updatedUsers = [...users, newUser];
    syncAndSave(updatedUsers, stickers, sales);
    
    // Autofill login and switch perspective
    setLoginEmail(registerEmail);
    setLoginPassword(registerPassword);
    setIsRegistering(false);
    showToast('Conta criada com sucesso! Faça login.', 'success');
  };

  // Logout action
  const handleLogout = () => {
    const name = currentUser ? currentUser.name : '';
    setCurrentUser(null);
    setCurrentView('home');
    showToast(`Até logo, ${name}! Sessão encerrada.`, 'info');
  };

  // Publish new sticker listing (Vendedor)
  const handlePublishSticker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!newAlbum || !newNumber || !newName || !newPrice || !newQuantity) {
      showToast('Preencha os dados da figurinha.', 'error');
      return;
    }

    const priceNum = parseFloat(newPrice);
    const qtyNum = parseInt(newQuantity);

    if (isNaN(priceNum) || priceNum <= 0) {
      showToast('Preço deve ser maior que R$ 0,00', 'error');
      return;
    }

    if (isNaN(qtyNum) || qtyNum <= 0) {
      showToast('Quantidade deve ser pelo menos 1.', 'error');
      return;
    }

    const newSticker: Sticker = {
      id: generateId(),
      name: newName,
      album: newAlbum,
      number: newNumber.toUpperCase(),
      price: priceNum,
      quantity: qtyNum,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      gradient: CARD_GRADIENTS[newGradientIdx],
      status: 'disponivel'
    };

    const updatedStickers = [newSticker, ...stickers];
    syncAndSave(users, updatedStickers, sales);
    showToast(`Figurinha "${newName}" publicada com sucesso!`, 'success');

    // Reset inputs
    setNewName('');
    setNewNumber('');
    setNewPrice('');
    setNewQuantity('1');
    setNewGradientIdx((newGradientIdx + 1) % CARD_GRADIENTS.length);
  };

  // Open Edit Modal
  const openEditModal = (sticker: Sticker) => {
    setSelectedStickerToEdit(sticker);
    setEditName(sticker.name);
    setEditPrice(sticker.price.toString());
    setEditQuantity(sticker.quantity.toString());
    setIsEditModalOpen(true);
  };

  // Submit edit
  const handleSaveEditSticker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStickerToEdit) return;

    const priceNum = parseFloat(editPrice);
    const qtyNum = parseInt(editQuantity);

    if (!editName || isNaN(priceNum) || priceNum <= 0 || isNaN(qtyNum) || qtyNum < 0) {
      showToast('Insira valores válidos.', 'error');
      return;
    }

    const updated = stickers.map(s => {
      if (s.id === selectedStickerToEdit.id) {
        return {
          ...s,
          name: editName,
          price: priceNum,
          quantity: qtyNum,
          status: (qtyNum > 0 ? 'disponivel' : 'esgotado') as 'disponivel' | 'esgotado'
        };
      }
      return s;
    });

    syncAndSave(users, updated, sales);
    setIsEditModalOpen(false);
    setSelectedStickerToEdit(null);
    showToast('Dados da figurinha atualizados.', 'success');
  };

  // Delete sticker listing (Seller / Admin)
  const handleDeleteSticker = (stickerId: string) => {
    const matched = stickers.find(s => s.id === stickerId);
    if (!matched) return;

    if (confirm(`Tem certeza que deseja excluir o anúncio de "${matched.name}"?`)) {
      const remaining = stickers.filter(s => s.id !== stickerId);
      syncAndSave(users, remaining, sales);
      showToast('Anúncio removido com sucesso.', 'info');
    }
  };

  // Open Buy dialog modal
  const openBuyModal = (sticker: Sticker) => {
    if (!currentUser) {
      setIsLoginModalOpen(true);
      showToast('Faça login como comprador para adquirir figurinhas!', 'info');
      return;
    }
    if (currentUser.role !== 'comprador') {
      showToast('Apenas contas de Comprador podem realizar compras!', 'error');
      return;
    }
    setSelectedStickerToBuy(sticker);
    setBuyQuantity(1);
    setIsBuyModalOpen(true);
  };

  // Confirm Purchase Simulation
  const handleConfirmPurchase = () => {
    if (!currentUser || !selectedStickerToBuy) return;

    const totalCost = selectedStickerToBuy.price * buyQuantity;

    if (totalCost > currentUser.balance) {
      showToast(`Saldo insuficiente! Seu saldo é R$ ${currentUser.balance.toFixed(2)}, mas a compra custa R$ ${totalCost.toFixed(2)}`, 'error');
      return;
    }

    if (buyQuantity > selectedStickerToBuy.quantity) {
      showToast(`Apenas ${selectedStickerToBuy.quantity} unidades disponíveis em estoque!`, 'error');
      return;
    }

    // Process Transaction
    // 1. Deduct from buyer
    // 2. Add to seller balance
    // 3. Update sticker stock
    // 4. Register new Sale history log

    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        // Buyer debit
        const newBalance = u.balance - totalCost;
        // Keep current state sync
        currentUser.balance = newBalance;
        return { ...u, balance: newBalance };
      }
      if (u.id === selectedStickerToBuy.sellerId) {
        // Seller credit
        return { ...u, balance: u.balance + totalCost };
      }
      return u;
    });

    const updatedStickers = stickers.map(s => {
      if (s.id === selectedStickerToBuy.id) {
        const remainingQty = s.quantity - buyQuantity;
        return {
          ...s,
          quantity: remainingQty,
          status: (remainingQty > 0 ? 'disponivel' : 'esgotado') as 'disponivel' | 'esgotado'
        };
      }
      return s;
    });

    const newSaleRecord: Sale = {
      id: generateId(),
      stickerId: selectedStickerToBuy.id,
      stickerName: selectedStickerToBuy.name,
      stickerNumber: selectedStickerToBuy.number,
      albumName: selectedStickerToBuy.album,
      price: selectedStickerToBuy.price,
      quantity: buyQuantity,
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      sellerId: selectedStickerToBuy.sellerId,
      sellerName: selectedStickerToBuy.sellerName,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    const updatedSales = [newSaleRecord, ...sales];

    syncAndSave(updatedUsers, updatedStickers, updatedSales);
    setIsBuyModalOpen(false);
    setSelectedStickerToBuy(null);
    showToast(`Compra de ${buyQuantity}x "${newSaleRecord.stickerName}" realizada com sucesso!`, 'success');
  };

  // Admin User Controller (Toggle activate / deactivate)
  const handleToggleUserStatus = (userId: string) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;

    if (targetUser.role === 'admin') {
      showToast('Não é possível desativar uma conta administradora master.', 'error');
      return;
    }

    const nextStatus = targetUser.status === 'ativo' ? 'inativo' : 'ativo';
    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, status: nextStatus };
      }
      return u;
    });

    syncAndSave(updated, stickers, sales);
    showToast(`Usuário ${targetUser.name} mudou para: ${nextStatus.toUpperCase()}`, 'info');
  };

  // Query distinct albums available for filtering
  const distinctAlbums = useMemo(() => {
    const list = stickers.map(s => s.album);
    return ['all', ...Array.from(new Set(list))];
  }, [stickers]);

  // Filter stickers for Comprador grid
  const filteredStickers = useMemo(() => {
    return stickers.filter(s => {
      const matchSearch = 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.album.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.number.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchAlbum = selectedAlbumFilter === 'all' || s.album === selectedAlbumFilter;
      const matchPrice = s.price <= parseFloat(maxPriceFilter || '9999');
      const isAvailable = s.quantity > 0;

      return matchSearch && matchAlbum && matchPrice && isAvailable;
    });
  }, [stickers, searchQuery, selectedAlbumFilter, maxPriceFilter]);

  // My listings (for logged-in Vendedor)
  const myStickers = useMemo(() => {
    if (!currentUser) return [];
    return stickers.filter(s => s.sellerId === currentUser.id);
  }, [stickers, currentUser]);

  // My purchases (for logged-in Comprador)
  const myPurchases = useMemo(() => {
    if (!currentUser) return [];
    return sales.filter(s => s.buyerId === currentUser.id);
  }, [sales, currentUser]);

  // Calculate high-level statistics for Admin view
  const adminStats = useMemo(() => {
    const sellerSalesTotal = sales.reduce((acc, sale) => acc + (sale.price * sale.quantity), 0);
    return {
      totalUsers: users.length,
      totalStickers: stickers.length,
      totalSales: sales.length,
      simulatedRevenue: sellerSalesTotal
    };
  }, [users, stickers, sales]);

  // Direct login links for quick toggles
  const navigateToHomeAndOpenLogin = () => {
    setCurrentView('home');
    setIsLoginModalOpen(true);
  };

  return (
    <div className="min-h-screen relative font-sans text-slate-100 flex flex-col overflow-x-hidden bg-brand-blue-dark">
      
      {/* 🇧🇷 PATRIOTE GLOWING ELEMENT BACKGROUNDS */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#009B3A]/10 rounded-full blur-[140px] pointer-events-none animate-pulse-glowing"></div>
      <div className="absolute bottom-[10%] right-[-10%] w-[60%] h-[60%] bg-[#FFDF00]/10 rounded-full blur-[170px] pointer-events-none animate-pulse-glowing"></div>
      <div className="absolute top-[40%] left-[30%] w-[350px] h-[350px] bg-[#002776]/20 rounded-full blur-[120px] pointer-events-none animate-float-slow"></div>

      {/* Dynamic Floating Glass Stars / Diamond shapes inside Brazilian theme */}
      <div className="absolute top-[18%] right-[15%] w-16 h-16 glass-card rounded-xl rotate-12 border-brand-yellow/20 flex items-center justify-center opacity-40 animate-float-slow pointer-events-none">
        <Sparkles className="w-6 h-6 text-brand-yellow" />
      </div>
      <div className="absolute bottom-[25%] left-[8%] w-12 h-12 glass-card rounded-lg -rotate-12 border-brand-green/30 flex items-center justify-center opacity-30 animate-float-delayed pointer-events-none">
        <Layers className="w-5 h-5 text-brand-green" />
      </div>

      {/* TOAST SYSTEM ACCORDING TO SPECS */}
      {toast && (
        <div id="app-toast-alert" className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border transition-all duration-300 transform translate-y-0 scale-100 glass-modal max-w-md w-[90%] md:w-auto animate-float-slow">
          <div className="flex-shrink-0">
            {toast.type === 'success' && <CheckCircle2 className="w-6 h-6 text-brand-green" />}
            {toast.type === 'error' && <AlertTriangle className="w-6 h-6 text-rose-500" />}
            {toast.type === 'info' && <Sparkles className="w-6 h-6 text-brand-yellow" />}
          </div>
          <p className="text-sm font-medium tracking-wide text-white">{toast.message}</p>
          <button onClick={() => setToast(null)} className="ml-auto text-white/50 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* MAIN LAYOUT HEADER - REUSABLE ACCORDING TO ACTIVE USER */}
      <header id="main-global-header" className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 py-4 px-4 sm:px-6 lg:px-8 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo Brand Brand */}
          <div 
            onClick={() => setCurrentView('home')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-yellow via-brand-green to-brand-blue flex items-center justify-center shadow-lg border border-white/20 transform group-hover:scale-105 group-hover:rotate-6 transition-all">
              <span className="font-display font-black text-brand-blue-dark text-base">🇧🇷</span>
            </div>
            <div>
              <span className="font-display font-extrabold text-lg sm:text-2xl tracking-tight bg-gradient-to-r from-white via-brand-yellow to-brand-yellow-light bg-clip-text text-transparent">
                Figura<span className="text-brand-yellow font-medium">Repetida</span>
              </span>
              <p className="text-[9px] text-brand-yellow/80 tracking-widest uppercase font-semibold">Seleção Premium</p>
            </div>
          </div>

          {/* Navigation and User Bar */}
          <div className="flex items-center gap-3">
            
            {/* If Not Logged In, show basic landing layout triggers */}
            {!currentUser ? (
              <>
                <button 
                  id="btn-nav-home"
                  onClick={() => setCurrentView('home')}
                  className={`text-sm font-medium px-3 py-2 rounded-lg transition-all ${currentView === 'home' ? 'text-brand-yellow bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'}`}
                >
                  Início
                </button>
                <button 
                  id="btn-header-login"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="bg-gradient-to-r from-brand-yellow to-brand-yellow-dark hover:from-brand-yellow-light hover:to-brand-yellow text-brand-blue-dark font-bold text-sm px-5 py-2.5 rounded-xl shadow-lg hover:shadow-brand-yellow/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  Entrar
                </button>
                
                {/* Admin Gear Key triggers */}
                <button 
                  id="btn-admin-gear-home"
                  onClick={() => {
                    // Pre-auth as admin or show admin view
                    const adminUser = users.find(u => u.role === 'admin');
                    if (adminUser) {
                      setCurrentUser(adminUser);
                      setCurrentView('admin');
                      showToast('Sessão iniciada como Administrador!', 'success');
                    } else {
                      setIsLoginModalOpen(true);
                      showToast('Por favor, faça login com a conta de Admin.', 'info');
                    }
                  }}
                  title="Autenticar como Admin"
                  className="p-2.5 rounded-xl border border-white/10 hover:border-brand-yellow/40 bg-white/5 hover:bg-white/10 text-brand-yellow hover:rotate-45 transition-all duration-300"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </>
            ) : (
              // If Logged in, show customized session indicator and dynamic navigation redirects
              <div className="flex items-center gap-2 sm:gap-4 bg-white/5 p-1.5 sm:p-2 rounded-2xl border border-white/5">
                
                <div className="flex items-center gap-2 px-2">
                  <img 
                    src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop'} 
                    alt={currentUser.name} 
                    className="w-8 h-8 rounded-full border border-brand-yellow objects-cover"
                  />
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-bold text-white line-clamp-1">{currentUser.name}</p>
                    <p className="text-[10px] text-brand-yellow font-semibold tracking-wider uppercase">{currentUser.role}</p>
                  </div>
                </div>

                {/* Dashboard Shortcut redirects based on login role */}
                {currentUser.role === 'vendedor' && (
                  <button 
                    onClick={() => setCurrentView('vendedor')} 
                    className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${currentView === 'vendedor' ? 'bg-brand-yellow text-brand-blue-dark' : 'text-slate-200 hover:bg-white/10'}`}
                  >
                    Painel Vendas
                  </button>
                )}

                {currentUser.role === 'comprador' && (
                  <>
                    <button 
                      onClick={() => setCurrentView('comprador')} 
                      className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${currentView === 'comprador' ? 'bg-brand-yellow text-brand-blue-dark' : 'text-slate-200 hover:bg-white/10'}`}
                    >
                      Loja Figurinha
                    </button>
                    {/* Compact balance pill representing Brazilian real currency */}
                    <div className="hidden sm:flex items-center gap-1.5 bg-brand-green/20 border border-brand-green/30 text-emerald-400 px-3 py-1.5 rounded-xl text-xs font-black">
                      <Coins className="w-3.5 h-3.5 text-brand-yellow" />
                      R$ {currentUser.balance.toFixed(2)}
                    </div>
                  </>
                )}

                {currentUser.role === 'admin' && (
                  <button 
                    onClick={() => setCurrentView('admin')} 
                    className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${currentView === 'admin' ? 'bg-brand-yellow text-brand-blue-dark' : 'text-slate-200 hover:bg-white/10'}`}
                  >
                    Painel Administrativo
                  </button>
                )}

                <button 
                  id="btn-session-logout"
                  onClick={handleLogout}
                  title="Sair da Conta"
                  className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
            
          </div>
        </div>
      </header>


      {/* VIEWPORT CONTROLLER */}
      <main className="flex-grow py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full relative z-10 transition-all duration-500">
        
        {/* ======================================================== */}
        {/* 1. LANDING PAGE STATE: "home"                           */}
        {/* ======================================================== */}
        {currentView === 'home' && (
          <div id="home-view-landing" className="space-y-16 py-4 animate-fadeIn">
            
            {/* HERO SECTION DECORATIVE */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-4 md:pt-10">
              
              <div className="lg:col-span-7 space-y-6 text-left">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-yellow/10 border border-brand-yellow/30 text-brand-yellow text-xs font-bold tracking-wider uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  Sua Coleção Completa Começa Aqui!
                </div>

                <h1 className="font-display font-black text-4xl sm:text-6xl text-white leading-none tracking-tight">
                  Troque e <span className="bg-gradient-to-r from-brand-yellow to-brand-yellow-light bg-clip-text text-transparent glow-text-gold">complete seu álbum</span> com mais facilidade
                </h1>

                <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
                  Conectamos colecionadores de todo o Brasil! O maior marketplace premium de figurinhas de álbuns da Copa do Mundo, Disney, Marvel, Pokémon e muito mais. Organize seu álbum sem gastar fortunas.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button 
                    id="btn-hero-start"
                    onClick={navigateToHomeAndOpenLogin}
                    className="bg-brand-yellow text-brand-blue-dark font-extrabold text-base px-8 py-4 rounded-2xl shadow-xl hover:bg-brand-yellow-light hover:scale-105 active:scale-95 transition-all flex items-center gap-3 group"
                  >
                    Começar agora
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                  </button>

                  <button 
                    onClick={() => {
                      // Autofill as buyer to let them search immediately
                      handleFastLogin('comprador');
                      setIsLoginModalOpen(true);
                    }}
                    className="border border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-base px-8 py-4 rounded-2xl transition-all"
                  >
                    Explorar Álbum
                  </button>
                </div>

                {/* Simulated quick status counters */}
                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/5 max-w-md">
                  <div>
                    <h4 className="font-display font-black text-2xl text-brand-yellow">1.2k+</h4>
                    <p className="text-xs text-slate-400">Figurinhas Ativas</p>
                  </div>
                  <div>
                    <h4 className="font-display font-black text-2xl text-brand-yellow">450+</h4>
                    <p className="text-xs text-slate-400">Colecionadores</p>
                  </div>
                  <div>
                    <h4 className="font-display font-black text-2xl text-brand-yellow">890+</h4>
                    <p className="text-xs text-slate-400">Trocas Realizadas</p>
                  </div>
                </div>
              </div>

              {/* Animated Sticker Cards Container Representation */}
              <div id="hero-illustrations-cards" className="lg:col-span-5 relative flex items-center justify-center pt-8 lg:pt-0">
                
                {/* Brazilian Star background glow */}
                <div className="absolute w-72 h-72 rounded-full bg-brand-yellow/10 border-2 border-dashed border-brand-yellow/20 animate-spin-slow pointer-events-none"></div>

                {/* Card 1 - Gold Legend Neymar */}
                <div className="relative w-56 h-80 rounded-2xl p-4 bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-600 border border-brand-yellow/40 shadow-2xl flex flex-col justify-between transform -rotate-12 translate-x-[-20px] transition-transform hover:rotate-0 hover:z-20 duration-300 z-10 cursor-pointer group">
                  <div className="flex justify-between items-start">
                    <span className="font-display text-xs bg-brand-blue px-2 py-0.5 rounded-full font-bold text-brand-yellow">BRA-EXTRA</span>
                    <Sparkles className="w-5 h-5 text-brand-blue" />
                  </div>
                  
                  <div className="my-auto text-center space-y-1">
                    <div className="w-24 h-24 rounded-full bg-brand-blue-dark/50 mx-auto border-2 border-brand-yellow/60 flex items-center justify-center text-3xl overflow-hidden group-hover:scale-110 transition-transform">
                      ⚽
                    </div>
                    <h3 className="font-display font-black text-brand-blue-dark mt-2 tracking-tight">NEYMAR JR</h3>
                    <p className="text-[10px] text-brand-blue-dark bg-brand-yellow-light/80 inline-block px-1.5 py-0.5 rounded font-black">LEGEND OURO</p>
                  </div>

                  <div className="flex justify-between items-end border-t border-brand-blue/10 pt-2">
                    <div>
                      <span className="text-[8px] text-brand-blue-dark/70 uppercase">Copa do Mundo</span>
                      <p className="text-xs font-black text-brand-blue-dark">R$ 150,00</p>
                    </div>
                    <span className="text-[10px] bg-brand-blue text-white px-2 py-1 rounded-lg font-bold">100% Brilhante</span>
                  </div>
                </div>

                {/* Card 2 - Pikachu Shimmer */}
                <div className="absolute w-56 h-80 rounded-2xl p-4 bg-gradient-to-br from-indigo-500 via-purple-400 to-pink-500 border border-white/20 shadow-2xl flex flex-col justify-between transform rotate-6 translate-x-[40px] translate-y-[20px] hover:rotate-0 hover:z-20 transition-transform duration-300 cursor-pointer group">
                  <div className="flex justify-between items-start">
                    <span className="font-display text-xs bg-brand-blue-dark px-2 py-0.5 rounded-full font-bold text-brand-yellow">POK-25</span>
                    <Sparkles className="w-5 h-5 text-white animate-spin" />
                  </div>
                  
                  <div className="my-auto text-center space-y-1">
                    <div className="w-24 h-24 rounded-full bg-slate-900/40 mx-auto border-2 border-white/40 flex items-center justify-center text-4xl overflow-hidden group-hover:scale-110 transition-transform">
                      ⚡
                    </div>
                    <h3 className="font-display font-black text-white mt-1 tracking-tight">PIKACHU</h3>
                    <p className="text-[9px] text-yellow-300 font-bold uppercase tracking-wider">HOLOGRÁFICO</p>
                  </div>

                  <div className="flex justify-between items-end border-t border-white/10 pt-2">
                    <div>
                      <span className="text-[8px] text-white/70 uppercase">Pokémon Card</span>
                      <p className="text-xs font-black text-white">R$ 80,00</p>
                    </div>
                    <span className="text-[10px] bg-white text-slate-900 px-2.5 py-1 rounded-lg font-bold">Mítico</span>
                  </div>
                </div>

              </div>

            </div>


            {/* HOW IT WORKS SECTION */}
            <div id="como-funciona" className="space-y-10 py-8 border-y border-white/5">
              <div className="text-center space-y-2">
                <span className="text-xs font-bold text-brand-yellow uppercase tracking-widest block">Simples & Rápido</span>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">Como Funciona a Plataforma?</h2>
                <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">Completar álbuns nunca foi tão prático e acessível. Três passos para o sucesso!</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* Step 1 */}
                <div 
                  onClick={() => {
                    setIsRegistering(true);
                    setIsLoginModalOpen(true);
                    showToast('Crie a sua conta de comprador ou vendedor para começar!', 'info');
                  }}
                  className="glass-card rounded-2xl p-6 text-center space-y-4 hover:border-brand-yellow/50 border-brand-yellow/10 hover:shadow-brand-yellow/5 relative overflow-hidden group cursor-pointer transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-yellow/15 flex items-center justify-center text-brand-yellow font-black mx-auto text-xl group-hover:scale-110 group-hover:bg-brand-yellow/25 transition-all">
                    1
                  </div>
                  <h3 className="font-display font-bold text-lg text-white group-hover:text-brand-yellow transition-colors">Cadastre sua Conta</h3>
                  <p className="text-slate-400 text-sm">
                    Inicie gratuitamente. Crie seu perfil de Comprador ou Vendedor em segundos com nossos logins de teste facilitados.
                  </p>
                  <div className="text-[10px] text-brand-yellow font-semibold tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                    Clique para Cadastrar &rarr;
                  </div>
                </div>

                {/* Step 2 */}
                <div 
                  onClick={() => {
                    if (currentUser) {
                      if (currentUser.role === 'vendedor') {
                        setCurrentView('vendedor');
                        showToast('Você já está em seu Painel de Vendas!', 'info');
                      } else {
                        showToast('Você está logado como comprador. Saia e crie uma conta de vendedor para anunciar!', 'error');
                      }
                    } else {
                      setIsRegistering(true);
                      setRegisterRole('vendedor');
                      setIsLoginModalOpen(true);
                      showToast('Cadastre sua conta como Vendedor para começar a anunciar!', 'info');
                    }
                  }}
                  className="glass-card rounded-2xl p-6 text-center space-y-4 hover:border-brand-yellow/50 border-brand-yellow/10 hover:shadow-brand-yellow/5 relative overflow-hidden group cursor-pointer transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-yellow/15 flex items-center justify-center text-brand-yellow font-black mx-auto text-xl group-hover:scale-110 group-hover:bg-brand-yellow/25 transition-all">
                    2
                  </div>
                  <h3 className="font-display font-bold text-lg text-white group-hover:text-brand-yellow transition-colors">Anuncie as Repetidas</h3>
                  <p className="text-slate-400 text-sm">
                    Cadastre as suas figurinhas repetidas informando o nome do álbum, preço justo e quantidade disponível.
                  </p>
                  <div className="text-[10px] text-brand-yellow font-semibold tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                    Clique para Anunciar &rarr;
                  </div>
                </div>

                {/* Step 3 */}
                <div className="glass-card rounded-2xl p-6 text-center space-y-4 hover:border-brand-yellow/30 relative overflow-hidden group">
                  <div className="w-12 h-12 rounded-xl bg-brand-yellow/10 flex items-center justify-center text-brand-yellow font-black mx-auto text-xl group-hover:scale-110 transition-transform">
                    3
                  </div>
                  <h3 className="font-display font-bold text-lg text-white">Venda ou Compre</h3>
                  <p className="text-slate-400 text-sm">
                    Navegue pelas figurinhas disponíveis, compre à vista usando saldo simulado e colecione a paixão nacional!
                  </p>
                </div>

              </div>
            </div>


            {/* HIGHLIGHT STICKERS SPEC - GLASS CARDS PREVIEW */}
            <div id="album-destaques" className="space-y-8">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-left space-y-1">
                  <span className="text-xs font-bold text-brand-yellow uppercase tracking-widest block">Galeria em Destaque</span>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Figurinhas Mais Procuradas</h2>
                </div>
                <button 
                  onClick={navigateToHomeAndOpenLogin}
                  className="text-brand-yellow hover:text-brand-yellow-light text-sm font-semibold flex items-center gap-2 group transition-colors"
                >
                  Ver todos os anúncios no marketplace
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Slider Grid showing sample mock items */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stickers.slice(0, 4).map((stick) => (
                  <div 
                    key={stick.id}
                    className="glass-card rounded-2xl p-4 flex flex-col justify-between h-[360px] relative overflow-hidden group cursor-pointer"
                    onClick={navigateToHomeAndOpenLogin}
                  >
                    {/* Holo shining overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-transparent translate-y-[-100%] group-hover:translate-y-[100%] transition-transform duration-1000"></div>
                    
                    {/* Sticker Image Simulated gradient background */}
                    <div className={`w-full h-40 rounded-xl bg-gradient-to-tr ${stick.gradient} relative flex items-center justify-center overflow-hidden border border-white/10 shadow-inner`}>
                      <span className="absolute top-2 left-2 bg-brand-blue-dark/55 text-brand-yellow font-display font-bold text-[10px] px-2 py-0.5 rounded-full border border-brand-yellow/30">
                        {stick.number}
                      </span>
                      <div className="text-5xl drop-shadow-md transform group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                        {stick.album.includes('Copa') ? '⚽' : stick.album.includes('Disney') ? '👑' : stick.album.includes('Marvel') ? '🛡️' : '🎮'}
                      </div>
                      <div className="absolute bottom-1 right-2 text-white/50 text-[9px] font-mono">HOLO DESIGN</div>
                    </div>

                    {/* Metadata */}
                    <div className="space-y-1.5 mt-3 text-left">
                      <span className="text-[9px] font-mono tracking-wider text-brand-yellow uppercase block">{stick.album}</span>
                      <h3 className="font-bold text-white text-base tracking-tight line-clamp-1 group-hover:text-brand-yellow transition-colors">{stick.name}</h3>
                      <p className="text-xs text-slate-400">Vendedor: {stick.sellerName}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-3">
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase">Preço Unidade</span>
                        <p className="text-base font-extrabold text-white">R$ {stick.price.toFixed(2)}</p>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white group-hover:bg-brand-yellow group-hover:text-brand-blue-dark transition-all duration-300 flex items-center gap-1.5 font-bold">
                        Comprar <Plus className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <footer className="pt-10 border-t border-white/5 text-center text-slate-500 text-xs space-y-2">
              <p>© 2026 Figura Repetida S.A. Feito com orgulho nacional 🇧🇷 para colecionadores apaixonados.</p>
              <p className="text-slate-600">Este é um ambiente simulado para trocas de figurinhas de álbuns físicos.</p>
            </footer>

          </div>
        )}


        {/* ======================================================== */}
        {/* 2. COMPRADOR DASHBOARD STATE & OUTSTANDING CATALOG      */}
        {/* ======================================================== */}
        {currentView === 'comprador' && currentUser && (
          <div id="comprador-view-panel" className="space-y-8 animate-fadeIn">
            
            {/* Header / Intro Card */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-yellow/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="text-left space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-green/20 text-emerald-400 rounded-full text-xs font-bold border border-brand-green/30">
                  <UserCheck className="w-3.5 h-3.5" />
                  Painel do Comprador Ativo
                </div>
                <h1 className="font-display font-black text-2xl sm:text-4xl text-white">Olá, {currentUser.name}!</h1>
                <p className="text-slate-300 text-sm max-w-xl">
                  Troque e complete seu álbum com mais facilidade! Explore o catálogo abaixo para adquirir as figurinhas que estão faltando no seu álbum físico. Use o saldo para finalizar suas trocas.
                </p>
              </div>

              {/* Floating Balance Indicator */}
              <div className="bg-gradient-to-br from-brand-blue/40 to-brand-blue-dark/50 p-6 rounded-2xl border border-white/10 flex flex-col items-start gap-1 backdrop-blur-md min-w-[220px]">
                <div className="flex items-center gap-2 text-brand-yellow">
                  <Coins className="w-4 h-4" />
                  <span className="text-xs uppercase tracking-wider font-bold">Meu Saldo Bancário</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">R$ {currentUser.balance.toFixed(2)}</h2>
                <button 
                  onClick={() => {
                    // Demo deposit
                    const updated = users.map(u => {
                      if (u.id === currentUser.id) {
                        const nextBal = u.balance + 100;
                        currentUser.balance = nextBal;
                        return { ...u, balance: nextBal };
                      }
                      return u;
                    });
                    syncAndSave(updated, stickers, sales);
                    showToast('Crédito de R$ 100,00 simulado com sucesso!', 'success');
                  }}
                  className="mt-2 text-[10px] uppercase font-bold text-brand-yellow hover:text-white bg-white/5 hover:bg-white/10 px-2 py-1 rounded transition-all"
                >
                  + Recarregar R$ 100 (Simulação)
                </button>
              </div>
            </div>


            {/* NAVEGATE METADATA FOR HISTORICAL LISTING AND STORE */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* FILTERS COLUMN */}
              <div id="comprador-sidebar-filters" className="lg:col-span-1 space-y-6">
                
                <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-6 text-left">
                  
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <span className="font-display font-bold text-white flex items-center gap-2">
                      <Filter className="w-4 h-4 text-brand-yellow" />
                      Filtros de Busca
                    </span>
                    <button 
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedAlbumFilter('all');
                        setMaxPriceFilter('200');
                        showToast('Filtros limpos.', 'info');
                      }}
                      className="text-xs text-brand-yellow hover:underline"
                    >
                      Limpar
                    </button>
                  </div>

                  {/* Search Query */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 block">Pesquisa Geral</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Nome, número, álbum..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-3 text-sm rounded-xl glass-input placeholder-slate-500"
                      />
                    </div>
                  </div>

                  {/* Album select */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 block">Filtrar por Álbum</label>
                    <select
                      value={selectedAlbumFilter}
                      onChange={(e) => setSelectedAlbumFilter(e.target.value)}
                      className="w-full px-3 py-3 text-sm rounded-xl glass-input bg-brand-blue-dark appearance-none cursor-pointer"
                    >
                      {distinctAlbums.map((alb) => (
                        <option 
                          key={alb} 
                          value={alb} 
                          className="bg-brand-blue-dark text-white"
                        >
                          {alb === 'all' ? '✨ Todos os Álbuns' : alb}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-300">
                      <span>Preço Máximo</span>
                      <span className="text-brand-yellow">R$ {parseFloat(maxPriceFilter || '0').toFixed(2)}</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="200" 
                      step="5"
                      value={maxPriceFilter}
                      onChange={(e) => setMaxPriceFilter(e.target.value)}
                      className="w-full accent-brand-yellow cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>R$ 1.00</span>
                      <span>R$ 200.00</span>
                    </div>
                  </div>

                </div>

                {/* MY COMPRADOR HISTORY PREVIEW */}
                <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4 text-left">
                  <h3 className="font-display font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
                    <History className="w-4 h-4 text-brand-yellow" />
                    Minhas Compras ({myPurchases.length})
                  </h3>

                  {myPurchases.length === 0 ? (
                    <div className="py-6 text-center text-slate-500 space-y-1">
                      <p className="text-sm">Nenhuma compra listada.</p>
                      <p className="text-[10px]">As figurinhas que você comprar aparecerão aqui.</p>
                    </div>
                  ) : (
                    <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                      {myPurchases.map((pc) => (
                        <div key={pc.id} className="bg-white/5 rounded-xl p-3 border border-white/5 hover:border-white/10 text-xs space-y-1.5">
                          <div className="flex justify-between font-bold text-white">
                            <span className="line-clamp-1">{pc.stickerName}</span>
                            <span className="text-brand-yellow">R${(pc.price * pc.quantity).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-slate-400 text-[10px]">
                            <span>{pc.albumName} ({pc.stickerNumber})</span>
                            <span>{pc.quantity} un.</span>
                          </div>
                          <p className="text-[8px] text-slate-500 text-right">{pc.date}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>



              {/* MARKETPLACE ACTIVE LISTING GRID */}
              <div id="comprador-sticker-catalog" className="lg:col-span-3 space-y-6">
                
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-extrabold text-xl text-white flex items-center gap-2">
                    <Grid className="w-5 h-4 text-brand-yellow" />
                    Figurinhas Disponíveis ({filteredStickers.length})
                  </h2>
                  <p className="text-xs text-slate-400">Total cadastrado no sistema: {stickers.length}</p>
                </div>

                {filteredStickers.length === 0 ? (
                  <div className="glass-panel rounded-3xl py-16 text-center space-y-4">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                      <Search className="w-8 h-8 text-slate-500" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">Nenhuma figurinha encontrada</h3>
                      <p className="text-slate-400 text-sm max-w-sm mx-auto mt-1">Tente ajustar seus parâmetros de busca ou alterar o filtro de preço máximo.</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredStickers.map((stick) => (
                      <div 
                        key={stick.id}
                        className="glass-card rounded-2xl p-4 flex flex-col justify-between h-[360px] relative overflow-hidden group cursor-pointer"
                        onClick={() => openBuyModal(stick)}
                      >
                        {/* Shimmer active dynamic reflection */}
                        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-transparent translate-y-[-100%] group-hover:translate-y-[100%] transition-transform duration-1000"></div>

                        {/* Card Image Area */}
                        <div className={`w-full h-40 rounded-xl bg-gradient-to-tr ${stick.gradient} relative flex items-center justify-center overflow-hidden border border-white/10 shadow-inner`}>
                          <span className="absolute top-2 left-2 bg-brand-blue-dark/65 text-brand-yellow font-display font-bold text-xs px-2.5 py-0.5 rounded-full border border-brand-yellow/30">
                            {stick.number}
                          </span>
                          <span className="absolute top-2 right-2 bg-black/40 text-emerald-400 font-mono text-[9px] px-2 py-0.5 rounded-full font-bold">
                            Qtd: {stick.quantity}
                          </span>
                          
                          <div className="text-5xl drop-shadow-md transform group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                            {stick.album.includes('Copa') ? '⚽' : stick.album.includes('Disney') ? '👑' : stick.album.includes('Marvel') ? '🛡️' : '🎮'}
                          </div>
                        </div>

                        {/* Product spec summary info */}
                        <div className="space-y-1.5 mt-3 text-left">
                          <span className="text-[9px] font-mono tracking-wider text-brand-yellow uppercase block">{stick.album}</span>
                          <h3 className="font-bold text-white text-base tracking-tight line-clamp-1 group-hover:text-brand-yellow transition-colors">{stick.name}</h3>
                          <p className="text-xs text-slate-400">Vendedor: {stick.sellerName}</p>
                        </div>

                        {/* CTA buyout details */}
                        <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-3">
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase">Preço Justo</span>
                            <p className="text-lg font-black text-white">R$ {stick.price.toFixed(2)}</p>
                          </div>
                          
                          <button 
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openBuyModal(stick);
                            }}
                            className="bg-brand-yellow text-brand-blue-dark hover:bg-brand-yellow-light font-black text-xs px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
                          >
                            Comprar <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                )}

              </div>

            </div>

          </div>
        )}


        {/* ======================================================== */}
        {/* 3. VENDEDOR PANEL: MANAGE AND REGISTER REPETIDAS         */}
        {/* ======================================================== */}
        {currentView === 'vendedor' && currentUser && (
          <div id="vendedor-view-panel" className="space-y-8 animate-fadeIn">
            
            {/* Vendedor Dashboard Header */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-yellow/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-yellow/10 text-brand-yellow rounded-full text-xs font-bold border border-brand-yellow/30">
                  <Tag className="w-3.5 h-3.5" />
                  Central do Vendedor Parceiro
                </div>
                <h1 className="font-display font-black text-2xl sm:text-4xl text-white">Painel de Vendas — {currentUser.name}</h1>
                <p className="text-slate-300 text-sm max-w-xl">
                  Cadastre as figurinhas repetidas que você possui para vender. Gerencie seu estoque, preços e acompanhe suas receitas acumuladas.
                </p>
              </div>

              {/* Stats overview banner */}
              <div className="flex flex-wrap items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 backdrop-blur-md">
                <div className="text-left py-1 pr-4 sm:pr-8 border-r border-white/10">
                  <span className="text-[10px] text-slate-400 block uppercase">Anunciadas</span>
                  <p className="text-2xl font-black text-white">{myStickers.length}</p>
                </div>
                <div className="text-left py-1 px-4 sm:px-8 border-r border-white/10">
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Vendas Concluídas</span>
                  <p className="text-2xl font-black text-brand-green">
                    {sales.filter(s => s.sellerId === currentUser.id).reduce((acc, s) => acc + s.quantity, 0)}
                  </p>
                </div>
                <div className="text-left py-1 px-2 sm:pl-4">
                  <span className="text-[10px] text-brand-yellow block uppercase font-bold flex items-center gap-1">
                    <Coins className="w-3 h-3 text-brand-yellow" /> Receita Recebida
                  </span>
                  <p className="text-2xl font-black text-brand-yellow">R$ {currentUser.balance.toFixed(2)}</p>
                </div>
              </div>
            </div>


            {/* TWO COLUMN FORM AND LISTINGS LIST */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
              
              {/* PUBLISH NEW ITEM FORM GRID */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-6">
                  
                  <div className="border-b border-white/5 pb-3">
                    <h2 className="font-display font-extrabold text-lg text-white flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-brand-yellow" />
                      Anunciar Nova Figurinha
                    </h2>
                    <p className="text-xs text-slate-400">Preencha os dados do card repetido para disponibilizar na loja</p>
                  </div>

                  <form onSubmit={handlePublishSticker} className="space-y-4">
                    
                    {/* Album Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Álbum Associado *</label>
                      <select 
                        required
                        value={newAlbum}
                        onChange={(e) => setNewAlbum(e.target.value)}
                        className="w-full px-3 py-3 text-sm rounded-xl glass-input bg-brand-blue-dark appearance-none cursor-pointer"
                      >
                        <option value="" className="bg-brand-blue-dark">Selecione o Álbum correspondente</option>
                        <option value="Copa do Mundo Qatar 2022" className="bg-brand-blue-dark">⚽ Copa do Mundo Qatar 2022</option>
                        <option value="Disney 100 Anos" className="bg-brand-blue-dark font-sans">👑 Disney 100 Anos</option>
                        <option value="Marvel Super Heroes" className="bg-brand-blue-dark">🛡️ Marvel Super Heroes</option>
                        <option value="Pokémon Scarlet & Violet" className="bg-brand-blue-dark">🎮 Pokémon Scarlet & Violet</option>
                        <option value="Campeonato Brasileiro 2025" className="bg-brand-blue-dark">🇧🇷 Campeonato Brasileiro 2025</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      
                      {/* Number Code */}
                      <div className="col-span-1 space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">Código/Nº *</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Ex: BRA-10" 
                          value={newNumber}
                          onChange={(e) => setNewNumber(e.target.value)}
                          className="w-full px-3 py-3 text-sm rounded-xl glass-input text-center uppercase"
                        />
                      </div>

                      {/* Name of sticker */}
                      <div className="col-span-2 space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">Nome do Personagem/Jogador *</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Ex: Vinícius Jr." 
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                        />
                      </div>

                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      
                      {/* Price input */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">Preço Unitário (R$) *</label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-3 text-xs font-bold text-slate-400">R$</span>
                          <input 
                            type="number" 
                            required
                            step="0.01"
                            min="0.10"
                            placeholder="0,00" 
                            value={newPrice}
                            onChange={(e) => setNewPrice(e.target.value)}
                            className="w-full pl-9 pr-4 py-3 text-sm rounded-xl glass-input"
                          />
                        </div>
                      </div>

                      {/* Quantity input */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">Quantidade *</label>
                        <input 
                          type="number" 
                          required
                          min="1"
                          placeholder="1" 
                          value={newQuantity}
                          onChange={(e) => setNewQuantity(e.target.value)}
                          className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                        />
                      </div>

                    </div>

                    {/* Choose Card Hologram Background gradient representation */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-300 block">Efeito Holográfico do Card (Borda/Fundo)</label>
                      <div className="flex flex-wrap items-center gap-3">
                        {CARD_GRADIENTS.map((grad, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setNewGradientIdx(idx)}
                            className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${grad} border-2 transition-all transform ${newGradientIdx === idx ? 'border-brand-yellow scale-110 shadow-lg shadow-brand-yellow/30' : 'border-transparent hover:scale-105'}`}
                            title={`Estilo visual ${idx + 1}`}
                          >
                            <span className="text-[10px] drop-shadow-md text-slate-900 font-bold">{idx === 0 ? '✨' : idx === 1 ? '🔥' : idx === 2 ? '⚡' : '💎'}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-brand-yellow hover:bg-brand-yellow-light text-brand-blue-dark font-extrabold text-sm py-4 rounded-xl shadow-lg hover:shadow-brand-yellow/10 transition-all flex items-center justify-center gap-2 mt-2"
                    >
                      <Plus className="w-5 h-5" />
                      Publicar Figurinha no Marketplace
                    </button>

                  </form>

                </div>

              </div>



              {/* "MINHAS FIGURINHAS" GRID PREVIEW (CRUD LISTING) */}
              <div className="lg:col-span-7 space-y-6">
                
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-extrabold text-xl text-white flex items-center gap-2">
                    <List className="w-5 h-4 text-brand-yellow" />
                    Meus Anúncios Ativos ({myStickers.length})
                  </h2>
                </div>

                {myStickers.length === 0 ? (
                  <div className="glass-panel rounded-2xl py-16 text-center space-y-4">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                      <Package className="w-8 h-8 text-slate-600" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-white">Você não anunciou nenhuma figurinha</h3>
                      <p className="text-slate-400 text-xs max-w-xs mx-auto mt-1">Utilize o formulário ao lado para compartilhar suas repetidas e faturar saldo virtual.</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {myStickers.map((stick) => (
                      <div key={stick.id} className="glass-card rounded-2xl p-4 flex flex-col justify-between h-[310px] relative overflow-hidden group border border-white/5">
                        
                        <div className="flex items-start gap-3">
                          {/* Miniature holo visual shape preview */}
                          <div className={`w-16 h-20 rounded-xl bg-gradient-to-tr ${stick.gradient} flex items-center justify-center font-display font-black text-xl flex-shrink-0 relative border border-white/10 shadow-lg`}>
                            <span className="absolute bottom-0 w-full bg-black/60 text-center text-[7px] text-brand-yellow py-0.5 rounded-b-xl">{stick.number}</span>
                            {stick.album.includes('Copa') ? '⚽' : stick.album.includes('Disney') ? '👑' : stick.album.includes('Marvel') ? '🛡️' : '🎮'}
                          </div>

                          <div className="text-left space-y-1">
                            <span className="text-[8px] font-mono tracking-wider text-brand-yellow uppercase block">{stick.album}</span>
                            <h4 className="font-bold text-white text-sm line-clamp-1">{stick.name}</h4>
                            
                            <div className="flex items-center gap-2 pt-1">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${stick.quantity > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                                {stick.quantity > 0 ? `${stick.quantity} unid.` : 'Esgotada'}
                              </span>
                              <span className="text-xs font-medium text-slate-300 font-mono">
                                R$ {stick.price.toFixed(2)} / un
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Summary details */}
                        <div className="border-t border-white/5 pt-3 mt-4 space-y-3">
                          <p className="text-[10px] text-slate-400 text-left">
                            Identificador único: <span className="text-slate-300 font-mono italic">{stick.id}</span>
                          </p>
                          
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => openEditModal(stick)}
                              className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-brand-yellow-light/40 text-slate-200 hover:text-brand-yellow-light px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Editar
                            </button>

                            <button 
                              onClick={() => handleDeleteSticker(stick.id)}
                              className="bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/20 text-rose-400 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remover
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}

              </div>

            </div>

          </div>
        )}


        {/* ======================================================== */}
        {/* 4. PAINEL ADMINISTRATIVO STATE: "admin"                  */}
        {/* ======================================================== */}
        {currentView === 'admin' && currentUser && (
          <div id="admin-view-panel" className="space-y-8 animate-fadeIn">
            
            {/* Admin Banner Header Dashboard */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-yellow/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-yellow/10 text-brand-yellow rounded-full text-xs font-bold border border-brand-yellow/30">
                  <Shield className="w-3.5 h-3.5" />
                  Painel de Controle Administrador Master
                </div>
                <h1 className="font-display font-black text-2xl sm:text-4xl text-white">Administração Figura Repetida</h1>
                <p className="text-slate-300 text-xs sm:text-sm">
                  Acompanhe e audite métricas financeiras globais, regule direitos de acessos de vendedores/compradores e modere os anúncios cadastrados.
                </p>
              </div>

              {/* General Statistics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md w-full md:w-auto">
                <div className="text-center pr-2 border-r border-white/5">
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Usuários</span>
                  <p className="text-xl font-extrabold text-white">{adminStats.totalUsers}</p>
                </div>
                <div className="text-center px-2 sm:border-r border-white/5">
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Figurinhas</span>
                  <p className="text-xl font-extrabold text-white">{adminStats.totalStickers}</p>
                </div>
                <div className="text-center px-2 border-r border-white/5">
                  <span className="text-[9px] text-slate-400 block uppercase font-mono">Vendas</span>
                  <p className="text-xl font-extrabold text-emerald-400">{adminStats.totalSales}</p>
                </div>
                <div className="text-center pl-2">
                  <span className="text-[9px] text-brand-yellow block uppercase font-bold font-mono">Receita</span>
                  <span className="text-sm font-black text-brand-yellow block">R$ {adminStats.simulatedRevenue.toFixed(2)}</span>
                </div>
              </div>
            </div>


            {/* SUBTABS NAVEGATION FOR ADMINISTRATIVE DIVISIONS */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-4">
              <button 
                onClick={() => setAdminTab('dash')}
                className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${adminTab === 'dash' ? 'bg-brand-yellow text-brand-blue-dark' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
              >
                Dashboard Geral
              </button>
              <button 
                onClick={() => setAdminTab('users')}
                className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${adminTab === 'users' ? 'bg-brand-yellow text-brand-blue-dark' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
              >
                Gerenciar Usuários ({users.length})
              </button>
              <button 
                onClick={() => setAdminTab('stickers')}
                className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${adminTab === 'stickers' ? 'bg-brand-yellow text-brand-blue-dark' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
              >
                Anúncios Cadastrados ({stickers.length})
              </button>
              <button 
                onClick={() => setAdminTab('sales')}
                className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${adminTab === 'sales' ? 'bg-brand-yellow text-brand-blue-dark' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
              >
                Histórico Transacional ({sales.length})
              </button>
            </div>


            {/* DYNAMIC TAB COMPONENT OUTPUT */}
            
            {/* A. DASH TAB */}
            {adminTab === 'dash' && (
              <div className="space-y-8 animate-fadeIn text-left">
                
                {/* General Welcome cards banner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-4 right-4 text-brand-yellow opacity-20"><User size={40} /></div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Distribuição do Público</span>
                    <h3 className="text-lg font-bold text-white mt-1 border-b border-white/5 pb-2">Contas por Funções</h3>
                    <div className="space-y-2 mt-4 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Compradores cadastrados:</span>
                        <span className="font-bold text-white">{users.filter(u => u.role === 'comprador').length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">Vendedores ativos:</span>
                        <span className="font-bold text-white">{users.filter(u => u.role === 'vendedor').length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Parceiros master Admin:</span>
                        <span className="font-bold text-brand-yellow">{users.filter(u => u.role === 'admin').length}</span>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-4 right-4 text-brand-green opacity-20"><ShoppingBag size={40} /></div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Estoque Geral de Produtos</span>
                    <h3 className="text-lg font-bold text-white mt-1 border-b border-white/5 pb-2">Distribuição de Capítulos</h3>
                    <div className="space-y-2 mt-4 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">⚽ Álbum da Copa do Qatar:</span>
                        <span className="font-bold text-white">
                          {stickers.filter(s => s.album.includes('Copa')).length} Cards
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">👑 Coleção Disney 100 Anos:</span>
                        <span className="font-bold text-white">
                          {stickers.filter(s => s.album.includes('Disney')).length} Cards
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">🎮 Pokémon & Marvel Comics:</span>
                        <span className="font-bold text-white">
                          {stickers.filter(s => s.album.includes('Pokémon') || s.album.includes('Marvel')).length} Cards
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-4 right-4 text-emerald-400 opacity-20"><Coins size={40} /></div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Lances Realizados</span>
                    <h3 className="text-lg font-bold text-white mt-1 border-b border-white/5 pb-2">Top Transações Recentes</h3>
                    <div className="space-y-3 mt-4 text-xs">
                      {sales.slice(0, 3).map((sale) => (
                        <div key={sale.id} className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                          <div className="line-clamp-1 max-w-[130px]">
                            <p className="font-bold text-white">{sale.stickerName}</p>
                            <p className="text-[9px] text-slate-400">{sale.buyerName}</p>
                          </div>
                          <span className="text-brand-yellow font-bold">R$ {sale.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Main instruction */}
                <div className="glass-panel p-6 rounded-2xl text-slate-300 space-y-4">
                  <h3 className="font-display font-bold text-white text-base">Moderação Geral de Segurança</h3>
                  <p className="text-sm">
                    Utilize as abas superiores para acessar o controle direto de dados. O status Ativo/Inativo afeta o login de compradores/vendedores imediatamente.
                  </p>
                </div>

              </div>
            )}


            {/* B. USERS TABLE TAB */}
            {adminTab === 'users' && (
              <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden text-left animate-fadeIn">
                <div className="p-5 border-b border-white/5 bg-white/5">
                  <h3 className="font-display font-bold text-base text-white">Diretório Global de Usuários</h3>
                  <p className="text-xs text-slate-400">Contas criadas localmente no simulador.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 text-xs uppercase tracking-wider bg-black/20">
                        <th className="px-6 py-4 font-bold">Nome / Avatar</th>
                        <th className="px-6 py-4 font-bold">E-mail</th>
                        <th className="px-6 py-4 font-bold">Função</th>
                        <th className="px-6 py-4 font-bold">Saldo Virtual</th>
                        <th className="px-6 py-4 font-bold">Status</th>
                        <th className="px-6 py-4 font-bold text-right">Controles</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-white/5 transition-all">
                          <td className="px-6 py-4 flex items-center gap-3">
                            <img src={u.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop'} alt="" className="w-9 h-9 rounded-full object-cover border border-slate-500" />
                            <span className="font-bold text-white">{u.name}</span>
                          </td>
                          <td className="px-6 py-4 font-mono text-xs">{u.email}</td>
                          <td className="px-6 py-4 uppercase text-xs font-mono font-bold text-brand-yellow">
                            {u.role}
                          </td>
                          <td className="px-6 py-4 font-bold">
                            R$ {u.balance.toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${u.status === 'ativo' ? 'bg-brand-green/20 text-emerald-400 border border-brand-green/30' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'}`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {u.role !== 'admin' ? (
                              <button
                                onClick={() => handleToggleUserStatus(u.id)}
                                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${u.status === 'ativo' ? 'bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/20' : 'bg-brand-green/10 hover:bg-brand-green/20 text-emerald-400 border border-brand-green/20'}`}
                              >
                                {u.status === 'ativo' ? 'Deletar/Desativar' : 'Reativar'}
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic">Protegido</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}


            {/* C. ALL STICKERS MODERATION */}
            {adminTab === 'stickers' && (
              <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden text-left animate-fadeIn">
                <div className="p-5 border-b border-white/5 bg-white/5">
                  <h3 className="font-display font-bold text-base text-white">Moderação de Anúncios</h3>
                  <p className="text-xs text-slate-400">Clique em Remover para apagar o anúncio de forma imediata do marketplace.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 text-xs uppercase tracking-wider bg-black/20">
                        <th className="px-6 py-4 font-bold">Figurinha</th>
                        <th className="px-6 py-4 font-bold">Álbum</th>
                        <th className="px-6 py-4 font-bold">Número</th>
                        <th className="px-6 py-4 font-bold">Preço</th>
                        <th className="px-6 py-4 font-bold">Vendedor Proprietário</th>
                        <th className="px-6 py-4 font-bold">Status</th>
                        <th className="px-6 py-4 font-bold text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {stickers.map((s) => (
                        <tr key={s.id} className="hover:bg-white/5 transition-all">
                          <td className="px-6 py-4 font-bold text-white">{s.name}</td>
                          <td className="px-6 py-4 text-slate-300">{s.album}</td>
                          <td className="px-6 py-4 font-mono font-bold text-brand-yellow text-xs">{s.number}</td>
                          <td className="px-6 py-4 font-semibold text-white">R$ {s.price.toFixed(2)}</td>
                          <td className="px-6 py-4 text-xs text-slate-400">
                            {s.sellerName} <span className="font-mono text-[9px]">({s.sellerId.substring(0, 5)}...)</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.quantity > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                              {s.quantity > 0 ? `Disponível (${s.quantity})` : 'Esgotado'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDeleteSticker(s.id)}
                              className="bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/20 text-rose-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                            >
                              Remover
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}


            {/* D. TRANSACTION HISTORIC TAB */}
            {adminTab === 'sales' && (
              <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden text-left animate-fadeIn">
                <div className="p-5 border-b border-white/5 bg-white/5">
                  <h3 className="font-display font-bold text-base text-white">Relatório Geral de Transações</h3>
                  <p className="text-xs text-slate-400">Registo consolidado de todas as transferências de propriedade.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 text-xs uppercase tracking-wider bg-black/20">
                        <th className="px-6 py-4 font-bold">ID Transação</th>
                        <th className="px-6 py-4 font-bold">Figurinha Adquirida</th>
                        <th className="px-6 py-4 font-bold">Comprador</th>
                        <th className="px-6 py-4 font-bold">Vendedor</th>
                        <th className="px-6 py-4 font-bold">Preço Unitário</th>
                        <th className="px-6 py-4 font-bold">Qtd</th>
                        <th className="px-6 py-4 font-bold">Total Pago</th>
                        <th className="px-6 py-4 font-bold">Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {sales.map((sl) => (
                        <tr key={sl.id} className="hover:bg-white/5 transition-all text-xs">
                          <td className="px-6 py-4 font-mono font-bold text-slate-500">{sl.id}</td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-white">{sl.stickerName}</div>
                            <div className="text-[10px] text-slate-400">{sl.albumName} ({sl.stickerNumber})</div>
                          </td>
                          <td className="px-6 py-4 font-semibold text-white">{sl.buyerName}</td>
                          <td className="px-6 py-4 text-slate-300">{sl.sellerName}</td>
                          <td className="px-6 py-4 text-slate-300 font-mono">R$ {sl.price.toFixed(2)}</td>
                          <td className="px-6 py-4 font-bold">{sl.quantity}</td>
                          <td className="px-6 py-4 text-brand-yellow font-black font-mono">
                            R$ {(sl.price * sl.quantity).toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-slate-500 font-mono">{sl.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

      </main>



      {/* ======================================================== */}
      {/* MODAL WINDOWS                                            */}
      {/* ======================================================== */}

      {/* 1. GLASS LOGIN AND REGISTER MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Backdrop blur overlay */}
          <div 
            onClick={() => setIsLoginModalOpen(false)}
            className="absolute inset-0 bg-slate-950/85 backdrop-blur-md transition-all"
          ></div>

          {/* Modal Container */}
          <div className="relative w-full max-w-lg rounded-3xl glass-modal p-6 sm:p-8 space-y-6 animate-scaleUp z-10 border border-white/20 select-none text-left">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-yellow font-display font-black text-brand-blue-dark flex items-center justify-center text-xs">
                  🇧🇷
                </div>
                <div>
                  <h3 className="font-display font-black text-xl text-white">
                    {isRegistering ? 'Criar Nova Conta' : 'Acesse a Plataforma'}
                  </h3>
                  <p className="text-[10px] text-brand-yellow uppercase tracking-widest font-semibold">Figura Repetida</p>
                </div>
              </div>

              <button 
                onClick={() => setIsLoginModalOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Switch Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-white/5 rounded-xl">
              <button 
                type="button"
                onClick={() => setIsRegistering(false)}
                className={`py-2 text-xs font-bold uppercase rounded-lg transition-all ${!isRegistering ? 'bg-brand-yellow text-brand-blue-dark shadow' : 'text-slate-400 hover:text-white'}`}
              >
                Possuo Login
              </button>
              <button 
                type="button"
                onClick={() => setIsRegistering(true)}
                className={`py-2 text-xs font-bold uppercase rounded-lg transition-all ${isRegistering ? 'bg-brand-yellow text-brand-blue-dark shadow' : 'text-slate-400 hover:text-white'}`}
              >
                Criar Conta
              </button>
            </div>

            {/* Form body */}
            {!isRegistering ? (
              // Login Form
              <form onSubmit={handleLoginSubmit} className="space-y-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">E-mail Cadastrado</label>
                  <input 
                    type="email" 
                    required
                    placeholder="comprador@figurinha.com" 
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-300">Senha</label>
                    <span className="text-[10px] text-brand-yellow hover:underline cursor-pointer">Esqueceu a senha?</span>
                  </div>
                  <input 
                    type="password" 
                    required
                    placeholder="••••••" 
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-brand-yellow hover:bg-brand-yellow-light text-brand-blue-dark font-black text-sm py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  Confirmar Login <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              // Register Form
              <form onSubmit={handleRegisterSubmit} className="space-y-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Nome Completo</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Roberta Santos" 
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Endereço de E-mail</label>
                  <input 
                    type="email" 
                    required
                    placeholder="exemplo@gmail.com" 
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Senha de Acesso</label>
                    <input 
                      type="password" 
                      required
                      placeholder="Mínimo 6 dígitos" 
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Tipo da Conta</label>
                    <select
                      value={registerRole}
                      onChange={(e) => setRegisterRole(e.target.value as UserRole)}
                      className="w-full px-3 py-3 text-sm rounded-xl glass-input bg-brand-blue-dark text-white cursor-pointer"
                    >
                      <option value="comprador" className="bg-brand-blue-dark text-white">🛍️ Comprador</option>
                      <option value="vendedor" className="bg-brand-blue-dark text-white">🏷️ Vendedor</option>
                    </select>
                  </div>

                </div>

                <button 
                  type="submit"
                  className="w-full bg-brand-yellow hover:bg-brand-yellow-light text-brand-blue-dark font-black text-sm py-4 rounded-xl shadow-lg transition-all"
                >
                  Criar Minha Conta Grátis
                </button>
              </form>
            )}

            {/* QUICK ATALHOS ACCORDING TO USER REQ MANDATE */}
            <div className="border-t border-white/5 pt-4 space-y-3">
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-brand-yellow block flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-brand-yellow" /> Acesso rápido para teste:
              </span>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button 
                  type="button"
                  onClick={() => handleFastLogin('comprador')}
                  className="bg-white/5 hover:bg-white/10 text-xs py-2 px-2 rounded-xl text-slate-200 border border-white/5 hover:border-brand-yellow/30 text-center flex items-center justify-center gap-1.5 transition-all font-semibold"
                >
                  🛒 Comprador
                </button>
                <button 
                  type="button"
                  onClick={() => handleFastLogin('vendedor')}
                  className="bg-white/5 hover:bg-white/10 text-xs py-2 px-2 rounded-xl text-slate-200 border border-white/5 hover:border-brand-yellow/30 text-center flex items-center justify-center gap-1.5 transition-all font-semibold"
                >
                  🏷️ Vendedor
                </button>
                <button 
                  type="button"
                  onClick={() => handleFastLogin('admin')}
                  className="bg-white/5 hover:bg-white/10 text-xs py-2 px-2 rounded-xl text-slate-200 border border-white/5 hover:border-brand-yellow/30 text-center flex items-center justify-center gap-1.5 transition-all font-semibold"
                >
                  ⚙️ Admin
                </button>
              </div>
            </div>

          </div>
        </div>
      )}


      {/* 2. EDIT STICKER MODAL DETAIL (SELLER PANEL CRUD PART) */}
      {isEditModalOpen && selectedStickerToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsEditModalOpen(false)} className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"></div>
          
          <div className="relative w-full max-w-md rounded-2xl glass-modal p-6 text-left border border-white/20 space-y-5 z-10 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-brand-yellow" />
                Editar Figuras Anunciadas
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>

            <form onSubmit={handleSaveEditSticker} className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Alterar Nome da Figurinha</label>
                <input 
                  type="text" 
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Novo Preço (R$)</label>
                  <input 
                    type="number" 
                    required
                    step="0.01"
                    min="0.10"
                    placeholder="0.00"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Estoque Disponível</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(e.target.value)}
                    className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                  />
                </div>

              </div>

              <button 
                type="submit"
                className="w-full bg-brand-yellow hover:bg-brand-yellow-light text-brand-blue-dark font-black text-sm py-4 rounded-xl transition-all"
              >
                Salvar Alterações
              </button>

            </form>

          </div>
        </div>
      )}


      {/* 3. CONFIRM PURCHASE MODAL DIALOG (BUYER PANEL SIMULATION) */}
      {isBuyModalOpen && selectedStickerToBuy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsBuyModalOpen(false)} className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"></div>
          
          <div className="relative w-full max-w-md rounded-3xl glass-modal p-6 text-left border border-white/20 space-y-6 z-10 animate-scaleUp">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-yellow" />
                Confirmar Compra
              </h3>
              <button onClick={() => setIsBuyModalOpen(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>

            {/* Card Graphic View inside Modal context */}
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex items-center gap-4">
              <div className={`w-20 h-28 rounded-2xl bg-gradient-to-tr ${selectedStickerToBuy.gradient} flex items-center justify-center text-4xl relative border border-white/15 flex-shrink-0`}>
                <span className="absolute bottom-1 w-[90%] bg-black/60 text-center text-[8px] text-brand-yellow rounded-lg py-0.5">{selectedStickerToBuy.number}</span>
                {selectedStickerToBuy.album.includes('Copa') ? '⚽' : selectedStickerToBuy.album.includes('Disney') ? '👑' : selectedStickerToBuy.album.includes('Marvel') ? '🛡️' : '🎮'}
              </div>

              <div className="text-left space-y-1">
                <span className="text-[9px] font-mono tracking-wider text-brand-yellow uppercase block">{selectedStickerToBuy.album}</span>
                <h4 className="font-black text-white text-base leading-tight">{selectedStickerToBuy.name}</h4>
                <p className="text-xs text-slate-400">Anunciado por: {selectedStickerToBuy.sellerName}</p>
                <p className="text-[11px] text-brand-yellow-light font-black mt-2">
                  Preço unitário: R$ {selectedStickerToBuy.price.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Quantity select inputs */}
            <div className="space-y-4">
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-300 block">Quantidade a Adquirir</label>
                  <p className="text-[10px] text-slate-500">Unidades em estoque: {selectedStickerToBuy.quantity}</p>
                </div>
                
                {/* Plus Minus inputs */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setBuyQuantity(prev => Math.max(1, prev - 1))}
                    disabled={buyQuantity <= 1}
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-center font-bold text-white transition-all disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="text-lg font-mono font-black text-white px-3">{buyQuantity}</span>
                  <button 
                    onClick={() => setBuyQuantity(prev => Math.min(selectedStickerToBuy.quantity, prev + 1))}
                    disabled={buyQuantity >= selectedStickerToBuy.quantity}
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-center font-bold text-white transition-all disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Total estimation ledger */}
              <div className="bg-brand-green/10 border border-brand-green/20 rounded-2xl p-4 flex justify-between items-center">
                <span className="text-sm text-slate-300">Valor Total Estimado:</span>
                <span className="text-xl font-black text-emerald-400 font-mono">
                  R$ {(selectedStickerToBuy.price * buyQuantity).toFixed(2)}
                </span>
              </div>

            </div>

            {/* CTA action buttons */}
            <div className="space-y-3 pt-2">
              <button 
                onClick={handleConfirmPurchase}
                className="w-full bg-brand-yellow hover:bg-brand-yellow-light text-brand-blue-dark font-black tracking-wide text-sm py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" /> Finalizar Compra Simulado
              </button>
              
              <div className="text-center text-[10px] text-slate-500">
                Seu saldo atual após a compra será: <span className="text-slate-300 font-mono font-bold">R$ {currentUser ? (currentUser.balance - (selectedStickerToBuy.price * buyQuantity)).toFixed(2) : '0,00'}</span>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
