import React from 'react';
import NewsletterBox from '../components/NewsletterBox';

const About = () => {
  return (
    <div className="pb-20">
      <div className="text-center pt-10 pb-6 border-t border-gray-100">
        <h1 className="text-3xl font-extrabold text-gray-800">About <span className="text-emerald-600">FreshCart</span></h1>
        <p className="text-gray-500 mt-2 text-sm">Delivering freshness to your doorstep</p>
      </div>

      <div className="my-10 flex flex-col md:flex-row gap-12 items-center">
        <img
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800"
          className="w-full md:max-w-[480px] rounded-2xl shadow-md object-cover h-72 md:h-auto"
          alt="Fresh groceries"
        />
        <div className="flex flex-col gap-5 text-gray-600 md:w-1/2">
          <p>
            FreshCart was founded with a simple mission — make fresh, healthy groceries accessible to everyone, delivered in under 10 minutes. We partner directly with local farmers and trusted suppliers to bring you the best produce every single day.
          </p>
          <p>
            From crisp vegetables and seasonal fruits to dairy, bakery, and everyday staples — everything on FreshCart is quality-checked before it reaches your door. No middlemen, no compromises.
          </p>
          <p className="font-bold text-gray-800">Our Mission</p>
          <p>
            To make healthy eating effortless by delivering farm-fresh groceries faster than you can drive to the store — with zero compromise on quality or freshness.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 my-12">
        {[
          { icon: '🌱', title: 'Farm Fresh', desc: 'Direct partnerships with 200+ local farms across India ensure maximum freshness and nutritional value.' },
          { icon: '⚡', title: '10-Min Delivery', desc: 'Our dark store network means your groceries are packed and dispatched in minutes, not hours.' },
          { icon: '✅', title: 'Quality Guaranteed', desc: 'Every product is inspected before dispatch. Not happy? We offer a full refund, no questions asked.' },
        ].map(card => (
          <div key={card.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
            <div className="text-4xl mb-3">{card.icon}</div>
            <p className="font-bold text-gray-800 mb-2">{card.title}</p>
            <p className="text-gray-500 text-sm">{card.desc}</p>
          </div>
        ))}
      </div>

      <NewsletterBox />
    </div>
  );
};

export default About;
