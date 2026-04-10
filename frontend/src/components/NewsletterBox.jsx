import React from 'react'

const NewsletterBox = () => {

    const onSumitHandler = (event) =>{
        event.preventDefault()
    }

  return (
    <div className="text-center py-12 px-4">
        <p className="text-2xl font-bold text-gray-800">Get 20% off your first order!</p>
        <p className="text-gray-500 mt-2 text-sm sm:text-base">
          Subscribe for exclusive deals, seasonal offers, and fresh product updates delivered to your inbox.
        </p>
        <form onSubmit={onSumitHandler} className='w-full sm:w-1/2 flex items-center mx-auto my-6 gap-3 border border-gray-200 pl-4 rounded-full overflow-hidden shadow-sm'>
            <input type="email" placeholder='Enter your email address' className="w-full sm:flex outline-none text-sm py-1" />
            <button type='submit' className='bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-8 py-4 rounded-full transition-colors font-semibold'>SUBSCRIBE</button>
        </form>
    </div>
  )
}

export default NewsletterBox