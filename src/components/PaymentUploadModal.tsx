import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { 
  Upload, X, CheckCircle2, ArrowLeft, Loader2, CreditCard, User, Wallet 
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface PaymentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  orderId: string | number; 
}

export default function PaymentUploadModal({ 
  isOpen, 
  onClose, 
  onSuccess,
  orderId
}: PaymentUploadModalProps) {
  
  const [paymentFile, setPaymentFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [senderName, setSenderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // Max 2MB
        toast.error("Ukuran file terlalu besar! Maksimal 2MB.");
        return;
      }
      setPaymentFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveFile = () => {
    setPaymentFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async () => {
    // 1. Validasi Input
    if (!paymentFile || !senderName || !bankName) {
        toast.error("Mohon lengkapi semua data!");
        return;
    }
    
    setIsSubmitting(true);
    try {
        const token = localStorage.getItem("token");
        const formData = new FormData();
        
        // 2. Append Data (Nama field 'file' sama dengan di Backend)
        formData.append('file', paymentFile);
        formData.append('sender_name', senderName);
        formData.append('bank_name', bankName);

        // 3. POST ke Backend (TANPA Header Content-Type manual)
        await axios.post(`http://127.0.0.1:8000/api/orders/${orderId}/pay`, formData, {
            headers: { 
                Authorization: `Bearer ${token}` 
                // Biarkan Axios mengatur Boundary otomatis
            }
        });

        toast.success("Bukti pembayaran berhasil dikirim!");
        onSuccess();
        onClose();

    } catch (error: any) {
        console.error("Gagal upload bukti:", error);
        if (error.response?.status === 422) {
            toast.error(error.response.data.message || "File tidak valid.");
        } else if (error.response?.status === 500) {
            toast.error("Terjadi kesalahan server. Cek koneksi.");
        } else {
            toast.error("Gagal mengirim bukti pembayaran.");
        }
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Upload className="w-5 h-5 text-indigo-600"/> Konfirmasi Pembayaran
          </h3>
          <button onClick={onClose} className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-100 text-gray-500 transition"><X size={18} /></button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar space-y-5">
          <div className="space-y-4">
             <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><User size={14} /> Nama Pemilik Rekening</label>
                <Input placeholder="Contoh: Ahmad Dani" value={senderName} onChange={(e) => setSenderName(e.target.value)} className="rounded-xl bg-gray-50 border-gray-200 focus:bg-white h-12 font-medium"/>
             </div>
             <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Wallet size={14} /> Bank / E-Wallet Asal</label>
                <Input placeholder="Contoh: BCA / GoPay / Dana" value={bankName} onChange={(e) => setBankName(e.target.value)} className="rounded-xl bg-gray-50 border-gray-200 focus:bg-white h-12 font-medium"/>
             </div>
             <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><CreditCard size={14} /> Bukti Transfer</label>
                <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all relative ${paymentFile ? 'border-green-400 bg-green-50/30' : 'border-gray-200 hover:bg-gray-50 cursor-pointer'}`}>
                  <input type="file" id="modal-upload" className="hidden" accept="image/*" onChange={handleFileChange} disabled={!!paymentFile}/>
                  {!paymentFile ? (
                    <label htmlFor="modal-upload" className="cursor-pointer block w-full h-full py-4">
                      <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-3 text-indigo-500"><Upload size={20} /></div>
                      <p className="text-sm text-gray-700 font-bold">Upload Screenshot / Foto</p>
                      <p className="text-xs text-gray-400 mt-1">Pastikan nominal terlihat jelas</p>
                    </label>
                  ) : (
                    <div className="relative py-2">
                      <img src={previewUrl!} alt="Preview" className="h-40 mx-auto rounded-lg object-contain shadow-sm border border-gray-200 bg-white" />
                      <button onClick={handleRemoveFile} className="absolute -top-3 -right-3 bg-white text-red-500 rounded-full p-2 shadow-md border border-gray-100 hover:bg-red-50"><ArrowLeft className="w-4 h-4 rotate-45" /></button>
                      <p className="text-xs text-green-600 font-bold mt-3 flex items-center justify-center gap-1"><CheckCircle2 size={12}/> {paymentFile.name}</p>
                    </div>
                  )}
                </div>
             </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-white">
           <Button className="w-full h-12 rounded-xl text-base font-bold bg-indigo-900 hover:bg-indigo-800 shadow-lg shadow-indigo-200 transition-all" disabled={!paymentFile || !senderName || !bankName || isSubmitting} onClick={handleSubmit}>
              {isSubmitting ? <span className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Mengirim Data...</span> : "Kirim Bukti Pembayaran"}
            </Button>
        </div>
      </div>
    </div>
  );
}