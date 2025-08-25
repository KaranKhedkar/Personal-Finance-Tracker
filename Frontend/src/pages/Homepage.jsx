// import React, { useState, useEffect } from "react";
// import { Link, useNavigate } from "react-router-dom";

// const Home = () => {
//   const navigate = useNavigate();

//   const token = localStorage.getItem('token');
//   const user = token ? JSON.parse(localStorage.getItem('user') || '{}') : null;

//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     navigate('/');
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 overflow-x-hidden">
//       <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-blue-900/90 backdrop-blur-md shadow-2xl">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-20">

//             <div className="flex-shrink-0 group">
//               <h1 className="text-3xl font-black text-white group-hover:text-cyan-300 transition-colors duration-300">
//                 Fin<span className="text-cyan-400">Track</span>
//               </h1>
//             </div>

//             <div className="hidden md:block">
//               <div className="ml-10 flex items-baseline space-x-8">
//                 {[
//                   { name: "Dashboard", path: "/dashboard" },
//                   { name: "Transactions", path: "/transactions" },
//                   { name: "Budgets", path: "/budgets" }
//                 ].map((item) => (
//                   <Link
//                     key={item.name}
//                     to={item.path}
//                     className="text-blue-100 hover:text-white px-4 py-2 text-sm font-semibold relative group transition-colors duration-300"
//                   >
//                     {item.name}
//                     <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-cyan-400 group-hover:w-full transition-all duration-300"></span>
//                   </Link>
//                 ))}
//               </div>
//             </div>

//             <div className="flex items-center space-x-4">
//               {token ? (

//                 <div className="flex items-center space-x-3 bg-blue-800/50 backdrop-blur-md rounded-full px-4 py-2 border border-cyan-400/30">
//                   <img
//                     src={`https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=06b6d4&color=ffffff&size=32`}
//                     alt="Profile"
//                     className="w-8 h-8 rounded-full border-2 border-cyan-400"
//                   />
//                   <span className="text-white font-medium text-sm">
//                     {user?.firstName} {user?.lastName}
//                   </span>
//                   <button
//                     onClick={handleLogout}
//                     className="text-red-400 hover:text-red-300 text-sm font-medium transition-colors duration-300 px-3 py-1 rounded-full hover:bg-red-500/20"
//                   >
//                     Logout
//                   </button>
//                 </div>
//               ) : (

//                 <Link
//                   to="/register"
//                   className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-full text-sm font-semibold hover:from-cyan-400 hover:to-blue-400 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-cyan-500/25"
//                 >
//                   Sign Up
//                 </Link>
//               )}
//             </div>
//           </div>
//         </div>
//       </nav>

//       <section className="relative pt-32 pb-20 min-h-screen flex items-center">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
//           <div className="text-center">
//             <div className="inline-block mb-6">
//               <span className="bg-gradient-to-r from-cyan-400 to-blue-400 text-transparent bg-clip-text text-sm font-bold tracking-wider uppercase">
//                 Personal Finance tracker
//               </span>
//             </div>
//             <h1 className="text-5xl md:text-7xl font-black text-white mb-8 leading-tight">
//               Manage Your Finances
//               <br />
//               <span className="bg-gradient-to-r from-cyan-400 via-blue-300 to-indigo-400 text-transparent bg-clip-text animate-pulse">
//                 Smartly
//               </span>
//             </h1>
//             <p className="text-xl md:text-2xl text-blue-100 mb-12 max-w-3xl mx-auto leading-relaxed">
//               Experience next-generation financial control with smart Dashboard, real-time analytics, and intuitive budget management.
//             </p>
//             <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
//               {token ? (
//                 <Link
//                   to="/dashboard"
//                   className="group relative bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 text-white px-10 py-5 rounded-2xl text-lg font-bold hover:from-cyan-400 hover:via-blue-400 hover:to-indigo-400 transition-all duration-500 hover:scale-110 shadow-2xl hover:shadow-cyan-500/50 transform hover:-translate-y-1"
//                 >
//                   <span className="relative z-10">Go to Dashboard</span>
//                   <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                 </Link>
//               ) : (
//                 <Link
//                   to="/register"
//                   className="group relative bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 text-white px-10 py-5 rounded-2xl text-lg font-bold hover:from-cyan-400 hover:via-blue-400 hover:to-indigo-400 transition-all duration-500 hover:scale-110 shadow-2xl hover:shadow-cyan-500/50 transform hover:-translate-y-1"
//                 >
//                   <span className="relative z-10">Get Started Free</span>
//                   <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                 </Link>
//               )}
//             </div>
//           </div>
//         </div>

