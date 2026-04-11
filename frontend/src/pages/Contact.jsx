import React from 'react';
import NewsletterBox from '../components/NewsletterBox';

const Contact = () => {
  return (
    <div className="pb-20">
      <div className="text-center pt-10 pb-6 border-t border-gray-100">
        <h1 className="text-3xl font-extrabold text-gray-800">Contact <span className="text-emerald-600">Us</span></h1>
        <p className="text-gray-500 mt-2 text-sm">We'd love to hear from you</p>
      </div>

      <div className="my-10 flex flex-col md:flex-row gap-12 items-start">
        <img
          src="https://images.unsplash.com/photo-1534536281715-e28d76689b4d?auto=format&fit=crop&q=80&w=800"
          className="w-full md:max-w-[420px] rounded-2xl shadow-md object-cover h-64 md:h-auto"
          alt="Customer support"
        />
        <div className="flex flex-col gap-6 md:w-1/2">
          <div>
            <p className="font-bold text-xl text-gray-800 mb-3">Get in Touch</p>
            <div className="flex flex-col gap-2 text-gray-600 text-sm">
              <p>📞 <span className="font-medium">+91-776-013-7012</span></p>
              <p>✉️ <span className="font-medium">support@freshcart.in</span></p>
              <p>📍 <span className="font-medium">Mumbai, Maharashtra, India</span></p>
              <p>🕐 <span className="font-medium">Mon–Sun, 6 AM – 11 PM</span></p>
            </div>
          </div>

          <div>
            <p className="font-bold text-xl text-gray-800 mb-3">Send a Message</p>
            <form className="flex flex-col gap-3" onSubmit={e => e.preventDefault()}>
              <input
                type="text"
                placeholder="Your name"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors"
              />
              <input
                type="email"
                placeholder="Your email"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors"
              />
              <textarea
                rows={4}
                placeholder="How can we help you?"
                className="border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors resize-none"
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>

      <NewsletterBox />
    </div>
  );
};

export default Contact;
