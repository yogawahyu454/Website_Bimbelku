import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Star, X, Send, Loader2, MessageSquare } from "lucide-react";

interface Props {
  classData: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ClassRatingModal({ classData, onClose, onSuccess }: Props) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return toast.error("Beri bintang dulu ya!");
    
    setIsSubmitting(true);
    try {
        const token = localStorage.getItem("token");
        await axios.post("http://127.0.0.1:8000/api/ratings", {
            classroom_id: classData.id,
            rating,
            review
        }, { headers: { Authorization: `Bearer ${token}` } });

        toast.success("Ulasan terkirim!");
        onSuccess();
        onClose();
    } catch (error) {
        toast.error("Gagal mengirim ulasan.");
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
        <div className="bg-white w-full max-w-md rounded-[2rem] p-8 relative animate-in zoom-in-95">
            <button onClick={onClose} className="absolute top-5 right-5 p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-600"><X size={20}/></button>
            
            <div className="text-center">
                <div className="w-16 h-16 bg-yellow-50 text-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <MessageSquare size={32}/>
                </div>
                <h2 className="text-2xl font-black text-slate-900">Beri Ulasan</h2>
                <p className="text-slate-500 text-sm mb-6">Untuk kelas <span className="font-bold text-indigo-600">{classData.title}</span></p>

                {/* Bintang */}
                <div className="flex justify-center gap-3 mb-6">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                            className="transition-transform hover:scale-110"
                        >
                            <Star size={40} className={star <= (hoverRating || rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-100'} strokeWidth={star <= (hoverRating || rating) ? 0 : 1.5}/>
                        </button>
                    ))}
                </div>

                <textarea 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-28"
                    placeholder="Tulis pengalamanmu..."
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                ></textarea>

                <button onClick={handleSubmit} disabled={isSubmitting || rating === 0} className="w-full mt-6 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition flex justify-center items-center gap-2">
                    {isSubmitting ? <Loader2 className="animate-spin"/> : <>Kirim <Send size={18}/></>}
                </button>
            </div>
        </div>
    </div>
  );
}