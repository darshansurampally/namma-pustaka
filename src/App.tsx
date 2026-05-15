/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Book as BookIcon, 
  Search, 
  Filter, 
  Trophy, 
  User, 
  QrCode, 
  Plus, 
  ChevronRight, 
  Star, 
  Clock, 
  LogOut,
  ChevronLeft,
  LayoutDashboard,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isPast, addDays, parseISO } from 'date-fns';
import { cn } from './lib/utils';
import { 
  Book, 
  Category, 
  INITIAL_BOOKS, 
  INITIAL_LEADERBOARD, 
  Transaction, 
  StudentStats 
} from './types';

// --- Components ---

const Badge = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", className)}>
    {children}
  </span>
);

function BookCard({ book, onClick }: { book: Book, onClick: () => void, key?: React.Key }) {
  return (
    <motion.div 
      whileHover={{ y: -8, rotateY: -10 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="cursor-pointer group flex flex-col items-center book-perspective"
    >
      <div className="relative w-32 md:w-36 aspect-[2/3] book-3d">
        <div className="absolute inset-y-0 left-0 w-2 bg-black/20 z-10 rounded-l-sm" />
        <div className="w-full h-full rounded-sm overflow-hidden bg-amber-100 shadow-xl shadow-black/30 relative border-l border-white/20">
          <img 
            src={book.coverUrl} 
            alt={book.title} 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-transparent pointer-events-none" />
        </div>
        {book.availableCount === 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-20">
            <span className="text-[10px] font-black text-white uppercase tracking-widest -rotate-45 border-2 border-white px-2 py-1">Borrowed</span>
          </div>
        )}
      </div>
      <div className="mt-3 text-center px-2 max-w-[140px]">
        <h3 className="font-serif font-bold text-sm text-[#3E2723] leading-tight line-clamp-2">{book.title}</h3>
        <p className="text-[10px] text-[#8D6E63] mt-1 font-medium italic opacity-70">{book.author}</p>
        <div className="flex items-center justify-center gap-0.5 mt-1.5">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={cn(
                "w-2.5 h-2.5",
                i < Math.floor(book.rating) ? "text-amber-500 fill-amber-500" : "text-amber-200 fill-amber-200"
              )} 
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function Shelf({ title, books, onBookClick }: { title: string, books: Book[], onBookClick: (book: Book) => void, key?: React.Key }) {
  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="font-serif text-2xl font-bold text-[#5D4037]">{title}</h2>
        <div className="h-[2px] flex-1 bg-amber-900/10 mx-6 rounded-full" />
        <span className="text-[10px] font-bold text-[#8D6E63] uppercase tracking-widest">{books.length} Books</span>
      </div>
      
      <div className="library-shelf flex items-end gap-6 md:gap-10 overflow-x-auto no-scrollbar pt-6 pb-2 px-2">
        {books.map((book) => (
          <BookCard key={book.id} book={book} onClick={() => onBookClick(book)} />
        ))}
        {books.length === 0 && (
          <div className="w-full py-10 flex flex-col items-center justify-center text-[#8D6E63]/40 italic text-sm">
            This shelf is currently empty
          </div>
        )}
      </div>
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: (role: 'student' | 'teacher' | 'admin') => void }) {
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [passcode, setPasscode] = useState('');

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 bg-cover bg-center border-[20px] border-[#3E2723]" style={{ backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(253, 251, 247, 0.9) 0%, rgba(253, 251, 247, 0.95) 100%), url(https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=2070&auto=format&fit=crop)' }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white border-8 border-[#5D4037] p-10 rounded-[3rem] shadow-2xl space-y-10"
      >
        <div className="text-center space-y-3">
          <div className="w-20 h-20 bg-[#5D4037] rounded-3xl flex items-center justify-center mx-auto shadow-2xl transform -rotate-3">
            <BookIcon className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl font-serif font-black text-[#5D4037]">Namma-Pustaka</h1>
          <p className="text-[#8D6E63] font-bold text-xs uppercase tracking-widest italic leading-relaxed">The Sacred Archives of Rural Wisdom</p>
        </div>

        <div className="space-y-6">
          <div className="bg-amber-50 p-1.5 rounded-2xl flex border-2 border-amber-900/5">
            {(['student', 'teacher', 'admin'] as const).map((role) => (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={cn(
                  "flex-1 py-3 rounded-xl text-[10px] font-black transition-all uppercase tracking-[0.2em]",
                  selectedRole === role 
                    ? "bg-[#5D4037] text-white shadow-xl" 
                    : "text-[#8D6E63] hover:text-[#5D4037]"
                )}
              >
                {role}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <label className="text-[10px] text-[#A1887F] font-black uppercase tracking-[0.3em] ml-2">
              {selectedRole === 'student' ? 'Patron Identity (USN)' : 'Guardian Passphrase'}
            </label>
            <div className="relative">
              {selectedRole === 'student' ? <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A1887F]" /> : <AlertCircle className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A1887F]" />}
              <input 
                type={selectedRole === 'student' ? "text" : "password"}
                placeholder={selectedRole === 'student' ? "e.g. 1MV22CS..." : "••••••••"}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full bg-white border-2 border-amber-900/5 rounded-2xl py-5 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-bold placeholder:italic"
              />
            </div>
          </div>

          <button 
            onClick={() => onLogin(selectedRole)}
            className="w-full bg-[#5D4037] text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-xs shadow-2xl shadow-[#5D4037]/40 hover:bg-[#3E2723] active:scale-95 transition-all border-b-4 border-[#3E2723]"
          >
            Enter Sanctuary
          </button>
        </div>

        <div className="text-center pt-4 border-t border-amber-900/5">
          <p className="text-[9px] text-[#A1887F] font-black uppercase tracking-[0.3em] italic">
            Part of the MindMatrix Global Education Initiative
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [userRole, setUserRole] = useState<'student' | 'teacher' | 'admin' | null>(null);
  const [activeTab, setActiveTab] = useState<'catalog' | 'leaderboard' | 'actions' | 'profile'>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  // Filtered books based on search and category
  const filteredBooks = useMemo(() => {
    return books.filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           book.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || book.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [books, searchQuery, selectedCategory]);

  const categoriesOnShelf = useMemo(() => {
    if (selectedCategory !== 'All') return [selectedCategory as Category];
    return ['Story', 'Science', 'History', 'Languages'] as Category[];
  }, [selectedCategory]);

  const handleLogin = (role: 'student' | 'teacher' | 'admin') => {
    setUserRole(role);
    setActiveTab('catalog');
  };

  const handleLogout = () => {
    setUserRole(null);
    setActiveTab('catalog');
  };

  // Handle Borrowing
  const handleBorrow = (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    if (!book || book.availableCount <= 0) return;

    const newTransaction: Transaction = {
      id: `T${Date.now()}`,
      bookId,
      studentId: 'S-DEMO',
      studentName: 'Darshan S.',
      borrowDate: new Date().toISOString(),
      returnDate: addDays(new Date(), 14).toISOString(),
      status: 'Issued'
    };

    setTransactions([...transactions, newTransaction]);
    setBooks(books.map(b => 
      b.id === bookId ? { ...b, availableCount: b.availableCount - 1 } : b
    ));
    setShowQRModal(true);
    setTimeout(() => setShowQRModal(false), 2000); // Simulate QR scan completion
  };

  const handleReturn = (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;

    setTransactions(prev => prev.map(t => 
      t.id === transactionId ? { ...t, status: 'Returned' as const } : t
    ));
    setBooks(prev => prev.map(b => 
      b.id === transaction.bookId ? { ...b, availableCount: b.availableCount + 1 } : b
    ));
  };

  if (!userRole) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#3E2723] font-sans selection:bg-amber-100 selection:text-amber-900 border-[16px] border-[#5D4037] sm:border-[24px]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-amber-900/10">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#5D4037] rounded-sm flex items-center justify-center shadow-lg transform -rotate-1">
              <BookIcon className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-black tracking-tight text-[#5D4037]">Namma-Pustaka</h1>
              <p className="text-[10px] text-[#8D6E63] font-bold uppercase tracking-[0.3em] -mt-1">The Knowledge Sanctuary</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] font-bold text-amber-900/40 uppercase tracking-widest leading-none mb-1">Patron Level</span>
              <span className="text-xs font-black text-[#5D4037] uppercase tracking-wider">{userRole}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="w-10 h-10 flex items-center justify-center hover:bg-amber-50 rounded-full text-amber-900 transition-colors border border-amber-900/10"
              title="Leave Library"
            >
              <LogOut className="w-4 h-4 rotate-180" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-6 py-10 pb-32">
        
        {/* Search bar (only in Catalog) */}
        {activeTab === 'catalog' && (
          <div className="space-y-6 mb-16">
            <div className="relative group max-w-2xl mx-auto">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A1887F] group-focus-within:text-[#5D4037] transition-colors" />
              <input 
                type="text"
                placeholder="Find a scroll, a book, or a map..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border-2 border-amber-900/5 rounded-full py-5 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all shadow-xl shadow-black/5 font-medium placeholder:italic mb-6"
              />
              
              <div className="flex items-center justify-center gap-3 overflow-x-auto no-scrollbar pb-2">
                {['All', 'Story', 'Science', 'History', 'Languages'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat as any)}
                    className={cn(
                      "px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all border-2",
                      selectedCategory === cat 
                        ? "bg-[#5D4037] text-white border-[#5D4037] shadow-lg shadow-[#5D4037]/30" 
                        : "bg-white text-[#8D6E63] border-amber-900/10 hover:bg-amber-50"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === 'catalog' && (
            <motion.div 
              key="catalog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {activeTab === 'catalog' && searchQuery === '' ? (
                 categoriesOnShelf.map(category => (
                   <Shelf 
                     key={category} 
                     title={category} 
                     books={books.filter(b => b.category === category)} 
                     onBookClick={setSelectedBook}
                   />
                 ))
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-y-12 gap-x-6">
                   {filteredBooks.map((book) => (
                     <BookCard key={book.id} book={book} onClick={() => setSelectedBook(book)} />
                   ))}
                </div>
              )}
              
              {filteredBooks.length === 0 && (
                <div className="py-20 text-center">
                  <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Search className="w-10 h-10 text-amber-200" />
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-[#5D4037]">The archives are empty.</h3>
                  <p className="text-[#8D6E63] mt-2">Try adjusting your search to find what you seek.</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'leaderboard' && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto"
            >
              <div className="text-center mb-12">
                 <Badge className="bg-amber-100 text-amber-900 mb-4 px-4 py-1">Scholastic Records</Badge>
                 <h2 className="text-4xl font-serif font-black text-[#3E2723]">Hall of Knowledge</h2>
                 <div className="w-20 h-1 bg-amber-900/20 mx-auto mt-4 rounded-full" />
              </div>

              <div className="space-y-4">
                {INITIAL_LEADERBOARD.map((student, idx) => (
                  <motion.div 
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    key={student.id}
                    className="bg-white p-6 rounded-2xl border-l-[6px] border-[#5D4037] flex items-center justify-between shadow-xl shadow-black/5 hover:translate-x-2 transition-transform"
                  >
                    <div className="flex items-center gap-6">
                      <span className="font-serif text-3xl font-black text-[#5D4037]/20 w-8">{idx + 1}</span>
                      <div>
                        <h3 className="font-bold text-lg text-[#5D4037]">{student.name}</h3>
                        <p className="text-[10px] text-[#A1887F] font-bold uppercase tracking-wider">{student.class}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                       <div className="text-center">
                          <p className="text-2xl font-serif font-black text-[#5D4037]">{student.booksRead}</p>
                          <p className="text-[8px] text-[#8D6E63] font-black uppercase tracking-widest">Scrolls</p>
                       </div>
                       <div className="text-center hidden sm:block">
                          <p className="text-2xl font-serif font-black text-amber-600">{student.pagesRead}</p>
                          <p className="text-[8px] text-amber-800 font-black uppercase tracking-widest">Wisdom</p>
                       </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'actions' && (
            <motion.div
              key="actions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-serif font-black text-[#5D4037]">Current Loans</h2>
                <Badge className="bg-amber-100 text-amber-900 px-4 py-1">{transactions.filter(t => t.status === 'Issued').length} Active</Badge>
              </div>
              
              <div className="grid gap-6">
                {transactions.length === 0 ? (
                  <div className="py-24 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center">
                      <Clock className="w-8 h-8 text-amber-200" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-[#5D4037]/40 italic">You hold no borrowed knowledge.</h3>
                  </div>
                ) : (
                  transactions.map((tx) => {
                    const book = books.find(b => b.id === tx.bookId);
                    const isOverdue = tx.status === 'Issued' && isPast(parseISO(tx.returnDate));
                    
                    return (
                      <div key={tx.id} className="bg-white rounded-3xl p-6 border-2 border-amber-900/5 shadow-xl flex flex-col sm:flex-row items-center gap-6">
                        <div className="w-24 h-36 rounded-sm bg-amber-50 overflow-hidden shrink-0 shadow-lg book-perspective">
                           <img src={book?.coverUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                          <Badge className="bg-amber-100 text-amber-800 mb-2">{book?.category}</Badge>
                          <h3 className="text-xl font-serif font-bold text-[#5D4037] mb-1">{book?.title}</h3>
                          <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-3">
                            <div>
                              <p className="text-[9px] text-[#A1887F] font-bold uppercase tracking-widest">Borrowed On</p>
                              <p className="text-xs font-bold text-[#5D4037]">{format(parseISO(tx.borrowDate), 'PP')}</p>
                            </div>
                            <div>
                              <p className="text-[9px] text-[#A1887F] font-bold uppercase tracking-widest">Return By</p>
                              <p className={cn(
                                "text-xs font-black",
                                isOverdue ? "text-red-600" : "text-[#5D4037]"
                              )}>
                                {format(parseISO(tx.returnDate), 'PP')}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {tx.status === 'Issued' ? (
                            <button 
                              onClick={() => handleReturn(tx.id)}
                              className="bg-[#5D4037] text-white px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-[#3E2723] transition-colors shadow-lg shadow-[#5D4037]/20 flex items-center gap-2"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Return Book
                            </button>
                          ) : (
                            <Badge className="bg-emerald-100 text-emerald-700 px-6 py-3 rounded-full">Returned</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {(userRole === 'teacher' || userRole === 'admin') && (
                <div className="mt-20 p-10 bg-[#5D4037] rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                  <div className="relative z-10">
                    <h2 className="text-3xl font-serif font-black mb-2">Staff Chambers</h2>
                    <p className="text-amber-100/60 font-medium mb-8">Administrative tools for library maintenance.</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-6 rounded-2xl flex items-center justify-between group transition-all">
                        <div className="flex items-center gap-4">
                           <div className="p-3 bg-amber-400 rounded-xl text-amber-900 group-hover:scale-110 transition-transform">
                              <Plus className="w-6 h-6" />
                           </div>
                           <div className="text-left">
                              <p className="font-bold">Catalog Entry</p>
                              <p className="text-[10px] text-white/50 uppercase font-bold tracking-widest">Add New Book</p>
                           </div>
                        </div>
                        <ChevronRight className="w-5 h-5 opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </button>
                      
                      <button className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-6 rounded-2xl flex items-center justify-between group transition-all">
                        <div className="flex items-center gap-4">
                           <div className="p-3 bg-indigo-400 rounded-xl text-indigo-900 group-hover:scale-110 transition-transform">
                              <QrCode className="w-6 h-6" />
                           </div>
                           <div className="text-left">
                              <p className="font-bold">Loan Ledger</p>
                              <p className="text-[10px] text-white/50 uppercase font-bold tracking-widest">Issue New Loan</p>
                           </div>
                        </div>
                        <ChevronRight className="w-5 h-5 opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </button>

                      {userRole === 'admin' && (
                        <button className="sm:col-span-2 bg-[#A1887F] hover:bg-[#8D6E63] p-6 rounded-2xl flex items-center justify-between group transition-all border border-white/10 shadow-xl">
                          <div className="flex items-center gap-4 text-[#3E2723]">
                             <div className="p-3 bg-white/20 rounded-xl">
                                <LayoutDashboard className="w-6 h-6" />
                             </div>
                             <div className="text-left">
                                <p className="font-black text-lg">Sanctuary Analytics</p>
                                <p className="text-[10px] text-[#3E2723]/60 uppercase font-bold tracking-widest">District Intelligence Portal</p>
                             </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-current opacity-30 group-hover:opacity-100" />
                        </button>
                      )}
                    </div>
                  </div>
                  <BookIcon className="absolute right-[-20px] bottom-[-20px] w-64 h-64 text-white/5 rotate-12" />
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white p-12 rounded-[4rem] border-2 border-amber-900/5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-[#5D4037]" />
                
                <div className="relative pt-8 flex flex-col items-center">
                  <div className="w-32 h-32 bg-white rounded-full p-2 shadow-2xl ring-4 ring-amber-50">
                    <div className="w-full h-full bg-amber-100 rounded-full flex items-center justify-center">
                      <User className="w-16 h-16 text-[#5D4037]" />
                    </div>
                  </div>

                  <div className="mt-8 text-center space-y-2">
                    <h2 className="text-3xl font-serif font-black text-[#3E2723]">Darshan Surampally</h2>
                    <p className="text-amber-800 font-bold bg-amber-100 px-4 py-1 rounded-full text-xs inline-block">USN: 1MV22CS053</p>
                  </div>

                  <div className="grid grid-cols-3 gap-8 w-full mt-12 bg-amber-50/50 p-8 rounded-[2rem]">
                    <div className="text-center">
                       <p className="text-3xl font-serif font-black text-[#5D4037]">12</p>
                       <p className="text-[9px] text-[#8D6E63] font-black uppercase tracking-widest">Library Visits</p>
                    </div>
                    <div className="text-center border-x border-amber-900/10">
                       <p className="text-3xl font-serif font-black text-emerald-800">14</p>
                       <p className="text-[9px] text-emerald-600 font-black uppercase tracking-widest">Wisdom Keys</p>
                    </div>
                    <div className="text-center">
                       <p className="text-3xl font-serif font-black text-indigo-800">42</p>
                       <p className="text-[9px] text-indigo-600 font-black uppercase tracking-widest">Achievements</p>
                    </div>
                  </div>

                  <div className="w-full mt-12 space-y-4">
                     <h3 className="text-xs font-black text-[#A1887F] uppercase tracking-[0.2em] px-2 text-center">Recent Achievements</h3>
                     <div className="flex flex-wrap justify-center gap-3">
                        {['First Loan', 'Weekly Streak', 'History Buff', 'Reviewer'].map(achievement => (
                          <div key={achievement} className="bg-white px-4 py-2 rounded-xl text-[10px] font-bold text-[#5D4037] border border-amber-900/5 shadow-sm">
                            🏆 {achievement}
                          </div>
                        ))}
                     </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 px-6 pb-8 pointer-events-none">
        <div className="max-w-md mx-auto bg-[#3E2723] border border-white/20 rounded-[2.5rem] h-20 flex items-center justify-around px-4 shadow-2xl pointer-events-auto">
          <NavButton 
            active={activeTab === 'catalog'} 
            onClick={() => setActiveTab('catalog')} 
            icon={<LayoutDashboard className="w-6 h-6" />} 
            label="Archives" 
          />
          <NavButton 
            active={activeTab === 'leaderboard'} 
            onClick={() => setActiveTab('leaderboard')} 
            icon={<Trophy className="w-6 h-6" />} 
            label="Sanctum" 
          />
          <NavButton 
            active={activeTab === 'actions'} 
            onClick={() => setActiveTab('actions')} 
            icon={<QrCode className="w-6 h-6" />} 
            label="Ledger" 
          />
          <NavButton 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')} 
            icon={<User className="w-6 h-6" />} 
            label="Scribe" 
          />
        </div>
      </nav>

      {/* Modals */}
      <AnimatePresence>
        {selectedBook && (
          <BookDetailModal 
            book={selectedBook} 
            onClose={() => setSelectedBook(null)}
            onBorrow={() => handleBorrow(selectedBook.id)}
          />
        )}
        
        {showQRModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl space-y-6"
            >
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-900">Success!</h3>
                <p className="text-slate-500 font-medium">QR Scanned successfully. The book has been issued to your profile.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// (This section is moved to Subcomponents part below or just deleted here if redundant)


function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-1 transition-all duration-300",
        active ? "text-amber-400 scale-110" : "text-white/40 hover:text-white/60"
      )}
    >
      <div className={cn(
        "relative p-2 rounded-xl transition-all",
        active && "bg-white/10"
      )}>
        {icon}
        {active && <motion.div layoutId="nav-dot" className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-amber-400 rounded-full" />}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}

// (The rest of components like BookCard etc were moved up)

function BookDetailModal({ book, onClose, onBorrow }: { book: Book, onClose: () => void, onBorrow: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#3E2723]/80 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
    >
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="bg-[#FDFBF7] w-full max-w-2xl md:rounded-[3rem] rounded-t-[3rem] overflow-hidden shadow-2xl relative border-t-8 md:border-8 border-[#5D4037]"
      >
        <div className="flex flex-col md:flex-row">
          <div className="w-full md:w-2/5 h-64 md:h-auto bg-amber-50 relative group">
            <img src={book.coverUrl} alt="" className="w-full h-full object-cover shadow-2xl" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#5D4037]/40 to-transparent" />
            <button 
              onClick={onClose}
              className="absolute top-6 left-6 w-10 h-10 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors md:hidden"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 p-8 md:p-12 space-y-6">
            <div className="space-y-2">
              <Badge className="bg-amber-100 text-amber-800">{book.category}</Badge>
              <h2 className="text-3xl font-serif font-black text-[#3E2723] leading-tight">{book.title}</h2>
              <p className="text-lg text-[#8D6E63] font-medium italic opacity-80">{book.author}</p>
            </div>

            <div className="flex items-center gap-4 py-4 border-y border-amber-900/10">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-amber-900/40 uppercase tracking-widest">Scholar Rating</span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="text-xl font-serif font-black text-[#5D4037]">{book.rating}</span>
                </div>
              </div>
              <div className="w-px h-8 bg-amber-900/10" />
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-amber-900/40 uppercase tracking-widest">Available</span>
                <p className="text-xl font-serif font-black text-[#5D4037]">{book.availableCount}/{book.totalCount}</p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[#5D4037] text-sm leading-relaxed italic">"{book.summary}"</p>
              
              <div className="pt-4 flex gap-4">
                <button 
                  onClick={() => {
                    onBorrow();
                    onClose();
                  }}
                  disabled={book.availableCount === 0}
                  className={cn(
                    "flex-1 py-4 rounded-full flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95",
                    book.availableCount > 0 
                      ? "bg-[#5D4037] text-white shadow-[#5D4037]/20 hover:bg-[#3E2723]" 
                      : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                  )}
                >
                  <QrCode className="w-5 h-5" />
                  {book.availableCount > 0 ? "Commit to Ledger" : "In Possession of Another"}
                </button>
                <button 
                  onClick={onClose}
                  className="hidden md:flex w-14 h-14 items-center justify-center rounded-full bg-amber-50 text-[#5D4037] hover:bg-amber-100 transition-colors border border-amber-900/10"
                >
                  <LogOut className="w-5 h-5 opacity-40" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