//         <div className="absolute top-1/2 left-10 animate-bounce">
//           <div className="w-4 h-4 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50"></div>
//         </div>
//         <div className="absolute top-1/3 right-10 animate-bounce animation-delay-1000">
//           <div className="w-6 h-6 bg-blue-300 rounded-full shadow-lg shadow-blue-300/50"></div>
//         </div>
//       </section>

//       <section className="py-24 relative">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center mb-20">
//             <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
//               Powerful <span className="text-cyan-400">Features</span>
//             </h2>
//             <p className="text-xl text-blue-200 max-w-2xl mx-auto">
//               Experience financial management like never before with our
//               cutting-edge tools
//             </p>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//             <div className="group relative">
//               <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition-opacity duration-500"></div>
//               <div className="relative bg-blue-800/40 backdrop-blur-xl rounded-3xl p-8 border border-blue-400/20 hover:border-cyan-400/50 transition-all duration-500 hover:transform hover:scale-105 hover:-translate-y-2">
//                 <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mb-8 group-hover:rotate-12 transition-transform duration-500">
//                   <svg
//                     className="w-10 h-10 text-white"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
//                     ></path>
//                   </svg>
//                 </div>
//                 <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors duration-300">
//                   Smart Expense Tracking
//                 </h3>
//                 <p className="text-blue-200 leading-relaxed">
//                   AI-powered categorization automatically organizes your
//                   expenses with intelligent pattern recognition and predictive
//                   insights.
//                 </p>
//                 <div className="mt-6 inline-flex items-center text-cyan-400 font-semibold group-hover:text-cyan-300">
//                   Learn More
//                   <svg
//                     className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M9 5l7 7-7 7"
//                     ></path>
//                   </svg>
//                 </div>
//               </div>
//             </div>

//             <div className="group relative">
//               <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition-opacity duration-500"></div>
//               <div className="relative bg-blue-800/40 backdrop-blur-xl rounded-3xl p-8 border border-blue-400/20 hover:border-cyan-400/50 transition-all duration-500 hover:transform hover:scale-105 hover:-translate-y-2">
//                 <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center mb-8 group-hover:rotate-12 transition-transform duration-500">
//                   <svg
//                     className="w-10 h-10 text-white"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
//                     ></path>
//                   </svg>
//                 </div>
//                 <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors duration-300">
//                   Intelligent Budgets
//                 </h3>
//                 <p className="text-blue-200 leading-relaxed">
//                   Dynamic budget allocation with real-time alerts, spending
//                   predictions, and automated adjustments based on your financial
//                   goals.
//                 </p>
//                 <div className="mt-6 inline-flex items-center text-cyan-400 font-semibold group-hover:text-cyan-300">
//                   Learn More
//                   <svg
//                     className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M9 5l7 7-7 7"
//                     ></path>
//                   </svg>
//                 </div>
//               </div>
//             </div>

//             <div className="group relative">
//               <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition-opacity duration-500"></div>
//               <div className="relative bg-blue-800/40 backdrop-blur-xl rounded-3xl p-8 border border-blue-400/20 hover:border-cyan-400/50 transition-all duration-500 hover:transform hover:scale-105 hover:-translate-y-2">
//                 <div className="w-20 h-20 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-2xl flex items-center justify-center mb-8 group-hover:rotate-12 transition-transform duration-500">
//                   <svg
//                     className="w-10 h-10 text-white"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
//                     ></path>
//                   </svg>
//                 </div>
//                 <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors duration-300">
//                   3D Analytics
//                 </h3>
//                 <p className="text-blue-200 leading-relaxed">
//                   Immersive data visualization with interactive 3D charts, trend
//                   analysis, and personalized financial insights powered by
//                   machine learning.
//                 </p>
//                 <div className="mt-6 inline-flex items-center text-cyan-400 font-semibold group-hover:text-cyan-300">
//                   Learn More
//                   <svg
//                     className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M9 5l7 7-7 7"
//                     ></path>
//                   </svg>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       <section className="py-24 bg-white">
//         <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

