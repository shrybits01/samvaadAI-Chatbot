// ══════════════════════════════════════════════════════════
// NO API KEY HERE! Secure! ✅
// ══════════════════════════════════════════════════════════

const BACKEND_URL = 'http://localhost:3000';

let messages = {
    history: [],
};

// ══════════════════════════════════════════════════════════
// FORMAT RESPONSE
// ══════════════════════════════════════════════════════════

function formatResponse(text) {
    // Convert **bold** to <strong>
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert code blocks ```code```
    text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    
    // Convert inline code `code`
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Convert line breaks
    text = text.replace(/\n/g, '<br>');
    
    return text;
}

// ══════════════════════════════════════════════════════════
// SEND MESSAGE TO BACKEND
// ══════════════════════════════════════════════════════════

async function sendMessage() {
    const inputField = document.querySelector(".chat-window input");
    const chatBox = document.querySelector(".chat-window .chat");
    const userMessage = inputField.value.trim();
    
    if (!userMessage) return;
    
    try {
        // Clear input
        inputField.value = "";
        
        // Display user message
        chatBox.insertAdjacentHTML("beforeend", `
            <div class="user">
                <p>${userMessage}</p>
            </div>
        `);

        // Show loader
        chatBox.insertAdjacentHTML("beforeend", `
            <div class="loader"></div>
        `);

        // Auto-scroll
        chatBox.scrollTop = chatBox.scrollHeight;

        console.log('📤 Sending to backend:', userMessage.substring(0, 30) + '...');

        // Send to backend (NO API KEY!)
        const response = await fetch(`${BACKEND_URL}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: userMessage,
                history: messages.history
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to get response');
        }

        console.log('✅ Response received from backend');

        // Remove loader
        const loader = document.querySelector(".loader");
        if (loader) loader.remove();

        // Format and display AI response
        const formattedResponse = formatResponse(data.response);
        chatBox.insertAdjacentHTML("beforeend", `
            <div class="model">
                <p>${formattedResponse}</p>
            </div>
        `);

        // Save to history
        messages.history.push({
            role: "user",
            parts: [{ text: userMessage }],
        });

        messages.history.push({
            role: "model",
            parts: [{ text: data.response }],
        });

        // Auto-scroll to bottom
        chatBox.scrollTop = chatBox.scrollHeight;

    } catch (error) {
        console.error("❌ Error:", error);
        
        // Remove loader if exists
        const loader = document.querySelector(".loader");
        if (loader) loader.remove();
        
        // Show error message
        chatBox.insertAdjacentHTML("beforeend", `
            <div class="error">
                <p>⚠️ Connection error! Make sure backend is running on port 3000.</p>
            </div>
        `);
        
        chatBox.scrollTop = chatBox.scrollHeight;
    }
}

// ══════════════════════════════════════════════════════════
// EVENT LISTENERS
// ══════════════════════════════════════════════════════════

// Send on button click
document.querySelector(".chat-window .input-area button")
    .addEventListener("click", () => sendMessage());

// Send on Enter key
document.querySelector(".chat-window input")
    .addEventListener("keypress", (e) => {
        if (e.key === "Enter") sendMessage();
    });

// Open chat
document.querySelector(".chat-button")
    .addEventListener("click", () => {
        document.querySelector("body").classList.add("chat-open");
    });

// Close chat
document.querySelector(".chat-window button.close")
    .addEventListener("click", () => {
        document.querySelector("body").classList.remove("chat-open");
    });

console.log('🎯 SamvaadAI Frontend loaded! Backend URL:', BACKEND_URL);