import React, { useEffect } from 'react'
import { Routes, Route, useLocation } from "react-router-dom";
import Home from './pages/Home'
import Collection from './pages/Collection'
import Contact from './pages/Contact';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Login from './pages/Login';
import PlaceOrder from './pages/PlaceOrder';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SearchBar from './components/SearchBar';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'
import Verify from './pages/Verify';
import Profile from './pages/Profile';

const App = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <div className='w-full'>
      <ToastContainer
        position="top-center"
        autoClose={1500}
        hideProgressBar
        newestOnTop
        closeOnClick
        pauseOnHover={false}
        draggable={false}
        transition={Slide}
        toastClassName="fresh-toast"
        bodyClassName="fresh-toast-body"
        closeButton={false}
      />
      <Navbar />
      <SearchBar />
      <div className='px-[5%] sm:px-[7%] md:px-[9%] lg:px-[11%]'>
        <Routes>
          <Route path='/' element={<Home/>} />
          <Route path='/collection' element={<Collection/>} />
          <Route path='/product/:productId' element={<Product/>} />
          <Route path='/cart' element={<Cart/>} />
          <Route path='/login' element={<Login/>} />
          <Route path='/place-order' element={<PlaceOrder/>} />
          <Route path='/orders' element={<Orders/>} />
          <Route path='/orders/:orderId' element={<OrderDetail/>} />
          <Route path='/profile' element={<Profile/>} />
          <Route path='/verify' element={<Verify/>} />
        </Routes>
        <Footer/>
      </div>
    </div>
  )
}

export default App