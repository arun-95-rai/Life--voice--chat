import React, { useEffect, useState, useRef } from "react";
import {
  collection,
  addDoc,
  setDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";
import "./PrivateChat.css";
import GiphyStore from "./GiphyStore";

export default function PrivateChat({ user, db, chatUser, onClose, profilePhoto, onOpenProfile }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [showGiphy, setShowGiphy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedVoice, setRecordedVoice] = useState(null);
  const [uploadingVoice, setUploadingVoice] = useState(false);
  const recorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const chatId = [user.uid, chatUser.uid].sort().join("_");

const emojiGroups = {
  "😀 Smileys": "😀 😃 😄 😁 😆 😅 😂 🤣 🥲 ☺️ 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🫢 🫡 🤫 🤥 😶 😐 😑 😬 🫠 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕",
  "❤️ Hearts": "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ❤️‍🔥 ❤️‍🩹",
  "👋 People": "👋 🤚 🖐️ ✋ 🖖 🫱 🫲 🫳 🫴 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🙏 ✍️ 💅 🤳 💪 🦾 🦿 🦵 🦶 👂 🦻 👃 🧠 🫀 🫁 🦷 🦴 👀 👁️ 👅 👄 🫦",
  "🐶 Animals": "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🪱 🦋 🐌 🐞 🐜 🪰 🕷️ 🦂 🐢 🐍 🦎 🐙 🦑 🦀 🐠 🐟 🐬 🐳 🦈 🐊 🐘 🦒 🦓 🦍 🦧 🐪 🐫 🦘 🦬 🐄 🐎 🐖 🐑 🐐 🦌 🐕 🐈 🐓 🦃 🦚 🦜 🦢 🦩 🕊️ 🐇 🦔 🐿️",
  "🌿 Nature": "🌵 🎄 🌲 🌳 🌴 🪵 🌱 🌿 ☘️ 🍀 🎍 🪴 🎋 🍃 🍂 🍁 🍄 🌾 💐 🌷 🌹 🥀 🪻 🏵️ 🌻 🌼 🌸 🌺 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 🌎 🌍 🌏 🪐 💫 ⭐ 🌟 ✨ ⚡ ☄️ 💥 🔥 🌈 ☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 💧 💦 ☔ 🌊",
  "🍔 Food": "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🫒 🥑 🍆 🥔 🥕 🌽 🌶️ 🫑 🥒 🥬 🥦 🧄 🧅 🍄 🥜 🌰 🍞 🥐 🥖 🫓 🥨 🥯 🥞 🧇 🧀 🍖 🍗 🥩 🥓 🍔 🍟 🍕 🌭 🥪 🌮 🌯 🫔 🥙 🧆 🥚 🍳 🥘 🍲 🥣 🥗 🍿 🧈 🧂 🥫 🍱 🍘 🍙 🍚 🍛 🍜 🍝 🍠 🍢 🍣 🍤 🍥 🥮 🍡 🥟 🥠 🥡 🍦 🍧 🍨 🍩 🍪 🎂 🍰 🧁 🍫 🍬 🍭 🍮 🍯 🍼 🥛 ☕ 🫖 🍵 🧃 🥤 🧋 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉",
  "⚽ Activities": "⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 ⛷️ 🏂 🏋️ 🤼 🤸 ⛹️ 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🚴 🚵 🎯 🪂 🎮 🕹️ 🎲 ♟️ 🧩 🧸 🪅 🪩 🎭 🎨 🖼️ 🎼 🎤 🎧 🎷 🪗 🎸 🎹 🎺 🎻 🪕 🥁",
  "🚗 Travel": "🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🏍️ 🛵 🚲 🛴 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 ✈️ 🛫 🛬 🛩️ 🚀 🛸 🚁 ⛵ 🚤 🛥️ 🛳️ ⛴️ 🚢 ⚓ 🗺️ 🗽 🗼 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🗻 🏕️ ⛺ 🏠 🏡 🏢 🏬 🏥 🏦 🏨 🏪 🏫 🏛️ ⛪ 🕌 🛕 🕍 ⛩️",
  "💡 Objects": "⌚ 📱 📲 💻 ⌨️ 🖥️ 🖨️ 🖱️ 🖲️ 💽 💾 💿 📀 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ 🎚️ 🎛️ 🧭 ⏱️ ⏰ ⌛ ⏳ 📡 🔋 🪫 🔌 💡 🔦 🕯️ 🧯 🛢️ 💸 💵 💴 💶 💷 💰 🪙 💳 💎 ⚖️ 🪜 🧰 🔧 🔨 ⚒️ 🛠️ ⛏️ 🪚 🔩 ⚙️ 🧱 🪞 🪟 🛏️ 🛋️ 🚪 🪑 🚽 🚿 🛁 🧴 🧷 🧹 🧺 🧻 🧼 🪥 🧽 🧸 🎁 🎈 🎀 🏆 🥇 🥈 🥉 🏅 🎖️ 📦 ✉️ 📩 📫 📮 📚 📖 📝 ✏️ 🖊️ 🖋️ 📌 📍 ✂️ 🔒 🔑 🔨",
  "❤️ Symbols": "❤️ 💯 🔥 ✨ ⭐ 🌟 💫 🎉 🎊 🎈 🎁 🏆 👑 💍 💎 ☮️ ✝️ ☪️ 🕉️ ☯️ ✡️ 🔯 🕎 ☦️ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟥 🟧 🟨 🟩 🟦 🟪 ⬛ ⬜ ◼️ ◻️ 🔶 🔷 🔸 🔹 ❗ ❓ ‼️ ⁉️ ♻️ ⚠️ 🚫 ⛔ ✅ ☑️ ✔️ ❌ ❎ ➕ ➖ ➗ ✖️ 💲 ©️ ®️ ™️",
  "🏳️ Flags": "🏳️ 🏴 🏁 🚩 🏳️‍🌈 🏳️‍⚧️ 🇮🇳 🇺🇸 🇬🇧 🇨🇦 🇦🇺 🇳🇿 🇵🇰 🇧🇩 🇳🇵 🇱🇰 🇦🇪 🇸🇦 🇶🇦 🇰🇼 🇴🇲 🇧🇭 🇯🇵 🇨🇳 🇰🇷 🇷🇺 🇫🇷 🇩🇪 🇮🇹 🇪🇸 🇧🇷 🇿🇦 🇮🇩 🇲🇾 🇸🇬 🇹🇭 🇹🇷 🇺🇦 🇲🇽 🇪🇬"
};

const [emojiCategory, setEmojiCategory] = useState("😀 Smileys");
  const [recentEmojis, setRecentEmojis] = useState([]);
  const addChatEmoji = (emoji) => {
    setMessage(v => v + emoji);
    setRecentEmojis(prev => [emoji, ...prev.filter(x => x !== emoji)].slice(0, 24));
  };

const [emojiSearch, setEmojiSearch] = useState("");
  const [showEmojiSearch, setShowEmojiSearch] = useState(false);

  const senderPhoto = profilePhoto || user?.photoURL || user?.profilePhoto || localStorage.getItem("lifeProfilePhoto") || "";

  useEffect(() => {
    if (!user?.uid || !chatUser?.uid || !db) return;

    const messagesRef = collection(db, "chats", chatId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, snapshot => {
      setMessages(snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      })));
    }, err => {
      console.error("Private chat error:", err);
      setError("Chat load nahi hui. Firestore Rules check karein.");
    });

    return unsubscribe;
  }, [chatId, user?.uid, chatUser?.uid, db]);

  const sendMessage = async () => {
    const text = message.trim();
    if (!text || sending) return;

    setSending(true);
    setError("");

    try {
      const participants = [user.uid, chatUser.uid].sort();

      await setDoc(doc(db, "chats", chatId), {
        participants,
        lastMessage: text,
        updatedAt: serverTimestamp()
      }, { merge: true });

      await addDoc(collection(db, "chats", chatId, "messages"), {
        senderId: user.uid,
      senderPhoto,
        text,
        createdAt: serverTimestamp()
      });

      setMessage("");
    } catch (err) {
      console.error("Message send error:", err);
      setError("Message send nahi hua. Firestore Rules check karein.");
    } finally {
      setSending(false);
    }
  };



  const sendPhoto = async (file) => {
    if (!file || !file.type.startsWith("image/")) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Photo 5 MB se chhoti honi chahiye.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "life_moments");

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/wykiw5q9/image/upload",
        { method: "POST", body: formData }
      );

      const result = await response.json();

      if (!response.ok || !result.secure_url) {
        throw new Error(result.error?.message || "Cloudinary upload failed");
      }

      await setDoc(doc(db, "chats", chatId), {
        participants: [user.uid, chatUser.uid].sort(),
        lastMessage: "📷 Photo",
        updatedAt: serverTimestamp()
      }, { merge: true });

      await addDoc(collection(db, "chats", chatId, "messages"), {
        senderId: user.uid,
      senderPhoto,
        text: "📷 Photo",
        type: "image",
        imageUrl: result.secure_url,
        createdAt: serverTimestamp()
      });

    } catch (err) {
      console.error("Photo send error:", err);
      setError("Photo send nahi hua: " + err.message);
    } finally {
      setSending(false);
    }
  };


  const sendGif = async (gifUrl) => {
    if (!gifUrl || sending) return;
    setSending(true);
    setError("");
    try {
      await setDoc(doc(db, "chats", chatId), {
        participants: [user.uid, chatUser.uid].sort(),
        lastMessage: "🎞️ GIF",
        updatedAt: serverTimestamp()
      }, { merge: true });

      await addDoc(collection(db, "chats", chatId, "messages"), {
        senderId: user.uid,
        senderPhoto,
        text: "🎞️ GIF",
        type: "gif",
        gifUrl,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      setError("GIF send nahi hua: " + err.message);
    } finally {
      setSending(false);
    }
  };

  const startVoiceRecording = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        setError("Is browser mein voice recording supported nahi hai.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = event => {
        if (event.data && event.data.size) audioChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm"
        });
        setRecordedVoice({ blob, url: URL.createObjectURL(blob) });
        stream.getTracks().forEach(track => track.stop());
        setRecording(false);
      };
      recorder.start();
      setRecording(true);
      setError("");
    } catch (err) {
      setError("Microphone permission dein: " + (err.message || ""));
    }
  };

  const stopVoiceRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const sendVoiceMessage = async () => {
    if (!recordedVoice || uploadingVoice) return;
    setUploadingVoice(true);
    setError("");
    try {
      const data = new FormData();
      data.append("file", recordedVoice.blob, "voice-message.webm");
      data.append("upload_preset", "life_moments");
      const response = await fetch(
        "https://api.cloudinary.com/v1_1/wykiw5q9/video/upload",
        { method: "POST", body: data }
      );
      const result = await response.json();
      if (!response.ok || !result.secure_url) {
        throw new Error(result.error?.message || "Audio upload failed");
      }
      await setDoc(doc(db, "chats", chatId), {
        participants: [user.uid, chatUser.uid].sort(),
        lastMessage: "🎤 Voice Message",
        updatedAt: serverTimestamp()
      }, { merge: true });
      await addDoc(collection(db, "chats", chatId, "messages"), {
        senderId: user.uid,
      senderPhoto,
        text: "🎤 Voice Message",
        type: "audio",
        audioUrl: result.secure_url,
        createdAt: serverTimestamp()
      });
      URL.revokeObjectURL(recordedVoice.url);
      setRecordedVoice(null);
    } catch (err) {
      setError("Voice send nahi hua: " + (err.message || "Upload error"));
    } finally {
      setUploadingVoice(false);
    }
  };


  return (
    <main className="private-chat">
      <header className="private-chat-header">
        <button onClick={onClose} className="private-chat-back">‹</button>
        {chatUser.profilePhoto || chatUser.photoURL ? (
          <img
            src={chatUser.profilePhoto || chatUser.photoURL}
            alt=""
            className="private-chat-avatar" onClick={() => onOpenProfile?.(chatUser)} style={{cursor:"pointer"}}
          />
        ) : (
          <div className="private-chat-avatar private-chat-avatar-empty">
            {(chatUser.name || "U").charAt(0).toUpperCase()}
          </div>
        )}
        <strong>{chatUser.name || chatUser.displayName || "User"}</strong>
      </header>

      <section className="private-chat-messages">
        {messages.length === 0 ? (
          <p className="private-chat-empty">Namaste! Apna pehla message bhejein 👋</p>
        ) : (
          messages.map(item => (
            <div
              key={item.id}
              className={`private-chat-message-row ${
                item.senderId === user.uid ? "mine-row" : "theirs-row"
              }`}
            >
              <img
                className="private-chat-message-avatar" onClick={() => onOpenProfile?.(item.senderId === user.uid ? user : chatUser)} style={{cursor:"pointer"}}
                src={item.senderPhoto || (item.senderId === user.uid ? senderPhoto : (chatUser?.profilePhoto || chatUser?.photoURL || ""))}
                alt="DP"
              />
              <div className={`private-chat-bubble ${
                item.senderId === user.uid ? "mine" : "theirs"
              }`}>
              {item.gifUrl ? (
              <img src={item.gifUrl} alt="GIF" style={{maxWidth:"220px",width:"100%",borderRadius:"10px"}} />
            ) : item.audioUrl ? (
          <div className="private-chat-audio">
            <span>🎤 Voice Message</span>
            <audio controls preload="metadata" src={item.audioUrl} />
          </div>
        ) : item.imageUrl ? (
              <div className="private-chat-photo-wrap">
                <img src={item.imageUrl} alt="Shared photo"
                  className="private-chat-photo" />
                <button type="button"
                  className="private-chat-download"
                  onClick={async () => {
                    try {
                      const response = await fetch(item.imageUrl);
                      if (!response.ok) throw new Error("Download failed");
                      const blob = await response.blob();
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = "Life-Chat-Photo.jpg";
                      document.body.appendChild(link);
                      link.click();
                      link.remove();
                      setTimeout(() => URL.revokeObjectURL(url), 2000);
                    } catch (error) {
                      setError("Photo download nahi hua.");
                    }
                  }}>
                  ⬇️ Download Photo
                </button>
              </div>
            ) : item.text}
            </div>
            </div>
          ))
        )}
      </section>

      <form

        className="private-chat-input"
        onSubmit={e => {
          e.preventDefault();
          sendMessage();
        }}
      >
        <input
          value={message}
          onChange={e => setMessage(e.target.value)}
          onFocus={() => {
              setShowEmoji(false);
              setShowEmojiSearch(false);
              setEmojiSearch("");
            }}
            placeholder="Message likhein..."
        />
        <button type="submit" disabled={!message.trim() || sending}>
          {sending ? "..." : "➤"}
        </button>
      </form>


      {error && <p className="private-chat-error">{error}</p>}
      {showEmoji && (
  <div className="private-chat-emoji-panel">
    {showEmojiSearch && (
      <input
        className="private-chat-emoji-search"
        value={emojiSearch}
        onChange={e => setEmojiSearch(e.target.value)}
        placeholder="🔍 Search emoji..."
        autoFocus
      />
    )}

    {!showEmojiSearch && recentEmojis.length > 0 && (
      <div className="private-chat-emoji-recents">
        <strong>Recents</strong>
        <div className="private-chat-emoji-grid">
          {recentEmojis.map((emoji, index) => (
            <button type="button" key={emoji + index} onClick={() => addChatEmoji(emoji)}>{emoji}</button>
          ))}
        </div>
      </div>
    )}

    <div className="private-chat-emoji-grid">
      {(emojiSearch
        ? Object.values(emojiGroups).join(" ").split(" ").filter(Boolean)
        : emojiGroups[emojiCategory].split(" ")
      )
        .filter((emoji, index, list) => list.indexOf(emoji) === index)
        .filter(emoji => !emojiSearch || emoji.includes(emojiSearch))
        .map((emoji, index) => (
          <button type="button" key={emoji + index} onClick={() => addChatEmoji(emoji)}>{emoji}</button>
        ))}
    </div>

    <div className="private-chat-emoji-bottom">
      <button type="button" className="private-chat-emoji-search-toggle"
        onClick={() => { setShowEmojiSearch(v => !v); setEmojiSearch(""); }}
        aria-label="Search emoji">🔍</button>
      {Object.keys(emojiGroups).map(category => (
        <button type="button" key={category}
          className={emojiCategory === category ? "active" : ""}
          onClick={() => { setEmojiCategory(category); setEmojiSearch(""); setShowEmojiSearch(false); }}
          aria-label={category}>
          {category.split(" ")[0]}
        </button>
      ))}
    </div>
  </div>
)}
{recordedVoice && (
        <div className="private-chat-voice-preview">
          <audio controls src={recordedVoice.url} />
          <button type="button" onClick={() => {
            URL.revokeObjectURL(recordedVoice.url);
            setRecordedVoice(null);
          }}>Cancel</button>
          <button type="button" onClick={sendVoiceMessage} disabled={uploadingVoice}>
            {uploadingVoice ? "Sending..." : "Send Voice"}
          </button>
        </div>
      )}
      <input
          id="private-chat-photo-input"
          type="file"
          accept="image/*"
          hidden
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) sendPhoto(file);
            e.target.value = "";
          }}
        />
        <input
        id="private-chat-gif-input"
        type="file"
        accept="image/gif,.gif"
        hidden
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) sendPhoto(file);
          e.target.value = "";
        }}
      />

      {!showEmoji && (
      <div className="private-chat-tools">
        <button type="button" onClick={() => document.getElementById("private-chat-photo-input")?.click()}>🖼️</button>
        <button type="button" onClick={(e) => { e.preventDefault(); document.activeElement?.blur(); setShowEmoji(v => !v); }}>😊</button>
        <button
  type="button"
  className={recording ? "private-chat-voice-recording" : "private-chat-voice-record-btn"}
  onClick={() => {
    if (recording) {
      stopVoiceRecording();
    } else {
      startVoiceRecording();
    }
  }}
  aria-label={recording ? "Stop recording" : "Start recording"}
>
  {recording ? "🔴 Stop Recording" : "🎙️"}
</button>
        <button
          type="button"
          onClick={() => setShowGiphy(true)}
        >GIF</button>
        <button type="button">🏷️</button>
        <button type="button">🎁</button>
      </div>
    )}
    {showGiphy && <GiphyStore onClose={() => setShowGiphy(false)} onSelect={(url) => { sendGif(url); setShowGiphy(false); }} />}
    </main>
  );
}

