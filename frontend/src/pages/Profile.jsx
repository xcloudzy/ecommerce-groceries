import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from '../components/Title';

const Profile = () => {
  const { token, backendUrl, navigate } = useContext(ShopContext);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    if (!token) {
      navigate('/login');
    } else {
      getUserProfile();
    }
  }, [token]);

  const getUserProfile = async () => {
    try {
      const response = await axios.post(backendUrl + '/api/user/profile', {}, { headers: { token } });
      if (response.data.success) {
        setUserData(response.data.user);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  if (!userData) {
    return <div className="min-h-[80vh] flex justify-center items-center">Loading...</div>;
  }

  return (
    <div className='pt-10 mb-10'>
        <div className='text-3xl text-center mb-8'>
            <Title text1={'MY'} text2={'PROFILE'} />
        </div>
        <div className="max-w-max mx-auto shadow-lg rounded-2xl p-8 bg-gradient-to-br from-gray-50 to-emerald-50 border border-gray-100">
            <div className="flex flex-col gap-5">
                <div className="flex items-center gap-4 border-b pb-4">
                    <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center text-2xl font-bold">
                        {userData.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 className="text-2xl font-medium text-gray-800">{userData.name}</h2>
                        <p className="text-gray-500">Member since {new Date().getFullYear()}</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-50">
                        <p className="text-sm text-gray-400 mb-1">Email Address</p>
                        <p className="text-gray-800 font-medium">{userData.email}</p>
                    </div>
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-50">
                        <p className="text-sm text-gray-400 mb-1">Total Orders</p>
                        <p className="text-gray-800 font-medium">To be fetched</p>
                    </div>
                </div>

                <div className="flex justify-center mt-6">
                    <button onClick={() => navigate('/orders')} className="bg-emerald-600 text-white px-8 py-3 rounded-full hover:bg-emerald-700 transition shadow-md hover:shadow-lg font-medium">
                        View My Orders
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Profile;
