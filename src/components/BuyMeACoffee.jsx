import React, { useState } from 'react';
import { Coffee, X, Copy, Check, Heart } from 'lucide-react';

const BuyMeACoffee = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedTier, setSelectedTier] = useState('coffee');
  const [customAmount, setCustomAmount] = useState('100');

  const developerName = 'Shaurya';
  const upiId = 'shaurya69889@oksbi';

  const tiers = {
    coffee: {
      name: 'Coffee',
      amountINR: 150,
      icon: <Coffee className="w-4 h-4 text-[#D4AF37]" />,
      tagline: 'Late-night coding fuel',
    },
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentAmount =
    selectedTier === 'custom'
      ? parseInt(customAmount) || 0
      : tiers[selectedTier].amountINR;

  const currentTagline =
    selectedTier === 'custom'
      ? 'Enter any amount you would like to support'
      : tiers[selectedTier].tagline;

  const upiPayUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(developerName)}&am=${currentAmount}&cu=INR&tn=IPL%20Auction%20Support`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiPayUrl)}&color=0-0-0&bgcolor=255-255-255`;

  return (
    <>
      <button
        id="support-fab-button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-5 right-5 z-[90] flex items-center gap-2 bg-[#0B1224]/90 hover:bg-[#101A33] text-slate-200 px-3.5 py-2 rounded-full border border-white/10 hover:border-[#D4AF37]/40 backdrop-blur-xl shadow-xl transition-all cursor-pointer"
      >
        <Coffee className="w-3.5 h-3.5 text-[#D4AF37]" />
        <span className="text-[11px] font-semibold tracking-wide">Support</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
          <div
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-[#060B19]/85 backdrop-blur-md"
          />

          <div className="relative w-full max-w-[350px] bg-[#0B1224] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close support modal"
              className="absolute top-4 right-4 z-10 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center px-6 pt-6 pb-4 border-b border-white/[0.07]">
              <h3 className="text-sm font-bold text-white">Support the Creator</h3>
              <p className="text-xs text-slate-400 mt-0.5">Keep CrickAuction running</p>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Choose Amount
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(tiers).map(([key, tier]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedTier(key)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                        selectedTier === key
                          ? 'border-[#D4AF37]/50 bg-[#D4AF37]/10'
                          : 'border-white/[0.07] hover:border-white/15 bg-[#101A33]/60'
                      }`}
                    >
                      <div className="flex-shrink-0">{tier.icon}</div>
                      <div className="text-left leading-tight">
                        <span className="block text-xs font-semibold text-white">
                          {tier.name}
                        </span>
                        <span className="text-xs font-mono font-bold text-[#F5C451]">
                          ₹{tier.amountINR}
                        </span>
                      </div>
                    </button>
                  ))}

                  <button
                    onClick={() => setSelectedTier('custom')}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                      selectedTier === 'custom'
                        ? 'border-[#D4AF37]/50 bg-[#D4AF37]/10'
                        : 'border-white/[0.07] hover:border-white/15 bg-[#101A33]/60'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 flex-shrink-0 ${
                        selectedTier === 'custom' ? 'text-[#D4AF37]' : 'text-slate-400'
                      }`}
                    />
                    <div className="text-left leading-tight">
                      <span className="block text-xs font-semibold text-white">Custom</span>
                      <span className="text-xs font-mono font-bold text-[#F5C451]">
                        ₹{customAmount || 'Any'}
                      </span>
                    </div>
                  </button>
                </div>

                {selectedTier === 'custom' && (
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="Enter amount (₹)"
                    className="w-full bg-[#101A33] border border-white/10 rounded-xl px-3 py-2.5 text-center text-xs font-mono font-bold text-[#F5C451] placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/50 transition-all mt-1"
                    min="1"
                    autoFocus
                  />
                )}
              </div>

              <p className="text-xs text-slate-400 text-center bg-[#060B19]/60 border border-white/[0.06] py-2 px-3 rounded-xl">
                {currentTagline}
              </p>

              <div className="flex flex-col items-center space-y-3 w-full bg-[#060B19]/60 border border-white/[0.06] rounded-xl p-4">
                <div className="bg-white p-2 rounded-xl">
                  <img src={qrCodeUrl} alt="UPI QR Code" className="w-32 h-32 object-contain" />
                </div>
                <p className="text-[11px] font-medium text-slate-400 text-center">
                  Scan with any UPI app
                </p>

                <div className="flex w-full bg-[#101A33] rounded-xl border border-white/[0.08] overflow-hidden">
                  <div className="flex-1 px-3 py-2 text-xs font-mono text-slate-300 truncate flex items-center select-all">
                    {upiId}
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="px-3 bg-white/5 hover:bg-[#D4AF37]/15 text-white hover:text-[#F5C451] flex items-center justify-center gap-1 transition-colors text-xs font-semibold cursor-pointer border-l border-white/[0.08]"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-[#D4AF37]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 text-center pt-1">
                Direct UPI support — zero platform fees
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BuyMeACoffee;
