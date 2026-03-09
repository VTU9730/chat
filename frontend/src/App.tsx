import { ChatApp } from './components/ChatApp'
import { AuthProvider } from './context/AuthContext'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <ChatApp />
    </AuthProvider>
  )
}

export default App
