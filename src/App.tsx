import React from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { FileUpload } from './components/FileUpload';
import { Chat } from './components/Chat';
import { extractFinancialData, chatWithAI } from './services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [extractedData, setExtractedData] = React.useState<any>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [processingStatus, setProcessingStatus] = React.useState('');
  const [chatMessages, setChatMessages] = React.useState<any[]>([]);
  const [isChatLoading, setIsChatLoading] = React.useState(false);
  const [hasApiKey, setHasApiKey] = React.useState(false);

  React.useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore
      if (window.aistudio?.hasSelectedApiKey) {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      } else {
        setHasApiKey(true); // Fallback
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    // @ts-ignore
    if (window.aistudio?.openSelectKey) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!hasApiKey) {
      handleSelectKey();
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('Reading document...');
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      setProcessingStatus('Analyzing pages (this may take a minute for large files)...');
      
      // Simulated progress for multi-page feel
      const statusInterval = setInterval(() => {
        const statuses = [
          'Extracting transaction data...',
          'Categorizing expenses...',
          'Identifying financial patterns...',
          'Generating AI insights...',
          'Finalizing report...'
        ];
        setProcessingStatus(prev => {
          const currentIndex = statuses.indexOf(prev);
          if (currentIndex < statuses.length - 1) return statuses[currentIndex + 1];
          return prev;
        });
      }, 8000);

      const data = await extractFinancialData(base64, file.type);
      clearInterval(statusInterval);
      
      setExtractedData(data);
      setActiveTab('dashboard');
    } catch (error: any) {
      console.error("Extraction failed:", error);
      if (error.message?.includes("Requested entity was not found")) {
        setHasApiKey(false);
        alert("API Key session expired. Please select your API key again.");
      } else {
        alert("Failed to extract data. Please check your file format or try a smaller file.");
      }
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleSendMessage = async (message: string) => {
    const newUserMessage = { role: 'user', content: message };
    setChatMessages(prev => [...prev, newUserMessage]);
    setIsChatLoading(true);

    try {
      const response = await chatWithAI(chatMessages, message, extractedData);
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error("Chat failed:", error);
      setChatMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error processing your request." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <Dashboard data={extractedData} />}
              {activeTab === 'upload' && (
                <FileUpload 
                  onUpload={handleFileUpload} 
                  isProcessing={isProcessing} 
                  processingStatus={processingStatus}
                  hasApiKey={hasApiKey}
                  onSelectKey={handleSelectKey}
                />
              )}
              {activeTab === 'chat' && (
                <Chat 
                  messages={chatMessages} 
                  onSendMessage={handleSendMessage} 
                  isLoading={isChatLoading} 
                />
              )}
              {activeTab === 'billing' && (
                <div className="flex items-center justify-center h-[60vh] text-zinc-400">
                  <p>Billing settings coming soon.</p>
                </div>
              )}
              {activeTab === 'settings' && (
                <div className="flex items-center justify-center h-[60vh] text-zinc-400">
                  <p>Account settings coming soon.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
