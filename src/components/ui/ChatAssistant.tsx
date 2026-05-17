import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Bot, Loader2, Image as ImageIcon, Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from './ToastProvider'

// Add Speech Recognition to Window interface
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface Message {
  role: 'user' | 'assistant'
  content: string | any[]
  attachmentUrl?: string
}

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi there! I'm Fluix, your personal AI study assistant. How can I help you today?" }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [attachment, setAttachment] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<any>(null)
  const { user } = useAuth()
  const { toast } = useToast()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 50)
    }
  }, [isOpen])

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInput(prev => prev + (prev ? ' ' : '') + transcript)
      }
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error)
        setIsRecording(false)
      }
      
      recognition.onend = () => {
        setIsRecording(false)
      }
      
      recognitionRef.current = recognition
    }
  }, [])

  // Stop speaking when closed
  useEffect(() => {
    if (!isOpen) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
  }, [isOpen])

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop()
      setIsRecording(false)
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start()
        setIsRecording(true)
      } else {
        toast('error', 'Not Supported', 'Voice input is not supported in this browser.')
      }
    }
  }

  const speakText = (text: string) => {
    if (!autoSpeak) return
    window.speechSynthesis.cancel() // stop any current speech
    
    // Strip markdown for better speech
    const cleanText = text.replace(/[*_#`~]/g, '')
    const utterance = new SpeechSynthesisUtterance(cleanText)
    utterance.rate = 1.05
    utterance.pitch = 1
    
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    
    window.speechSynthesis.speak(utterance)
  }

  const stopSpeaking = () => {
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast('error', 'File too large', 'Please select an image smaller than 5MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setAttachment(event.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSend = async () => {
    if ((!input.trim() && !attachment) || isLoading) return

    const userMsg = input.trim()
    const currentAttachment = attachment
    setInput('')
    setAttachment(null) // clear immediately
    
    // UI Representation
    const newMessages: Message[] = [...messages, { 
      role: 'user', 
      content: userMsg,
      attachmentUrl: currentAttachment || undefined
    }]
    setMessages(newMessages)
    setIsLoading(true)
    setTimeout(scrollToBottom, 50)

    try {
      const systemPrompt = {
        role: 'system',
        content: `You are Fluix, a highly intelligent and helpful AI study assistant for the Fluix AI learning platform. The user's name is ${user?.full_name || 'Student'}. Provide clear, concise, and educational answers. Use markdown formatting to make your answers easy to read. ALWAYS structure your answers using bullet points or numbered lists for readability.`
      }

      // Format API payload
      let apiMessages = []
      let useVisionModel = !!currentAttachment

      // Map history for the API payload
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        content: typeof msg.content === 'string' ? msg.content : "User sent an image."
      }))

      // Prepare the current message for API
      let currentApiMessage: any = { role: 'user', content: userMsg }
      
      if (useVisionModel) {
        currentApiMessage.content = [
          { type: 'text', text: userMsg || 'What is in this image?' },
          { type: 'image_url', image_url: { url: currentAttachment } }
        ]
      }

      apiMessages = [systemPrompt, ...formattedHistory, currentApiMessage]

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: useVisionModel ? 'llama-3.2-11b-vision-preview' : 'llama-3.1-8b-instant',
          messages: apiMessages,
          temperature: 0.7,
          max_tokens: 1000
        })
      })

      if (!response.ok) {
        const errData = await response.json().catch(()=>({}))
        throw new Error(errData.error?.message || 'API request failed')
      }
      
      const data = await response.json()
      const aiResponse = data.choices[0].message.content

      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }])
      
      // Auto-speak response
      speakText(aiResponse)
      
    } catch (err: any) {
      console.error('[ChatAssistant] Error:', err)
      toast('error', 'Connection Error', err.message || 'Failed to connect to the AI assistant.')
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now. Please try again in a moment." }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ position: 'fixed', bottom: 32, right: 32, zIndex: 9999 }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{
              position: 'absolute',
              bottom: 80,
              right: 0,
              width: 400,
              height: 600,
              background: 'var(--bg-card-solid)',
              border: '1px solid var(--border)',
              borderRadius: 24,
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '16px 20px',
              background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: 'white'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Fluix Assistant</div>
                  <div style={{ fontSize: 12, opacity: 0.8, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80' }} /> Online
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <button 
                  onClick={() => {
                    if (isSpeaking) {
                      stopSpeaking()
                      setAutoSpeak(false)
                    } else {
                      setAutoSpeak(!autoSpeak)
                    }
                  }}
                  style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', opacity: autoSpeak ? 1 : 0.5 }}
                  title={autoSpeak ? "Mute auto-speak" : "Enable auto-speak"}
                >
                  {isSpeaking ? <Volume2 size={18} className="animate-pulse" /> : autoSpeak ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', opacity: 0.8 }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div style={{
              flex: 1,
              padding: '20px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              background: 'var(--bg)'
            }}>
              {messages.map((msg, i) => {
                const isUser = msg.role === 'user'
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      display: 'flex',
                      gap: 12,
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      maxWidth: '85%'
                    }}
                  >
                    {!isUser && (
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0, marginTop: 4 }}>
                        <Bot size={14} />
                      </div>
                    )}
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: 18,
                      borderTopLeftRadius: !isUser ? 4 : 18,
                      borderTopRightRadius: isUser ? 4 : 18,
                      background: isUser ? 'var(--primary-600)' : 'var(--bg-card)',
                      color: isUser ? 'white' : 'var(--text-primary)',
                      border: isUser ? 'none' : '1px solid var(--border)',
                      fontSize: 14,
                      lineHeight: 1.5,
                      boxShadow: 'var(--shadow-sm)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8
                    }}>
                      {msg.attachmentUrl && (
                        <img src={msg.attachmentUrl} alt="attachment" style={{ maxWidth: '100%', borderRadius: 8, maxHeight: 150, objectFit: 'cover' }} />
                      )}
                      {typeof msg.content === 'string' && msg.content}
                    </div>
                  </motion.div>
                )
              })}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ display: 'flex', gap: 12, maxWidth: '85%' }}
                >
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0, marginTop: 4 }}>
                    <Bot size={14} />
                  </div>
                  <div style={{ padding: '12px 16px', borderRadius: 18, borderTopLeftRadius: 4, background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', gap: 4, alignItems: 'center' }}>
                    <motion.div animate={{ y: [0,-4,0] }} transition={{ repeat: Infinity, duration: 0.6 }} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)' }} />
                    <motion.div animate={{ y: [0,-4,0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)' }} />
                    <motion.div animate={{ y: [0,-4,0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)' }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{
              padding: '16px',
              background: 'var(--bg-card)',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}>
              <AnimatePresence>
                {attachment && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ position: 'relative', width: 60, height: 60, borderRadius: 8, overflow: 'hidden' }}
                  >
                    <img src={attachment} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button 
                      onClick={() => setAttachment(null)}
                      style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', borderRadius: '50%', padding: 2, cursor: 'pointer' }}
                    >
                      <X size={12} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  onChange={handleFileSelect} 
                />
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 8, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Attach Image"
                >
                  <ImageIcon size={20} />
                </button>

                <button 
                  onClick={toggleRecording}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: isRecording ? '#ef4444' : 'var(--text-muted)', 
                    cursor: 'pointer', 
                    padding: 8, 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    animation: isRecording ? 'pulse 1.5s infinite' : 'none'
                  }}
                  title="Voice Dictation"
                >
                  {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                </button>

                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder={isRecording ? "Listening..." : "Ask anything..."}
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    borderRadius: 20,
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    color: 'var(--text-primary)',
                    fontSize: 14,
                    outline: 'none',
                    transition: 'border 0.2s'
                  }}
                  onFocus={e => e.target.style.borderColor = '#2563eb'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSend}
                  disabled={(!input.trim() && !attachment) || isLoading}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: (input.trim() || attachment) && !isLoading ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : 'var(--border)',
                    border: 'none',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: (input.trim() || attachment) && !isLoading ? 'pointer' : 'not-allowed',
                    transition: 'background 0.3s'
                  }}
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} style={{ marginLeft: 2 }} />}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
          border: 'none',
          boxShadow: '0 8px 24px rgba(37,99,235,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          cursor: 'pointer'
        }}
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </motion.button>
    </div>
  )
}
