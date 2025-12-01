import React, { useState, useEffect } from 'react';
// Importações fictícias do Firebase, necessárias para a estrutura do ambiente
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Variáveis globais de ambiente (necessárias para o funcionamento em Canvas)
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'delivery-app-layout';


// Ícones simples usando lucide-react (simulando ícones de UI)
const MapPin = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 10V2"/><path d="M18.42 16.61a2 2 0 0 1 0 2.83l-2.82 2.82a4 4 0 0 1-5.66 0l-2.82-2.82a2 2 0 0 1 0-2.83l2.82-2.82a4 4 0 0 1 5.66 0z"/></svg>
);
const Search = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
);
const SlidersHorizontal = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 4H8"/><path d="M10 12H3"/><path d="M16 20h5"/><path d="M14 16h5"/><path d="M14 4v4"/><path d="M12 12v4"/><path d="M3 20v-4"/></svg>
);
const ShoppingBag = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 7v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-3-5"/><line x1="3" x2="21" y1="7" y2="7"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
);
const ChevronDown = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
);

// Dados Mock para o layout
const categories = [
  { name: 'Pizza', icon: '🍕' },
  { name: 'Hambúrguer', icon: '🍔' },
  { name: 'Japonês', icon: '🍣' },
  { name: 'Doces', icon: '🍰' },
  { name: 'Saudável', icon: '🥗' },
  { name: 'Bebidas', icon: '🥤' },
  { name: 'Açaí', icon: '🥣' },
  { name: 'Mexicano', icon: '🌮' },
];

const popularRestaurants = [
  { name: 'Pizzaria do Zé', rating: 4.8, type: 'Pizza, Massas', deliveryTime: '25-35 min', image: 'https://placehold.co/100x100/10b981/ffffff?text=PZ' },
  { name: 'Burguer Monstro', rating: 4.5, type: 'Fast Food', deliveryTime: '30-40 min', image: 'https://placehold.co/100x100/ef4444/ffffff?text=BM' },
  { name: 'Sushi Express', rating: 4.9, type: 'Japonesa', deliveryTime: '45-55 min', image: 'https://placehold.co/100x100/3b82f6/ffffff?text=SE' },
  { name: 'Açaí Power', rating: 4.6, type: 'Sobremesa', deliveryTime: '20-30 min', image: 'https://placehold.co/100x100/f59e0b/ffffff?text=AP' },
  { name: 'Taco Feliz', rating: 4.7, type: 'Mexicana', deliveryTime: '35-45 min', image: 'https://placehold.co/100x100/6366f1/ffffff?text=TF' },
];

/**
 * Componente do cabeçalho com seleção de endereço e barra de busca.
 */
