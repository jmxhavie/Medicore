import React, { useState } from 'react';
import { MOCK_USERS, MOCK_MESSAGES } from '../services/mockData';
import { useAuth } from '../App';
import { Search, Send, User as UserIcon } from 'lucide-react';

export const Messages: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  
  // Filter out myself from user list
  const availableUsers = MOCK_USERS.filter(u => u.id !== user?.id && (
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  ));

  const currentChat = MOCK_MESSAGES.filter(msg => 
    (msg.senderId === user?.id && msg.receiverId === selectedUser) ||
    (msg.senderId === selectedUser && msg.receiverId === user?.id)
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const handleSend = () => {
    if (!newMessage.trim() || !selectedUser || !user) return;
    
    // In a real app, this would push to backend
    const newMsg = {
        id: `msg-${Date.now()}`,
        senderId: user.id,
        receiverId: selectedUser,
        content: newMessage,
        timestamp: new Date().toISOString(),
        read: false
    };
    MOCK_MESSAGES.push(newMsg);
    setNewMessage('');
  };

  const getSelectedUserName = () => {
    const u = MOCK_USERS.find(u => u.id === selectedUser);
    return u ? u.name : 'Select a user';
  };

  return (
    <div className="flex h-[calc(100vh-120px)] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Sidebar / User List */}
      <div className="w-1/3 border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Messages</h2>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                <input 
                    type="text" 
                    placeholder="Search staff..." 
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
        <div className="flex-1 overflow-y-auto">
            {availableUsers.map(u => (
                <div 
                    key={u.id}
                    onClick={() => setSelectedUser(u.id)}
                    className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${selectedUser === u.id ? 'bg-teal-50 border-l-4 border-l-teal-500' : ''}`}
                >
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600">
                            <UserIcon size={20} />
                        </div>
                        <div>
                            <p className="font-medium text-slate-800">{u.name}</p>
                            <p className="text-xs text-slate-500 capitalize">{u.role.replace('_', ' ').toLowerCase()}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50">
        {selectedUser ? (
            <>
                <div className="h-16 bg-white border-b border-slate-200 flex items-center px-6 shadow-sm">
                    <h3 className="font-bold text-slate-800">{getSelectedUserName()}</h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {currentChat.map(msg => {
                        const isMe = msg.senderId === user?.id;
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] p-3 rounded-xl shadow-sm ${isMe ? 'bg-teal-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'}`}>
                                    <p className="text-sm">{msg.content}</p>
                                    <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-teal-200' : 'text-slate-400'}`}>
                                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                    {currentChat.length === 0 && (
                        <div className="text-center text-slate-400 mt-10">
                            <p>Start a conversation with {getSelectedUserName()}</p>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-white border-t border-slate-200">
                    <div className="flex space-x-2">
                        <input 
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="Type your message..."
                        />
                        <button 
                            onClick={handleSend}
                            className="bg-teal-600 hover:bg-teal-700 text-white p-2 rounded-lg transition-colors"
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            </>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4 text-slate-500">
                    <UserIcon size={40} />
                </div>
                <p className="text-lg font-medium">Select a colleague to start messaging</p>
            </div>
        )}
      </div>
    </div>
  );
};