import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import * as signalR from "@microsoft/signalr";
import "./ChatPopup.css";

export default function ChatPopup({
  sellerId,
  sellerName,
  sellerAvatar, // ✅ Nhận từ ProductDetail
  productId,
  onClose,
}) {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");
  const API_BASE = "https://api.recloopmart.com/api";
  const messagesEndRef = useRef(null);
  const connectionRef = useRef(null);

  // === Cuộn xuống cuối ===
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // === Load tin nhắn cũ ===
  const fetchMessages = async () => {
    try {
      const res = await axios.get(`${API_BASE}/Messenger?userId=${sellerId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data || []);
      scrollToBottom();
    } catch (err) {
      console.error("❌ Lỗi tải tin nhắn:", err);
    }
  };

  // === Gửi tin nhắn ===
  const sendMessage = async () => {
    if (!content.trim()) return;
    setLoading(true);
    const messageData = {
      receiverId: sellerId,
      productId,
      content: content.trim(),
    };

    try {
      await axios.post(`${API_BASE}/Messenger`, messageData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // ✅ Tin tạm bên phải (người gửi)
      const newMsg = {
        id: Date.now(),
        senderId: "me",
        receiverId: sellerId,
        content: content.trim(),
        sentAt: new Date().toISOString(),
      };

      setMessages((prev) => {
        const isDuplicate = prev.some(
          (m) =>
            m.content === newMsg.content &&
            Math.abs(new Date(m.sentAt) - new Date(newMsg.sentAt)) < 2000
        );
        return isDuplicate ? prev : [...prev, newMsg];
      });

      setContent("");
      scrollToBottom();
    } catch (err) {
      console.error("❌ Lỗi gửi tin:", err);
    } finally {
      setLoading(false);
    }
  };

  // === Kết nối SignalR ===
  useEffect(() => {
    const connectSignalR = async () => {
      if (!token) return;
      const connection = new signalR.HubConnectionBuilder()
        .withUrl("https://api.recloopmart.com/chathub", {
          accessTokenFactory: () => token,
        })
        .withAutomaticReconnect()
        .build();

      connectionRef.current = connection;

      connection.on("ReceiveMessage", (message) => {
        // ✅ Nếu là tin của người bán → mới hiển thị
        if (message.senderId === sellerId) {
          setMessages((prev) => {
            const isDuplicate = prev.some(
              (m) =>
                m.content === message.content &&
                Math.abs(new Date(m.sentAt) - new Date(message.sentAt)) < 2000
            );
            return isDuplicate ? prev : [...prev, message];
          });
          scrollToBottom();
        }
      });

      try {
        await connection.start();
        console.log("✅ Đã kết nối SignalR");
      } catch (err) {
        console.error("⚠️ Lỗi kết nối SignalR:", err);
      }
    };

    connectSignalR();
    fetchMessages();

    return () => {
      if (connectionRef.current) connectionRef.current.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerId]);

  // === Render UI ===
  return (
    <div className="chat-popup">
      {/* ==== HEADER ==== */}
      <div className="chat-header">
        <div className="chat-seller-info">
          <img
            src={sellerAvatar || "https://via.placeholder.com/32"}
            alt={sellerName}
            className="chat-seller-avatar"
          />
          <span>{sellerName}</span>
        </div>
        <button onClick={onClose}>×</button>
      </div>

      {/* ==== BODY ==== */}
      <div className="chat-body">
        {messages.length === 0 ? (
          <p className="no-messages">💬 Chưa có tin nhắn nào</p>
        ) : (
          messages.map((m, i) => {
            // ✅ chuẩn logic: tin người bán → trái, mình → phải
            const isMine = m.senderId === "me" || m.senderId !== sellerId;
            const avatarUrl = isMine
              ? localStorage.getItem("userAvatar") ||
                "https://via.placeholder.com/40"
              : sellerAvatar || "https://via.placeholder.com/40";

            return (
              <div
                key={m.id || i}
                className={`chat-message ${isMine ? "sent" : "received"}`}
              >
                {!isMine && (
                  <img src={avatarUrl} alt="seller" className="chat-avatar" />
                )}

                <div className={`message-bubble ${isMine ? "mine" : "theirs"}`}>
                  <div className="message-text">{m.content}</div>
                  <div className="message-time">
                    {new Date(m.sentAt).toLocaleTimeString("vi-VN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef}></div>
      </div>

      {/* ==== INPUT ==== */}
      <div className="chat-input">
        <input
          type="text"
          placeholder="Nhập tin nhắn..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage} disabled={loading}>
          📤
        </button>
      </div>
    </div>
  );
}
