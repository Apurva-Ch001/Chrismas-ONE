import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Minus, Plus, ShoppingBag, Sparkles, X } from 'lucide-react';
import { DISCOUNT_RATE, PROMO_CODE } from '../data/menu';
import {
  formatPrice,
  getCartTotals,
  validateOrderForm,
  type CartEntry,
  type OrderFormErrors,
  type OrderFormValues,
} from '../utils/interactions';
import { ResilientImage } from './ResilientImage';

interface OrderDrawerProps {
  isOpen: boolean;
  cart: CartEntry[];
  discountApplied: boolean;
  reducedMotion: boolean;
  onToggleDiscount: () => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onClearCart: () => void;
  onClose: () => void;
}

const INITIAL_ORDER: OrderFormValues = {
  customerName: '',
  tableNumber: '',
  serviceType: 'table',
  notes: '',
};

interface PlacedOrderSummary {
  orderNumber: string;
  values: OrderFormValues;
  total: number;
  itemCount: number;
}

export function OrderDrawer({
  isOpen,
  cart,
  discountApplied,
  reducedMotion,
  onToggleDiscount,
  onUpdateQuantity,
  onClearCart,
  onClose,
}: OrderDrawerProps) {
  const [values, setValues] = useState<OrderFormValues>(INITIAL_ORDER);
  const [errors, setErrors] = useState<OrderFormErrors>({});
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderSummary | null>(null);
  const confirmRef = useRef<HTMLDivElement | null>(null);

  const totals = getCartTotals(cart, discountApplied, DISCOUNT_RATE);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!placedOrder || reducedMotion || !confirmRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.order-confirm-item',
        { y: 18, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out' }
      );
    }, confirmRef);
    return () => ctx.revert();
  }, [placedOrder, reducedMotion]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (cart.length === 0) return;

    const nextErrors = validateOrderForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const orderNum = String(104 + ((totals.itemCount * 7) % 89));
    setPlacedOrder({
      orderNumber: orderNum,
      values,
      total: totals.total,
      itemCount: totals.itemCount,
    });
    onClearCart();
  };

  const handleFinish = () => {
    setPlacedOrder(null);
    setValues(INITIAL_ORDER);
    setErrors({});
    onClose();
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex justify-end bg-[#040B08]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative w-full max-w-md h-full bg-[#0B2018] border-l border-[#D9B54A]/30 shadow-[-20px_0_60px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-[#D9B54A]/20 flex items-center justify-between gap-4 bg-[#081A13]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#EBD07C]" aria-hidden="true" />
            <h2 id="order-drawer-title" className="font-serif text-xl text-[#FBF7F0]">
              Your Café Order
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close café order drawer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-sm text-[#DFD5C3] hover:text-[#FBF7F0] hover:bg-[#102B21] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {placedOrder ? (
          <div
            ref={confirmRef}
            data-testid="order-confirmation"
            className="flex-1 overflow-y-auto overscroll-contain no-scrollbar px-6 py-10 flex flex-col items-center justify-center text-center"
          >
            <div className="order-confirm-item w-16 h-16 rounded-full bg-[#8F1D24] border-2 border-[#EBD07C] flex items-center justify-center mb-5 shadow-[0_0_28px_rgba(235,208,124,0.28)]">
              <Sparkles className="w-7 h-7 text-[#F7E199]" aria-hidden="true" />
            </div>

            <p className="order-confirm-item text-xs tracking-[0.16em] uppercase text-[#EBD07C] mb-2">
              Order #{placedOrder.orderNumber} Confirmed
            </p>

            <h3 className="order-confirm-item font-serif text-2xl sm:text-3xl text-[#FBF7F0] mb-3">
              Preparing Your Holiday Order
            </h3>

            <p className="order-confirm-item text-sm text-[#DFD5C3] max-w-xs leading-relaxed mb-6">
              {placedOrder.values.serviceType === 'table'
                ? `Our barista is crafting ${placedOrder.itemCount} ${
                    placedOrder.itemCount === 1 ? 'treat' : 'treats'
                  } for ${placedOrder.values.customerName} at Table ${placedOrder.values.tableNumber}.`
                : `Thank you, ${placedOrder.values.customerName}. Your ${placedOrder.itemCount} ${
                    placedOrder.itemCount === 1 ? 'item' : 'items'
                  } will be ready at the espresso counter shortly.`}
            </p>

            <div className="order-confirm-item w-full max-w-xs rounded-sm bg-[#06120E]/85 border border-[#D9B54A]/30 px-4 py-3 mb-7 flex items-center justify-between text-sm tabular-nums">
              <span className="text-[#C7B99F]">Order Total</span>
              <span className="font-semibold text-[#FBF7F0]">
                {formatPrice(placedOrder.total)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="order-confirm-item px-8 py-3 text-sm font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] rounded-sm border border-[#EBD07C]/40 transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
            <ShoppingBag className="w-10 h-10 text-[#D9B54A]/55 mb-4" aria-hidden="true" />
            <p className="font-serif text-xl text-[#FBF7F0] mb-2">Your order bag is empty</p>
            <p className="text-sm text-[#C7B99F] max-w-xs mb-6">
              Tap Buy on any seasonal coffee or pastry from the Christmas Menu to order straight to your table or for counter pickup.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] rounded-sm border border-[#EBD07C]/35 transition-colors cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto overscroll-contain no-scrollbar px-5 sm:px-6 py-5 space-y-5">
              {/* Items */}
              <ul className="divide-y divide-[#D9B54A]/15">
                {cart.map(({ item, quantity }) => (
                  <li key={item.id} className="py-3.5 first:pt-0 flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-sm overflow-hidden bg-[#06120E] shrink-0 border border-[#D9B54A]/20">
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        fallbackTitle={item.name}
                        loading="eager"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-base text-[#FBF7F0] truncate">{item.name}</p>
                      <p className="text-xs text-[#C7B99F] tabular-nums mt-0.5">
                        {formatPrice(item.price)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="w-8 h-8 rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#DFD5C3] hover:text-[#FBF7F0] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium text-[#FBF7F0] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                        className="w-8 h-8 rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#DFD5C3] hover:text-[#FBF7F0] flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Holiday Discount Toggle */}
              <div className="rounded-sm bg-[#06120E]/75 border border-[#D9B54A]/25 px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-semibold tracking-wider text-[#EBD07C]">{PROMO_CODE}</span>
                  <span className="text-[#C7B99F] ml-2">20% Holiday Gift</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleDiscount}
                  className="text-xs font-medium text-[#EBD07C] hover:text-[#FBF7F0] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  {discountApplied ? 'Applied' : 'Apply 20% Off'}
                </button>
              </div>

              {/* In-shop Service Mode */}
              <div className="space-y-3.5 pt-2 border-t border-[#D9B54A]/15">
                <p className="text-xs font-medium text-[#DFD5C3]">How would you like to receive it?</p>
                <div
                  role="group"
                  aria-label="Order service type"
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-sm bg-[#06120E] border border-[#D9B54A]/20"
                >
                  <button
                    type="button"
                    aria-pressed={values.serviceType === 'table'}
                    onClick={() => setValues({ ...values, serviceType: 'table' })}
                    className={`py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      values.serviceType === 'table'
                        ? 'bg-[#8F1D24] text-[#FBF7F0]'
                        : 'text-[#DFD5C3] hover:text-[#FBF7F0]'
                    }`}
                  >
                    Serve at My Table
                  </button>
                  <button
                    type="button"
                    aria-pressed={values.serviceType === 'pickup'}
                    onClick={() => {
                      setValues({ ...values, serviceType: 'pickup' });
                      setErrors((prev) => ({ ...prev, tableNumber: undefined }));
                    }}
                    className={`py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      values.serviceType === 'pickup'
                        ? 'bg-[#8F1D24] text-[#FBF7F0]'
                        : 'text-[#DFD5C3] hover:text-[#FBF7F0]'
                    }`}
                  >
                    Counter Pickup
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="order-name" className="block text-xs font-medium text-[#DFD5C3] mb-1">
                      Your Name
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      value={values.customerName}
                      onChange={(e) => setValues({ ...values, customerName: e.target.value })}
                      placeholder="Ananya"
                      className="w-full px-3 py-2 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] placeholder:text-[#847B6D] focus:outline-none focus:border-[#EBD07C]"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-[#F2999E]">{errors.customerName}</p>
                    )}
                  </div>

                  {values.serviceType === 'table' && (
                    <div>
                      <label htmlFor="order-table" className="block text-xs font-medium text-[#DFD5C3] mb-1">
                        Table Number
                      </label>
                      <input
                        id="order-table"
                        type="text"
                        value={values.tableNumber}
                        onChange={(e) => setValues({ ...values, tableNumber: e.target.value })}
                        placeholder="e.g. 7"
                        className="w-full px-3 py-2 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] placeholder:text-[#847B6D] focus:outline-none focus:border-[#EBD07C]"
                      />
                      {errors.tableNumber && (
                        <p className="mt-1 text-xs text-[#F2999E]">{errors.tableNumber}</p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="order-notes" className="block text-xs font-medium text-[#DFD5C3] mb-1">
                    Barista Note (Optional)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    value={values.notes}
                    onChange={(e) => setValues({ ...values, notes: e.target.value })}
                    placeholder="Oat milk, extra cinnamon"
                    className="w-full px-3 py-2 text-sm rounded-sm bg-[#06120E] border border-[#D9B54A]/25 text-[#FBF7F0] placeholder:text-[#847B6D] focus:outline-none focus:border-[#EBD07C]"
                  />
                </div>
              </div>
            </div>

            {/* Sticky Checkout Footer */}
            <div className="shrink-0 border-t border-[#D9B54A]/20 bg-[#081A13] px-5 sm:px-6 py-4 space-y-3">
              <div className="space-y-1 text-xs tabular-nums">
                <div className="flex justify-between text-[#C7B99F]">
                  <span>Subtotal</span>
                  <span>{formatPrice(totals.subtotal)}</span>
                </div>
                {discountApplied && totals.discountAmount > 0 && (
                  <div className="flex justify-between text-[#8FD9B3]">
                    <span>Holiday Discount ({PROMO_CODE})</span>
                    <span>-{formatPrice(totals.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-semibold text-[#FBF7F0] pt-1 border-t border-[#D9B54A]/15">
                  <span>Total</span>
                  <span>{formatPrice(totals.total)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-6 text-sm font-medium text-[#FBF7F0] bg-[#8F1D24] hover:bg-[#A8242C] active:scale-[0.99] rounded-sm border border-[#EBD07C]/40 transition-all cursor-pointer"
              >
                Place Order · {formatPrice(totals.total)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