//             <div>
//               <h2 className="text-4xl md:text-5xl font-black text-blue-800 mb-8">
//                 About <span className="text-blue-500">FinTrack</span>
//               </h2>
//               <p className="text-xl text-gray-700 leading-relaxed mb-8">
//                 Born from the vision of democratizing financial intelligence,
//                 FinTrack combines cutting-edge AI technology with intuitive
//                 design to create the most advanced personal finance platform
//                 ever built.
//               </p>
//               <p className="text-lg text-gray-600 leading-relaxed mb-8">
//                 Our revolutionary approach transforms complex financial data
//                 into actionable insights, empowering millions of users worldwide
//                 to achieve their financial dreams with confidence and clarity.
//               </p>
//               {/* Stats */}
//               <div className="flex items-center space-x-8">
//                 <div className="text-center">
//                   <div className="text-3xl font-black text-blue-600">500K+</div>
//                   <div className="text-gray-500 text-sm">Active Users</div>
//                 </div>
//                 <div className="text-center">
//                   <div className="text-3xl font-black text-blue-600">$2B+</div>
//                   <div className="text-gray-500 text-sm">Managed</div>
//                 </div>
//                 <div className="text-center">
//                   <div className="text-3xl font-black text-blue-600">99.9%</div>
//                   <div className="text-gray-500 text-sm">Uptime</div>
//                 </div>
//               </div>
//             </div>

//             <div className="relative">
//               <div className="w-full h-96 bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl border border-blue-300 flex items-center justify-center">
//                 <div className="text-center">
//                   <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center mb-6 mx-auto animate-pulse">
//                     <svg
//                       className="w-16 h-16 text-white"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth="2"
//                         d="M13 10V3L4 14h7v7l9-11h-7z"
//                       ></path>
//                     </svg>
//                   </div>
//                   <h3 className="text-2xl font-bold text-blue-800 mb-2">
//                     AI-Powered Intelligence
//                   </h3>
//                   <p className="text-gray-600">Next-gen financial insights</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       <section className="py-24 relative">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
//           <h2 className="text-4xl md:text-5xl font-black text-white mb-8">
//             Get In <span className="text-cyan-400">Touch</span>
//           </h2>
//           <p className="text-xl text-blue-200 mb-12 leading-relaxed">
//             Ready to transform your financial future? Our expert team is here to
//             guide you every step of the way.
//           </p>
//           <div className="bg-blue-800/40 backdrop-blur-xl rounded-3xl p-8 border border-blue-400/20 hover:border-cyan-400/50 transition-all duration-500">
//             <a
//               href="mailto:support@fintrack.com"
//               className="group inline-flex items-center text-2xl font-bold text-cyan-400 hover:text-cyan-300 transition-colors duration-300"
//             >
//               <svg
//                 className="w-8 h-8 mr-4 group-hover:scale-110 transition-transform duration-300"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth="2"
//                   d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
//                 ></path>
//               </svg>
//               support@fintrack.com
//             </a>
//             <p className="text-blue-300 mt-4">
//               Available 24/7 for premium support
//             </p>
//           </div>
//         </div>
//       </section>

//       <footer className="relative bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 border-t border-blue-400/20">
//         <div className="absolute inset-0 bg-black/20"></div>
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
//           <div className="text-center">
//             <div className="mb-8">
//               <h3 className="text-3xl font-black text-white mb-2">
//                 Fin<span className="text-cyan-400">Track</span>
//               </h3>
//               <p className="text-blue-300">The Future of Personal Finance</p>
//             </div>
//             <div className="border-t border-blue-400/20 pt-8">
//               <p className="text-blue-200">
//                 © 2025 FinTrack. All rights reserved. | Revolutionizing Finance
//                 Since 2024
//               </p>
//             </div>
//           </div>
//         </div>
//       </footer>

//       <style jsx>{`
//         .animation-delay-1000 {
//           animation-delay: 1s;
//         }
//         .animation-delay-2000 {
//           animation-delay: 2s;
//         }
//         .animation-delay-4000 {
//           animation-delay: 4s;
//         }
//         @keyframes float {
//           0%,
//           100% {
//             transform: translateY(0px);
//           }
//           50% {
//             transform: translateY(-20px);
//           }
//         }
//         .animate-float {
//           animation: float 6s ease-in-out infinite;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default Home;




