const Header = () => {
  return (
    <div className="p-4 bg-white shadow-md sticky top-0 z-10">
      {/* 1. Área de Endereço */}
      <div 
        className="flex items-center space-x-2 text-indigo-600 font-inter font-semibold cursor-pointer p-1 -m-1 rounded-lg hover:bg-gray-50 transition" 
        onClick={() => console.log('Abrir seleção de endereço')}
        role="button" // Adicionado role="button" para acessibilidade
        tabIndex="0" // Permite foco via teclado
      >
        <MapPin className="w-5 h-5" />
        <span className="text-sm">Rua das Flores, 123</span>
        <ChevronDown className="w-4 h-4 text-gray-500" />
      </div>
      <div className="flex justify-end items-center mt-2"> {/* Mova o botão da sacola para cá para ajustar o layout do topo */}
        <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition">
          <ShoppingBag className="w-6 h-6 text-gray-700" />
        </button>
      </div>

      {/* 2. Área de Busca */}
      <div className="flex space-x-2 mt-4">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar restaurantes ou pratos"
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 text-sm"
          />
        </div>
        <button className="p-3 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 transition">
          <SlidersHorizontal className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

/**
 * Componente de navegação de categorias com scroll horizontal.
 */
const CategoryScroll = () => {
  return (
    <div className="p-4 pt-0">
      <h2 className="text-xl font-bold mb-3 text-gray-800">Categorias</h2>
      <div className="flex overflow-x-auto space-x-3 pb-2 scrollbar-hide">
        {categories.map((category) => (
          <div
            key={category.name}
            className="flex-shrink-0 flex flex-col items-center justify-center p-3 w-20 h-24 bg-white rounded-xl shadow-sm hover:shadow-md transition cursor-pointer border border-gray-100"
            role="button" // Adicionado role="button" para acessibilidade
            tabIndex="0" // Permite foco via teclado
            onClick={() => console.log(`Clicou na categoria: ${category.name}`)}
          >
            <span className="text-3xl mb-1">{category.icon}</span>
            <span className="text-xs font-medium text-gray-700 text-center">{category.name}</span>
          </div>
        ))}
      </div>
      {/* O estilo scrollbar-hide foi movido para o bloco <style> principal no componente App */}
    </div>
  );
};

/**
 * Componente para exibir uma lista de restaurantes populares.
 */
const PopularRestaurants = () => {
  return (
    <div className="p-4 pt-0">
      <h2 className="text-xl font-bold mb-3 text-gray-800">Populares Agora</h2>
      <div className="space-y-4">
        {popularRestaurants.map((restaurant, index) => (
          <div
            key={index}
            className="flex bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition cursor-pointer"
            onClick={() => console.log(`Abrir detalhes de: ${restaurant.name}`)}
            role="link" // Trata o item como um link para a página do restaurante
            tabIndex="0" // Permite foco via teclado
          >
            {/* Imagem do Restaurante */}
            <div className="w-24 h-24 flex-shrink-0">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="w-full h-full object-cover rounded-l-xl"
                onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/100x100/cccccc/000000?text=Restaurante' }}
              />
            </div>

            {/* Detalhes do Restaurante */}
            <div className="p-3 flex flex-col justify-between flex-grow">
              <h3 className="text-lg font-semibold text-gray-800">{restaurant.name}</h3>
              <p className="text-sm text-gray-500">{restaurant.type}</p>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="flex items-center text-yellow-500 font-bold">
                  ★ {restaurant.rating}
                </span>
                <span className="text-gray-600 font-medium">{restaurant.deliveryTime}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Componente principal do aplicativo.
 * Imita a estrutura de um app de delivery em React Native, adaptado para Web.
 */
export default function App() {
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Configuração do Firebase e Autenticação (Boilerplate necessário)
  useEffect(() => {
    // Inicializa o Firebase
    const app = initializeApp(firebaseConfig);
    const firestore = getFirestore(app);
    const authInstance = getAuth(app);
    setDb(firestore);
    setAuth(authInstance);

    // Listener de estado de autenticação
    const unsubscribe = onAuthStateChanged(authInstance, (user) => {
      if (user) {
        setUserId(user.uid);
      } else {
        // Tenta autenticar ou usa anônimo
        if (initialAuthToken) {
          signInWithCustomToken(authInstance, initialAuthToken).catch(e => {
            console.error("Erro ao autenticar com token customizado:", e);
            signInAnonymously(authInstance).then(userCred => setUserId(userCred.user.uid));
          });
        } else {
          signInAnonymously(authInstance).then(userCred => setUserId(userCred.user.uid));
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Exibe uma tela de carregamento enquanto autentica
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <p className="text-lg text-indigo-600">Carregando Layout...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans antialiased">
      {/* O container principal simula a tela de um smartphone */}
      <div className="max-w-md mx-auto bg-white shadow-xl min-h-screen">
        
        {/* Cabeçalho Fixo (simulando a barra superior do app) */}
        <Header />

        {/* Corpo do Conteúdo Principal */}
        <main className="pb-4">
          
          {/* Seção de Categorias */}
          <CategoryScroll />
          
          {/* Banner de Promoção (Exemplo de elemento de UI) */}
          <div className="p-4">
            <div className="bg-indigo-600 p-4 rounded-xl shadow-lg"> {/* Cor ajustada para um tom mais escuro para melhor contraste */}
              <h3 className="text-xl font-extrabold text-white">50% OFF na Primeira Compra!</h3>
              <p className="text-sm text-indigo-100 mt-1">Use o cupom **NOVOAPP** no checkout.</p>
              <button className="mt-3 bg-white text-indigo-600 font-bold py-2 px-4 rounded-lg shadow-md hover:bg-gray-100 transition">
                Aproveitar
              </button>
            </div>
          </div>

          {/* Seção de Restaurantes Populares */}
          <PopularRestaurants />
          
        </main>
      </div>
      
      {/* Estilos globais para garantir que a fonte Inter seja usada e remover scrollbar feia */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
        body {
          font-family: 'Inter', sans-serif;
          background-color: #f3f4f6;
        }
        
        /* Estilos para esconder a barra de rolagem horizontal em navegadores */
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
      `}</style>
    </div>
  );
}