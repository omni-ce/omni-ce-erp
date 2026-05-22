import { useEffect, useRef, useState } from "react";
import { IconComponent } from "@/components/ui/IconSelector";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
}

interface SupportChatProps {
  isShow: boolean;
}

export default function SupportChat({ isShow }: SupportChatProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Halo! Ada yang bisa kami bantu hari ini? Silakan ajukan pertanyaan atau pilih salah satu menu di bawah ini. 😊",
      timestamp: new Date(),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isChatOpen]);

  const handleSendMessage = (customText?: string) => {
    const textToSend = (customText ?? inputText).trim();
    if (!textToSend) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) {
      setInputText("");
    }

    // Trigger bot automated response
    setIsTyping(true);

    setTimeout(() => {
      let replyText = "Terima kasih atas pesan Anda! Tim dukungan kami akan segera merespons jika Anda membutuhkan bantuan lebih lanjut.";
      const lower = textToSend.toLowerCase();
      if (lower.includes("fitur") || lower.includes("feature")) {
        replyText = "Sistem ini memiliki berbagai fitur utama seperti Manajemen Pengguna (User Management), Manajemen Perusahaan & Supplier, Manajemen Produk, Lokasi & Alamat Terintegrasi, serta Keamanan tingkat tinggi berbasis JWT dan aturan peran (RBAC).";
      } else if (lower.includes("bug") || lower.includes("error") || lower.includes("lapor")) {
        replyText = "Terima kasih atas laporannya! Silakan detailkan bug yang Anda temui (langkah reproduksi, screenshot jika ada). Tim developer kami akan segera memeriksanya.";
      } else if (lower.includes("admin") || lower.includes("hubungi") || lower.includes("kontak")) {
        replyText = "Anda dapat menghubungi tim Admin kami secara langsung melalui email support@reactgo.com atau via telepon di +62 812-3456-7890.";
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: replyText,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  if (!isShow) return null;

  return (
    <>
      {/* Floating Support Chatbox */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 z-40 w-96 max-w-[calc(100vw-2rem)] h-[70vh] flex flex-col bg-dark-900/95 border border-dark-600/50 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-dark-800 to-dark-700/80 border-b border-dark-600/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-accent-500/10 border border-accent-500/20 flex items-center justify-center text-accent-500 font-bold">
                  <IconComponent iconName="Ri/RiCustomerService2Line" className="w-5 h-5" />
                </div>
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-neon-green rounded-full border-2 border-dark-900 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">Support Assistant</h4>
                <p className="text-[10px] text-neon-green font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-ping inline-block" />
                  Online
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              className="p-1.5 text-dark-400 hover:text-foreground hover:bg-dark-800 rounded-lg transition-colors cursor-pointer"
            >
              <IconComponent iconName="Ri/RiCloseLine" className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-dark-900/40 custom-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-accent-500 text-white rounded-tr-none"
                      : "bg-dark-800 text-foreground border border-dark-600/30 rounded-tl-none"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[9px] text-dark-400 mt-1 px-1">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}

            {isTyping && (
              <div className="flex flex-col items-start">
                <div className="bg-dark-800 text-foreground border border-dark-600/30 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-accent-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-accent-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-accent-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick replies */}
          <div className="px-4 py-2 bg-dark-900/60 border-t border-dark-600/20 flex flex-wrap gap-2">
            {[
              { label: "Tanya Fitur", text: "Apa saja fitur utama sistem ini?" },
              { label: "Lapor Bug", text: "Saya ingin melaporkan bug / error." },
              { label: "Hubungi Admin", text: "Bagaimana cara menghubungi Admin?" }
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(chip.text)}
                className="text-xs px-2.5 py-1.5 rounded-full bg-dark-800 border border-dark-600/40 text-dark-300 hover:text-foreground hover:bg-dark-700/60 transition-all cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-dark-800/80 border-t border-dark-600/50 flex gap-2 items-center"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tulis pesan..."
              className="flex-1 bg-dark-950 border border-dark-600/50 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-dark-400 focus:outline-none focus:border-accent-500/50 focus:ring-1 focus:ring-accent-500/30 transition-all"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 bg-accent-500 hover:bg-accent-600 text-white rounded-xl shadow-lg hover:shadow-accent-500/20 disabled:bg-dark-700 disabled:text-dark-500 disabled:shadow-none transition-all flex items-center justify-center cursor-pointer active:scale-95"
            >
              <IconComponent iconName="Ri/RiSendPlane2Line" className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Support Chat Button */}
      <button
        onClick={() => setIsChatOpen((prev) => !prev)}
        className={`fixed bottom-6 right-6 z-40 p-3.5 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center cursor-pointer active:scale-95 hover:scale-105 hover:shadow-xl ${
          isChatOpen
            ? "bg-dark-800 border border-dark-600 hover:bg-dark-700 text-foreground"
            : "bg-neon-green hover:bg-neon-green/90 text-white hover:shadow-neon-green/20"
        }`}
        title="Support Chat"
      >
        <IconComponent
          iconName={isChatOpen ? "Ri/RiCloseLine" : "Ri/RiMessage3Line"}
          className="w-6 h-6 animate-in spin-in-12 duration-200"
        />
      </button>
    </>
  );
}