import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  FileText,
  Mail,
  Twitter,
  Linkedin,
  User,
  LogOut,
} from "lucide-react";

const Home = () => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);



    window.location.href = "/";
  };

  const navigateToPage = (path) => {
    window.location.href = path;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">

      <nav className="fixed top-0 w-full z-50 bg-black/90 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
  
            <div
              className="flex items-center group cursor-pointer"
              onClick={() => navigateToPage("/")}
            >
              <div className="relative">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 via-purple-500 to-blue-600 rounded-lg"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-blue-500 rounded-lg blur-sm opacity-50"></div>
              </div>
              <span className="ml-3 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                FinTrack
              </span>
            </div>

      
            <div className="hidden md:flex items-center space-x-8">
              {token && (
                <>
                  <button
                    onClick={() => navigateToPage("/dashboard")}
                    className="text-gray-300 hover:text-white transition-all duration-300 relative group"
                  >
                    Dashboard
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
                  </button>
                  <button
                    onClick={() => navigateToPage("/transactions")}
                    className="text-gray-300 hover:text-white transition-all duration-300 relative group"
                  >
                    Transactions
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all duration-300 group-hover:w-full"></span>
                  </button>
                  <button
                    onClick={() => navigateToPage("/budgets")}
                    className="text-gray-300 hover:text-white transition-all duration-300 relative group"
                  >
                    Budgets
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
                  </button>
                </>
              )}
              {!token && (
                <>
                  <a
                    href="#"
                    className="text-gray-300 hover:text-white transition-all duration-300 relative group"
                  >
                    Features
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
                  </a>
                  <a
                    href="#"
                    className="text-gray-300 hover:text-white transition-all duration-300 relative group"
                  >
                    About
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all duration-300 group-hover:w-full"></span>
                  </a>
                </>
              )}
            </div>


            <div className="flex items-center space-x-4">
              {token && user ? (
                <div className="flex items-center space-x-3 bg-gray-900/50 backdrop-blur-sm rounded-full px-4 py-2 border border-gray-700">
                  <div className="flex items-center space-x-2">
                    <img
                      src={`https://ui-avatars.com/api/?name=${
                        user.firstName || "User"
                      }+${
                        user.lastName || ""
                      }&background=06b6d4&color=ffffff&size=32`}
                      alt="Profile"
                      className="w-8 h-8 rounded-full border-2 border-blue-400"
                    />
                    <span className="text-sm font-medium">
                      {user.firstName} {user.lastName}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-red-400 hover:text-red-300 text-sm transition-colors px-3 py-1 rounded-full hover:bg-red-500/20"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => navigateToPage("/register")}
                    className="text-gray-300 hover:text-white transition-colors px-4 py-2"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => navigateToPage("/register")}
                    className="relative bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-blue-500/25"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Floating Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-4 h-4 bg-blue-500 rounded-full animate-pulse opacity-60"></div>
        <div
          className="absolute top-40 right-20 w-6 h-6 bg-purple-500 rounded-full animate-pulse opacity-40"
          style={{ animationDelay: "1s" }}
        ></div>
        <div
          className="absolute bottom-40 left-20 w-3 h-3 bg-blue-400 rounded-full animate-pulse opacity-50"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute bottom-20 right-10 w-5 h-5 bg-purple-400 rounded-full animate-pulse opacity-30"
          style={{ animationDelay: "0.5s" }}
        ></div>
      </div>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider border border-gray-800 rounded-full px-4 py-2">
                Personal Finance Platform
              </span>
            </div>

            <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight">
              Master Your
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-purple-500 to-blue-400 bg-clip-text text-transparent animate-pulse">
                Financial Life
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-4xl mx-auto leading-relaxed">
              Experience the future of personal finance with our comprehensive
              suite of tools. Track transactions, manage budgets, analyze data,
              and organize documents—all in one elegant platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-20">
              {token ? (
                <button
                  onClick={() => navigateToPage("/dashboard")}
                  className="group relative bg-gradient-to-r from-blue-600 to-purple-600 px-10 py-4 rounded-2xl font-semibold text-lg transition-all duration-500 hover:scale-110 hover:shadow-2xl hover:shadow-blue-500/25"
                >
                  <span className="relative z-10">Go to Dashboard</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              ) : (
                <>
                  <button
                    onClick={() => navigateToPage("/register")}
                    className="group relative bg-gradient-to-r from-blue-600 to-purple-600 px-10 py-4 rounded-2xl font-semibold text-lg transition-all duration-500 hover:scale-110 hover:shadow-2xl hover:shadow-blue-500/25"
                  >
                    <span className="relative z-10">Get started</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                  <a
                    href="#features"
                    className="group border border-gray-700 hover:border-gray-600 px-10 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 hover:bg-gray-900/50 hover:scale-105"
                  >
                    Explore Features
                  </a>
                </>
              )}
            </div>

            {/* Dashboard Mockup */}
            <div className="relative max-w-5xl mx-auto">
              <div className="absolute -inset-10 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-3xl blur-3xl"></div>
              <div className="relative bg-gray-900/80 backdrop-blur-xl rounded-3xl border border-gray-800 p-6 shadow-2xl">
                {/* Browser Header */}
                <div className="flex items-center space-x-2 mb-6 pb-4 border-b border-gray-800">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div className="flex-1 bg-black rounded-lg px-4 py-2 ml-4 text-center text-gray-500 text-sm">
                    app.fintrack.com/dashboard
                  </div>
                </div>

                {/* Dashboard Content */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-black rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-gray-400 text-sm">
                        Total Balance
                      </span>
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold">₹24,58,000.00</div>
                    <div className="text-sm text-green-400 mt-1">
                      +12.5% from last month
                    </div>
                  </div>

                  <div className="bg-black rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-gray-400 text-sm">This Month</span>
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold">₹3,42,000.00</div>
                    <div className="text-sm text-blue-400 mt-1">
                      185 transactions
                    </div>
                  </div>

                  <div className="bg-black rounded-xl p-6 border border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-gray-400 text-sm">Budget Left</span>
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-500 rounded-lg flex items-center justify-center">
                        <BarChart3 className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold">₹1,58,000.00</div>
                    <div className="text-sm text-purple-400 mt-1">
                      68% remaining
                    </div>
                  </div>
                </div>

                <div className="bg-black rounded-xl p-6 border border-gray-800">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-gray-400">Spending Analytics</span>
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                    </div>
                  </div>
                  <div className="h-32 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg flex items-end justify-center space-x-2 p-4">
                    <div className="w-8 h-16 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t"></div>
                    <div className="w-8 h-24 bg-gradient-to-t from-purple-600 to-purple-400 rounded-t"></div>
                    <div className="w-8 h-20 bg-gradient-to-t from-blue-500 to-blue-300 rounded-t"></div>
                    <div className="w-8 h-28 bg-gradient-to-t from-purple-500 to-purple-300 rounded-t"></div>
                    <div className="w-8 h-12 bg-gradient-to-t from-blue-400 to-blue-200 rounded-t"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-6">
              Four Powerful Tools,
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                One Complete Solution
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Everything you need to take complete control of your financial
              life
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Dashboard */}
            <div
              className="group relative cursor-pointer"
              onClick={() => token && navigateToPage("/dashboard")}
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
              <div className="relative bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-3xl p-10 hover:border-blue-500/50 transition-all duration-500">
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mr-6">
                    <BarChart3 className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold mb-2">Smart Dashboard</h3>
                    <p className="text-blue-400 font-medium">
                      Complete Financial Overview
                    </p>
                  </div>
                </div>
                <p className="text-gray-300 text-lg leading-relaxed">
                  Get a overall view of your financial activities with
                  whole insights, real-time email/personal transaction balance tracking, and
                  beautiful visualizations that make complex data simple to
                  understand.
                </p>
              </div>
            </div>

            {/* Transactions */}
            <div
              className="group relative cursor-pointer"
              onClick={() => token && navigateToPage("/transactions")}
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
              <div className="relative bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-3xl p-10 hover:border-purple-500/50 transition-all duration-500">
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mr-6">
                    <TrendingUp className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold mb-2">
                      Transaction Tracking
                    </h3>
                    <p className="text-purple-400 font-medium">
                      Every Transaction Accounted
                    </p>
                  </div>
                </div>
                <p className="text-gray-300 text-lg leading-relaxed">
                  Monitor every transaction with categorization,
                  automated expense tracking, and real-time email transaction
                  across all your accounts.
                </p>
              </div>
            </div>

            {/* Budgets */}
            <div
              className="group relative cursor-pointer"
              onClick={() => token && navigateToPage("/budgets")}
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
              <div className="relative bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-3xl p-10 hover:border-blue-500/50 transition-all duration-500">
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-500 rounded-2xl flex items-center justify-center mr-6">
                    <DollarSign className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold mb-2">
                      Budget Management
                    </h3>
                    <p className="text-blue-400 font-medium">
                      Smart Spending Control
                    </p>
                  </div>
                </div>
                <p className="text-gray-300 text-lg leading-relaxed">
                  Create budgets by category, set spending limits,
                  and receive alerts when approaching thresholds to
                  stay on track.
                </p>
              </div>
            </div>

            {/* Documents */}
            <div
              className="group relative cursor-pointer"
              onClick={() => token && navigateToPage("/documents")}
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
              <div className="relative bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-3xl p-10 hover:border-purple-500/50 transition-all duration-500">
                <div className="flex items-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-500 rounded-2xl flex items-center justify-center mr-6">
                    <FileText className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold mb-2">
                      Document Storage
                    </h3>
                    <p className="text-purple-400 font-medium">
                      Secure & Organized
                    </p>
                  </div>
                </div>
                <p className="text-gray-300 text-lg leading-relaxed">
                  Securely store and organize important financial documents,
                  receipts, and statements with categorization and
                  instant search capabilities.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

   
      {/* CTA Section */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold mb-8">
            Ready to Transform Your
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Financial Future?
            </span>
          </h2>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Join right now to take full control of your
            finances with FinTrack. Start your journey to financial freedom
            today.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            {!token ? (
              <>
                <button
                  onClick={() => navigateToPage("/register")}
                  className="group relative bg-gradient-to-r from-blue-600 to-purple-600 px-12 py-5 rounded-2xl font-semibold text-xl transition-all duration-500 hover:scale-110 hover:shadow-2xl hover:shadow-blue-500/25"
                >
                  <span className="relative z-10">Register Now!!</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
                <button
                  onClick={() => navigateToPage("/Register")}
                  className="border border-gray-700 hover:border-gray-600 px-12 py-5 rounded-2xl font-semibold text-xl transition-all duration-300 hover:bg-gray-900/50 hover:scale-105"
                >
                  Sign In
                </button>
              </>
            ) : (
              <button
                onClick={() => navigateToPage("/dashboard")}
                className="group relative bg-gradient-to-r from-blue-600 to-purple-600 px-12 py-5 rounded-2xl font-semibold text-xl transition-all duration-500 hover:scale-110 hover:shadow-2xl hover:shadow-blue-500/25"
              >
                <span className="relative z-10">Go to Dashboard</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-16 px-6 bg-gray-900/20">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start mb-12">
            {/* Logo and Description */}
            <div className="mb-8 md:mb-0 md:max-w-md">
              <div className="flex items-center mb-4">
                <div className="relative">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 via-purple-500 to-blue-600 rounded-lg"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-blue-500 rounded-lg blur-sm opacity-50"></div>
                </div>
                <span className="ml-3 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  FinTrack
                </span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                The modern way to manage your personal finances. Simple,
                powerful, and built for the future.
              </p>
            </div>

     
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-sm">
              <div>
                <h4 className="font-semibold mb-4 text-white">Product</h4>
                <ul className="space-y-2 text-gray-400">
                  <li>
                    <button
                      onClick={() => navigateToPage("/dashboard")}
                      className="hover:text-white transition-colors"
                    >
                      Dashboard
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => navigateToPage("/transactions")}
                      className="hover:text-white transition-colors"
                    >
                      Transactions
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => navigateToPage("/budget")}
                      className="hover:text-white transition-colors"
                    >
                      Budget
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => navigateToPage("/document")}
                      className="hover:text-white transition-colors"
                    >
                      Document
                    </button>
                  </li>
                </ul>
              </div>
            </div>


          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
