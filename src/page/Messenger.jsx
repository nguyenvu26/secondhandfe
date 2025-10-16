import React, { useState, useEffect } from "react";
import "./Messenger.css";

const API_BASE = "https://api.recloopmart.com/api/Messenger";

export default function Messenger() {
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  // 🧩 Lấy danh sách liên hệ
  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/contacts`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((item, i) =>
          typeof item === "string" ? { id: i + 1, name: item, avatarUrl: "" } : item
        );
        setContacts(formatted);
      })
      .catch((err) => console.error("❌ Lỗi lấy danh bạ:", err));
  }, [token]);

  // 🧩 Lấy tin nhắn khi chọn liên hệ
  const loadMessages = (contact) => {
    if (!contact?.id) return;
    setActiveContact(contact);
    setMessages([]);
    setLoading(true);

    fetch(`${API_BASE}?userId=${contact.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Lỗi tải tin nhắn");
        return res.json();
      })
      .then((data) => {
        setMessages(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error("❌ Lỗi load tin nhắn:", err))
      .finally(() => setLoading(false));
  };

  // 🧩 Gửi tin nhắn
  const sendMessage = async () => {
    if (!content.trim() || !activeContact) return;

    const payload = {
      receiverId: activeContact.id,
      productId: null,
      content: content.trim(),
    };

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const newMsg = {
          senderName: "Bạn",
          receiverId: activeContact.id,
          content: content.trim(),
          sentAt: new Date().toISOString(),
          isMine: true,
        };
        setMessages((prev) => [...prev, newMsg]);
        setContent("");
      } else {
        console.error("❌ Gửi tin nhắn thất bại:", await res.text());
      }
    } catch (err) {
      console.error("⚠️ Lỗi khi gửi tin nhắn:", err);
    }
  };

  return (
    <div className="messenger-container">
      {/* === SIDEBAR === */}
      <div className="sidebar">
        <h2>Hộp thư</h2>
        <div className="contact-list">
          {contacts.length === 0 ? (
            <p className="empty-text">Chưa có cuộc trò chuyện nào.</p>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                className={`contact-item ${activeContact?.id === c.id ? "active" : ""}`}
                onClick={() => loadMessages(c)}
              >
                <img
                  src={c.avatarUrl || "https://via.placeholder.com/40"}
                  alt={c.name}
                  className="contact-avatar"
                />
                <div className="contact-info">
                  <p className="name">{c.name || "Không tên"}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* === CHAT AREA === */}
      <div className="chat-area">
        {activeContact ? (
          <>
            <div className="chat-header">
              <img
                src={activeContact.avatarUrl || "https://via.placeholder.com/40"}
                alt={activeContact.name}
                className="header-avatar"
              />
              <h3>{activeContact.name}</h3>
            </div>

            <div className="chat-messages">
              {loading ? (
                <p className="loading-text">Đang tải tin nhắn...</p>
              ) : messages.length === 0 ? (
                <p className="empty-text">Chưa có tin nhắn nào.</p>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={`message ${msg.isMine ? "mine" : "theirs"}`}>
                    <div className="bubble">
                      <p>{msg.content}</p>
                      <span className="time">
                        {new Date(msg.sentAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="chat-input">
              <input
                type="text"
                placeholder="Nhập tin nhắn..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button onClick={sendMessage}>Gửi</button>
            </div>
          </>
        ) : (
          <div className="empty-chat">
            <p>Chọn một người để bắt đầu trò chuyện</p>
          </div>
        )}
      </div>
    </div>
  );
}
