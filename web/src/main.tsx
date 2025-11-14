import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { AuthProvider } from './presentation/context/AuthContext'
import { setStorage } from '@r1/core'

// Provide a web storage implementation for shared core services
setStorage({
	getItem: (k) => localStorage.getItem(k),
	setItem: (k, v) => localStorage.setItem(k, v),
	removeItem: (k) => localStorage.removeItem(k),
})

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<AuthProvider>
			<BrowserRouter>
				<App />
			</BrowserRouter>
		</AuthProvider>
	</React.StrictMode>
)


