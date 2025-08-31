import React, { useState, useRef } from "react";
import Sidebar from "./Sidebar";
import MessageList, { type Msg } from "./MessageList/MessageList";
import "./UserPage.css";
import { SlControlPlay } from "react-icons/sl";

const UserPage: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const [question, setQuestion] = useState<string>("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // 質問送信
  const handleSubmit = async (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    const content = question.trim();
    if (!content) return;

    const uid = crypto.randomUUID();
    // ユーザーメッセージを追加
    setMessages((prev) => [
      ...prev,
      { id: uid, role: "user", text: content, timestamp: new Date() },
    ]);

    setQuestion("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    try {
      const res = await fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: content, session_id: sessionId }),
      });

      if (!res.ok) throw new Error("Network response was not ok");

      const data = await res.json();

      // 新しい sessionId を保持
      if (data.sessionId) setSessionId(data.sessionId);

      // AI回答をチャットに追加
      const aid = crypto.randomUUID();
      const aiText = data.answer || "AIからの回答が取得できませんでした";
      setMessages((prev) => [
        ...prev,
        { id: aid, role: "ai", text: aiText, timestamp: new Date() },
      ]);

    } catch (err: any) {
      console.error("Fetch error:", err);
      const eid = crypto.randomUUID();
      setMessages((prev) => [
        ...prev,
        { id: eid, role: "ai", text: `エラーが発生しました: ${err.message || err}`, timestamp: new Date() },
      ]);
    }
  };

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    textarea.style.height = "auto";
    textarea.style.height = textarea.scrollHeight + "px";
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div>
      {!isSidebarOpen && (
        <div
          style={{
            position: "fixed",
            left: 0,
            top: "50%",
            transform: "translateY(-50%)",
            width: "50px",
            height: "50px",
            backgroundColor: "#007bff",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            borderTopRightRadius: "5px",
            borderBottomRightRadius: "5px",
          }}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onClick={() => setIsSidebarOpen(true)}
        >
          ☰
          {isHovering && (
            <div
              style={{
                position: "absolute",
                left: "110%",
                top: "50%",
                transform: "translateY(-50%)",
                marginLeft: "10px",
                backgroundColor: "black",
                color: "white",
                padding: "5px 10px",
                borderRadius: "5px",
                whiteSpace: "nowrap",
              }}
            >
              サイドバーを開く
            </div>
          )}
        </div>
      )}

      {isSidebarOpen && <Sidebar onClose={() => setIsSidebarOpen(false)} />}

      <div className="wrapper">
        {messages.length === 0 && <p className="title">はじめましょう！</p>}

        <MessageList messages={messages} />

        <div className="container">
          <form onSubmit={handleSubmit} className="postForm">
            <textarea
              ref={textareaRef}
              value={question}
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="メッセージを入力してください..."
              className="textArea"
            />
            <button type="submit" className="postButton">
              <SlControlPlay size={24} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserPage;
