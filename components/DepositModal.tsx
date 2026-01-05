import React, { useState, useEffect } from 'react';
import { X, Copy, ShieldCheck, Smartphone, CheckCircle2, Loader2, Settings, Key, CreditCard, Wifi, Upload, Image as ImageIcon } from 'lucide-react';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDepositSuccess: (amount: number) => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, onDepositSuccess }) => {
  const [step, setStep] = useState<'init' | 'amount' | 'payment' | 'utr' | 'success'>('amount');
  const [selectedAmount, setSelectedAmount] = useState<number>(0);
  const [utr, setUtr] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Config State - integrated with user provided credentials
  const [showConfig, setShowConfig] = useState(false);
  const [gatewayConfig, setGatewayConfig] = useState({
    apId: "100225440",
    apiKey: "W7XRM6X0JBU6MG3SWLOC1YICPVL6PE8S",
    upiId: "paytm.slaxals@pty"
  });
  
  // Temp state for editing
  const [editConfig, setEditConfig] = useState(gatewayConfig);

  const amounts = [300, 500, 1000, 1500];

  useEffect(() => {
    if (isOpen) {
      setStep('init');
      setShowConfig(false);
      setScreenshot(null);
      setUtr('');
      // Simulate gateway handshake
      const timer = setTimeout(() => {
        setStep('amount');
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = () => {
    setGatewayConfig(editConfig);
    setShowConfig(false);
    setStep('amount'); // Reset to amount selection
  };

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setLoading(true);
    // Simulate gateway redirect
    setTimeout(() => {
      setLoading(false);
      setStep('payment');
    }, 1000);
  };

  const handlePaymentDone = () => {
    setStep('utr');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshot(e.target.files[0]);
    }
  };

  const handleSubmitUtr = () => {
    if (utr.length < 12) {
      alert("Invalid UTR. Please enter a valid 12-digit UTR/Ref No.");
      return;
    }
    if (!screenshot) {
      alert("Please upload the payment screenshot proof.");
      return;
    }

    setLoading(true);
    // Simulate server verification with the keys
    console.log(`[Gateway] Verifying transaction...`);
    console.log(`[Gateway] Merchant ID: ${gatewayConfig.apId}`);
    console.log(`[Gateway] Payin Key: ${gatewayConfig.apiKey.substring(0, 5)}...`);
    console.log(`[Gateway] Proof: ${screenshot.name}`);
    
    // Simulate a slightly longer verification process for "manual check" feel
    setTimeout(() => {
      setLoading(false);
      setStep('success');
      setTimeout(() => {
         onDepositSuccess(selectedAmount);
         setStep('init'); // Reset for next time
         setUtr('');
         setScreenshot(null);
         onClose();
      }, 2000);
    }, 3000);
  };

  // Generate QR Code URL
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=${gatewayConfig.upiId}&pn=Merchant&am=${selectedAmount}&cu=INR`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#ffffff] w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative text-slate-800 transition-all">
        
        {/* Gateway Header */}
        <div className="flex justify-between items-center px-4 py-3 bg-[#f8f9fa] border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
              PAY
            </div>
            <div className="flex flex-col">
              <span className="text-slate-900 font-bold text-sm leading-tight">Secure Gateway</span>
              <span className="text-slate-500 text-[10px] flex items-center gap-1">
                <ShieldCheck size={10} className="text-green-500"/> Trusted Payment
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button 
                onClick={() => {
                  setEditConfig(gatewayConfig);
                  setShowConfig(!showConfig);
                }}
                className={`p-1.5 rounded-full hover:bg-slate-200 transition-colors ${showConfig ? 'bg-blue-100 text-blue-600' : 'text-slate-400'}`}
                title="Gateway Settings"
             >
                <Settings size={18} />
             </button>
             <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
               <X size={20} />
             </button>
          </div>
        </div>

        {/* Content */}
        <div className="min-h-[350px] flex flex-col bg-white">
          
          {showConfig ? (
            <div className="p-6 flex-1 flex flex-col animate-in slide-in-from-right-4 duration-300">
               <h3 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
                 <Settings size={18} className="text-blue-600"/> Gateway Configuration
               </h3>
               <p className="text-slate-500 text-xs mb-6">Enter your merchant credentials to integrate your own payment gateway.</p>

               <div className="space-y-4 flex-1">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Merchant App ID</label>
                    <div className="relative">
                      <CreditCard size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        value={editConfig.apId}
                        onChange={(e) => setEditConfig({...editConfig, apId: e.target.value})}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono focus:border-blue-500 focus:outline-none transition-colors"
                        placeholder="Enter App ID"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Merchant Payin Key</label>
                    <div className="relative">
                      <Key size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        value={editConfig.apiKey}
                        onChange={(e) => setEditConfig({...editConfig, apiKey: e.target.value})}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono focus:border-blue-500 focus:outline-none transition-colors"
                        placeholder="Enter Payin Key"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Receiver UPI ID</label>
                    <div className="relative">
                      <Smartphone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        value={editConfig.upiId}
                        onChange={(e) => setEditConfig({...editConfig, upiId: e.target.value})}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none transition-colors"
                        placeholder="merchant@upi"
                      />
                    </div>
                  </div>
               </div>

               <div className="mt-6">
                 <button 
                   onClick={handleSaveConfig}
                   className="w-full bg-slate-800 hover:bg-slate-900 text-white py-3 rounded-xl font-bold transition-all"
                 >
                   Save Configuration
                 </button>
               </div>
            </div>
          ) : (
            <>
              {step === 'init' && (
                <div className="flex-1 flex flex-col items-center justify-center py-12 px-6 text-center">
                   <Loader2 size={40} className="text-blue-600 animate-spin mb-4" />
                   <p className="text-slate-600 font-medium">Connecting to Payment Gateway...</p>
                   
                   <div className="mt-4 flex flex-col gap-2 w-full max-w-[240px]">
                     <div className="flex items-center justify-between text-xs text-slate-500 font-mono bg-slate-50 px-3 py-2 rounded border border-slate-100">
                        <span>App ID</span>
                        <span className="font-bold text-slate-700">{gatewayConfig.apId}</span>
                     </div>
                     <div className="flex items-center justify-center gap-2 text-[10px] text-green-600 bg-green-50 px-2 py-1.5 rounded border border-green-100">
                       <Wifi size={12} />
                       <span className="font-bold">Connection Established</span>
                     </div>
                   </div>
                </div>
              )}

              {step === 'amount' && !loading && (
                 <div className="p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-1">Select Deposit Amount</h3>
                    <p className="text-slate-500 text-xs mb-6">Choose an amount to add to your LuckyJet wallet.</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {amounts.map((amount) => (
                        <button
                          key={amount}
                          onClick={() => handleAmountSelect(amount)}
                          className="relative border border-slate-200 hover:border-blue-500 hover:bg-blue-50 p-4 rounded-xl flex flex-col items-center transition-all group active:scale-95 shadow-sm hover:shadow-md"
                        >
                          <span className="text-slate-400 group-hover:text-blue-600 text-[10px] uppercase font-bold mb-1">INR</span>
                          <span className="text-2xl font-black text-slate-800 group-hover:text-blue-700">₹{amount}</span>
                        </button>
                      ))}
                    </div>
                    
                    <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-slate-400">
                       <ShieldCheck size={12} /> Encrypted by 256-bit SSL
                    </div>
                 </div>
              )}
              
              {step === 'amount' && loading && (
                 <div className="flex-1 flex flex-col items-center justify-center py-12">
                   <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                   <p className="text-slate-600">Creating Order...</p>
                 </div>
              )}

              {step === 'payment' && (
                <div className="p-6">
                   <div className="flex justify-between items-end mb-6 border-b border-slate-100 pb-4">
                     <div>
                       <span className="text-slate-400 text-xs uppercase block">Payable Amount</span>
                       <span className="text-3xl font-black text-slate-800">₹{selectedAmount}</span>
                     </div>
                     <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Merchant ID</span>
                        <span className="text-xs font-mono text-slate-600">{gatewayConfig.apId}</span>
                     </div>
                   </div>

                   <div className="flex flex-col items-center mb-6">
                     <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-inner mb-3">
                        <img src={qrUrl} alt="Payment QR" className="w-40 h-40 object-contain mix-blend-multiply" />
                     </div>
                     <p className="text-xs text-slate-500 text-center mb-2">Scan to pay <strong>₹{selectedAmount}</strong></p>
                   </div>
                   
                   <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 mb-6">
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] text-slate-400">UPI ID</div>
                        <div className="text-sm font-medium text-slate-700 truncate">{gatewayConfig.upiId}</div>
                      </div>
                      <button className="text-blue-600 hover:text-blue-700 p-2" onClick={() => navigator.clipboard.writeText(gatewayConfig.upiId)}>
                        <Copy size={18} />
                      </button>
                   </div>

                   <button 
                     onClick={handlePaymentDone}
                     className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                   >
                     <Smartphone size={18} /> I Have Paid
                   </button>
                </div>
              )}

              {step === 'utr' && (
                <div className="p-6 flex flex-col h-full overflow-y-auto max-h-[500px]">
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Verify Transaction</h3>
                  <p className="text-slate-500 text-sm mb-4">
                    Please submit your <strong className="text-slate-800">UTR (12-digits)</strong> and a <strong className="text-slate-800">Screenshot</strong> to complete the deposit.
                  </p>
                  
                  {/* UTR Input */}
                  <div className="relative mb-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Step 1: Enter UTR/Ref No.</label>
                    <input
                      type="text"
                      placeholder="e.g. 304912345678"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl p-3 text-slate-800 font-mono text-lg text-center focus:outline-none transition-all placeholder:text-slate-300"
                    />
                    <div className="text-right text-[10px] text-slate-400 mt-1 font-mono">
                      {utr.length}/12 digits
                    </div>
                  </div>

                  {/* Screenshot Input */}
                  <div className="mb-6">
                     <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Step 2: Upload Screenshot</label>
                     <label className={`flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${screenshot ? 'border-green-500 bg-green-50' : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50'}`}>
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                           {screenshot ? (
                              <>
                                <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
                                <p className="text-xs text-green-700 font-semibold">{screenshot.name}</p>
                              </>
                           ) : (
                              <>
                                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                                <p className="text-xs text-slate-500">Tap to upload payment proof</p>
                              </>
                           )}
                        </div>
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                     </label>
                  </div>

                  {/* Payment App Logos */}
                  <div className="flex justify-center gap-4 mb-6 opacity-70 grayscale hover:grayscale-0 transition-all">
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-800 font-bold text-[10px] border border-blue-200">Paytm</div>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-800 font-bold text-[10px] border border-purple-200">PhonePe</div>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-600 font-bold text-[10px] border border-slate-200 shadow-sm">
                        <span className="text-blue-500">G</span>Pay
                      </div>
                    </div>
                  </div>

                  {!loading ? (
                    <button 
                      onClick={handleSubmitUtr}
                      disabled={utr.length < 12 || !screenshot}
                      className={`w-full py-3.5 rounded-xl font-bold shadow-lg transition-all active:scale-95 ${
                         utr.length === 12 && screenshot
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20' 
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                      }`}
                    >
                      Verify Deposit
                    </button>
                  ) : (
                    <button disabled className="w-full bg-slate-100 text-slate-400 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 cursor-not-allowed">
                       <Loader2 size={18} className="animate-spin" /> Verifying Payment...
                    </button>
                  )}
                </div>
              )}

              {step === 'success' && (
                 <div className="flex-1 flex flex-col items-center justify-center py-12 p-6 text-center">
                   <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4 animate-in zoom-in duration-300">
                      <CheckCircle2 size={32} />
                   </div>
                   <h3 className="text-xl font-bold text-slate-800 mb-1">Payment Successful!</h3>
                   <p className="text-slate-500 mb-6">₹{selectedAmount} has been added to your balance.</p>
                   <div className="text-xs font-mono text-slate-400">Ref: {Date.now().toString().slice(-8)}</div>
                 </div>
              )}
            </>
          )}

        </div>
        
        {/* Gateway Footer */}
        {!showConfig && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400 font-medium">
             <div className="flex gap-2">
               <span>PCI-DSS Compliant</span>
               <span>•</span>
               <span>SSL Secured</span>
             </div>
             <div>v2.4.0</div>
          </div>
        )}
      </div>
    </div>
  );
};