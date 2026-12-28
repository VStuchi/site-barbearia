import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';
import { ShoppingBag, Minus, Plus, Trash2, CheckCircle } from 'lucide-react';

export const Shop = () => {
  const { products, cart, addToCart, removeFromCart, cartTotal, clearCart } = useApp();
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);

  const handleCheckout = () => {
    // Generate WhatsApp Message
    const itemsList = cart.map(i => `- ${i.quantity}x ${i.product.name}`).join('\n');
    const msg = `Olá! Gostaria de finalizar meu pedido:\n\n${itemsList}\n\nTotal: R$ ${cartTotal.toFixed(2)}`;
    const url = `https://wa.me/5511999999999?text=${encodeURIComponent(msg)}`;
    
    window.open(url, '_blank');
    setShowCheckoutSuccess(true);
    clearCart();
  };

  if (showCheckoutSuccess) {
      return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6">
              <CheckCircle size={64} className="text-green-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Pedido Enviado!</h2>
              <p className="text-slate-500 mb-6">Redirecionamos você para o WhatsApp para combinar o pagamento e entrega.</p>
              <Button onClick={() => setShowCheckoutSuccess(false)}>Voltar à Loja</Button>
          </div>
      )
  }

  return (
    <div className="grid md:grid-cols-3 gap-8">
      {/* Product List */}
      <div className="md:col-span-2">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Produtos Disponíveis</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col">
              <div className="h-48 overflow-hidden">
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-bold text-lg text-slate-900 mb-1">{product.name}</h3>
                <p className="text-slate-500 text-sm mb-4 line-clamp-2">{product.description}</p>
                <div className="mt-auto flex items-center justify-between">
                  <span className="font-bold text-lg">R$ {product.price.toFixed(2)}</span>
                  <Button size="sm" onClick={() => addToCart(product)} disabled={product.stock === 0}>
                    {product.stock > 0 ? 'Adicionar' : 'Esgotado'}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="md:col-span-1">
        <div className="bg-white rounded-xl shadow-lg border p-6 sticky top-24">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
            <ShoppingBag className="mr-2" size={20} />
            Carrinho ({cart.reduce((a,b) => a + b.quantity, 0)})
          </h2>

          {cart.length === 0 ? (
            <div className="text-center py-8 text-slate-500 border-2 border-dashed rounded-lg">
              Seu carrinho está vazio.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-4 max-h-[400px] overflow-auto pr-2">
                {cart.map(item => (
                  <div key={item.productId} className="flex items-center space-x-3">
                    <img src={item.product.imageUrl} className="w-12 h-12 rounded object-cover bg-slate-100 border" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">{item.product.name}</p>
                      <p className="text-xs text-slate-500">R$ {item.product.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                        <button className="px-2 py-1 hover:bg-slate-100 text-slate-700 active:bg-slate-200" onClick={() => removeFromCart(item.productId)}><Minus size={14} /></button>
                        <span className="text-sm font-bold px-2 text-slate-900">{item.quantity}</span>
                        <button className="px-2 py-1 hover:bg-slate-100 text-slate-700 active:bg-slate-200" onClick={() => addToCart(item.product)}><Plus size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-slate-700">Total</span>
                  <span className="font-bold text-2xl text-slate-900">R$ {cartTotal.toFixed(2)}</span>
                </div>
                <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleCheckout}>
                  Finalizar no WhatsApp
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};