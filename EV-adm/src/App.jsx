import { Navigate, Route, Routes } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

import Login from './pages/auth/Login.jsx'
import Signup from './pages/auth/Signup.jsx'
import Home from './pages/HomePage.jsx'
import EventCreateion from './pages/event/EventCreateion.jsx'
import { baseURL } from './constants/url.js'
import AllEventsList from './pages/event/AllEventsList.jsx'

const App = () => {
  const { data: authAdmin, isLoading, error } = useQuery({
    queryKey: ['authAdmin'],
    queryFn: async () => {
      try {
        const res = await fetch(`${baseURL}/api/admin/me`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          }
        })
        const resData = await res.json();

        if (!res.ok) {
          throw new Error(resData.error || 'something went wrong')
        }
        return resData
      } catch (err) {
        console.log('error in app.js :', err.message)
        return null;
      }
    },
    retry: false
  });

  if (error) {
    console.log('ERROR GOT : ', error)
  }

  if (isLoading) {
    return (
      <div className="min-h-dvh grid place-items-center bg-linear-to-br from-slate-950 via-emerald-950 to-slate-900 px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/10 p-8 text-center text-white backdrop-blur-xl">
          <p className="text-2xl font-black tracking-tight">Preparing workspace</p>
          <p className="mt-2 text-sm text-white/70">
            Checking your admin session.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Routes>
        <Route path='/login' element={!authAdmin ? <Login /> : <Navigate to='/' />} />
        <Route path='/signup' element={!authAdmin ? <Signup /> : <Navigate to='/' />} />
        <Route path='/create' element={authAdmin ? <EventCreateion /> : <Navigate to='/login' />} />
        <Route path='/allevents' element={authAdmin ? <AllEventsList /> : <Navigate to='/login' />} />
        <Route path='/' element={authAdmin ? <Home /> : <Navigate to='/login' />} />
      </Routes>
      <Toaster
        toastOptions={{
          duration: 1800,
        }}
      />
    </div>
  )
}

export default App
