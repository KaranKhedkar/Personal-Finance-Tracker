

// import React, { useState, useEffect, useMemo } from "react";
// import Layout from "../components/layout";
// import {
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   Legend,
// } from "recharts";

// const Dashboard = () => {
//   const [selectedPeriod, setSelectedPeriod] = useState("Last 30 days");
//   const [transactions, setTransactions] = useState([]);
//   const [budgets, setBudgets] = useState([]);
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [apiError, setApiError] = useState(null);

//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       setLoading(true);
//       setApiError(null);
//       try {
//         const token = localStorage.getItem("token");
//         if (!token) {
//           setApiError("You are not logged in.");
//           setTransactions([]);
//           setBudgets([]);
//           setUser(null);
//           setLoading(false);
//           return;
//         }
      
//         const [txRes, bdgRes, userRes] = await Promise.all([
//           fetch("http://localhost:5000/api/transactions", {
//             headers: { Authorization: `Bearer ${token}` },
//           }).then((r) => r.json()),
//           fetch("http://localhost:5000/api/budgets", {
//             headers: { Authorization: `Bearer ${token}` },
//           }).then((r) => r.json()),
//           fetch("http://localhost:5000/api/auth/profile", { 
//             headers: { Authorization: `Bearer ${token}` },
//           }).then((r) => r.json()),
//         ]);
        
//         setTransactions(Array.isArray(txRes) ? txRes : []);
//         setBudgets(Array.isArray(bdgRes) ? bdgRes : []);
//         setUser(userRes || null); 
//       } catch (error) {
//         setApiError("Error fetching dashboard data.");
//         setTransactions([]);
//         setBudgets([]);
//         setUser(null);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchDashboardData();
//   }, []);

//   const aggregatedData = useMemo(() => {
//     if (!Array.isArray(transactions) || !transactions.length) return [];

//     const today = new Date();
//     let daysToShow = 30;
//     if (selectedPeriod === "Last 7 days") daysToShow = 7;
//     else if (selectedPeriod === "Last 90 days") daysToShow = 90;
//     else if (selectedPeriod === "Last year") daysToShow = 365;

//     const dates = [];
//     for (let i = daysToShow - 1; i >= 0; i--) {
//       const d = new Date(today);
//       d.setDate(d.getDate() - i);
//       dates.push(d.toISOString().slice(0, 10));
//     }

//     const map = {};
//     dates.forEach((date) => {
//       map[date] = { income: 0, expenses: 0, date };
//     });

//     transactions.forEach((tx) => {
//       if (!tx.date) return;
//       const txDate = tx.date.slice(0, 10);
//       if (map[txDate]) {
//         if ((tx.type || "expense") === "income") map[txDate].income += Number(tx.amount);
//         else map[txDate].expenses += Number(tx.amount);
//       }
//     });

//     return Object.values(map);
//   }, [transactions, selectedPeriod]);

//   const totalIncome = Array.isArray(transactions)
//     ? transactions.filter((tx) => (tx.type || "expense") === "income")
//         .reduce((sum, tx) => sum + Number(tx.amount), 0)
//     : 0;
//   const totalExpenses = Array.isArray(transactions)
//     ? transactions.filter((tx) => (tx.type || "expense") === "expense")
//         .reduce((sum, tx) => sum + Number(tx.amount), 0)
//     : 0;
//   const netWorth = totalIncome - totalExpenses;

//   const budgetsWithSpending = Array.isArray(budgets)
//     ? budgets
//         .filter((b) => b.allocated > 0)
//         .sort((a, b) => (b.spent || 0) - (a.spent || 0))
//         .slice(0, 3)
//     : [];

//   const recentTransactions = Array.isArray(transactions)
//     ? [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4)
//     : [];

//   const TrendingUpIcon = ({ size = 16, className = "" }) => (
//     <svg
//       className={className}
//       width={size}
//       height={size}
//       fill="none"
//       stroke="currentColor"
//       viewBox="0 0 24 24"
//     >
//       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
//     </svg>
//   );

//   const TrendingDownIcon = ({ size = 16, className = "" }) => (
//     <svg
//       className={className}
//       width={size}
//       height={size}
//       fill="none"
//       stroke="currentColor"
//       viewBox="0 0 24 24"
//     >
//       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
//     </svg>
//   );

//   const getProgressColor = (spent, allocated) => {
//     const percentage = (spent / allocated) * 100;
//     if (percentage > 100) return "bg-red-500";
//     if (percentage > 80) return "bg-yellow-500";
//     return "bg-blue-500";
//   };


//   const userName = user?.firstName || "User";
//   const userInitial = userName.charAt(0).toUpperCase();

//   const headerContent = (
//     <div className="flex items-center space-x-4">
//       <div className="text-right">
//         <p className="text-sm text-gray-600">
//           {new Date().toLocaleDateString("en-GB", {
//             weekday: "long",
//             year: "numeric",
//             month: "long",
//             day: "numeric",
//           })}
//         </p>
//       </div>
//       <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
//         {userInitial}
//       </div>
//     </div>
//   );

//   if (apiError) {
//     return (
//       <Layout pageTitle="Dashboard Overview" headerContent={headerContent}>
//         <div className="px-6 py-6 flex justify-center items-center min-h-[300px]">
//           <p className="text-red-600 text-lg">{apiError}</p>
//         </div>
//       </Layout>
//     );
//   }
//   if (loading) {
//     return (
//       <Layout pageTitle="Dashboard Overview" headerContent={headerContent}>
//         <div className="px-6 py-6 flex justify-center items-center min-h-[300px]">
//           <p className="text-gray-600 text-lg">Loading dashboard data...</p>
//         </div>
//       </Layout>
//     );
//   }

//   return (
//     <Layout pageTitle="Dashboard Overview" headerContent={headerContent}>
//       <div className="px-6 py-6">
 
//         <div className="bg-blue-600 rounded-2xl p-8 shadow-sm mb-8">
//           <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between">
//             <div className="text-white mb-6 lg:mb-0">
//               <h1 className="text-3xl lg:text-4xl font-bold mb-2">
//                 Good Morning, {userName}!
//               </h1>
//               <p className="text-blue-100 text-lg">Here's your financial overview for today</p>
//             </div>
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 min-w-[250px]">
//               <div className="text-center">
//                 <p className="text-blue-100 text-sm font-medium mb-2">Total Net Worth</p>
//                 <p className="text-white text-3xl font-bold mb-1">
//                   ₹{netWorth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
//                 </p>
//                 <div className="flex items-center justify-center space-x-1">
//                   {netWorth >= 0 ? (
//                     <TrendingUpIcon size={14} className="text-green-300" />
//                   ) : (
//                     <TrendingDownIcon size={14} className="text-red-300" />
//                   )}
//                   <p className={`text-sm font-medium ${netWorth >= 0 ? "text-green-300" : "text-red-300"}`}>
//                     {netWorth >= 0 ? `+${((netWorth / (totalIncome || 1)) * 100).toFixed(1)}%` : ""} this month
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Quick Actions */}
//         <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
//           <button className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md border border-gray-100 text-left">
//             <h3 className="font-semibold text-gray-800 mb-1">Add Income</h3>
//             <p className="text-gray-500 text-sm">Record earnings</p>
//           </button>
//           <button className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md border border-gray-100 text-left">
//             <h3 className="font-semibold text-gray-800 mb-1">Add Expense</h3>
//             <p className="text-gray-500 text-sm">Track spending</p>
//           </button>
//           <button className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md border border-gray-100 text-left">
//             <h3 className="font-semibold text-gray-800 mb-1">View Reports</h3>
//             <p className="text-gray-500 text-sm">Analytics & insights</p>
//           </button>
//           <button className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md border border-gray-100 text-left">
//             <h3 className="font-semibold text-gray-800 mb-1">Set Budget</h3>
//             <p className="text-gray-500 text-sm">Plan expenses</p>
//           </button>
//         </div>

 
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

//           <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
//             <div className="flex items-center justify-between mb-6">
//               <div>
//                 <h3 className="text-xl font-bold text-gray-800">Cash Flow Overview</h3>
//                 <p className="text-gray-500 text-sm">Track your money movement</p>
//               </div>
//               <select
//                 value={selectedPeriod}
//                 onChange={(e) => setSelectedPeriod(e.target.value)}
//                 className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
//               >
//                 <option>Last 7 days</option>
//                 <option>Last 30 days</option>
//                 <option>Last 90 days</option>
//                 <option>Last year</option>
//               </select>
//             </div>

//             <ResponsiveContainer width="100%" height={200}>
//               <AreaChart data={aggregatedData} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
//                 <defs>
//                   <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
//                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
//                   </linearGradient>
//                   <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
//                     <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
//                   </linearGradient>
//                 </defs>

//                 <XAxis dataKey="date" tick={{ fontSize: 12 }} />
//                 <YAxis tick={{ fontSize: 12 }} />
//                 <CartesianGrid strokeDasharray="3 3" />
//                 <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
//                 <Legend />
//                 <Area type="monotone" dataKey="income" stroke="#3b82f6" fill="url(#colorIncome)" />
//                 <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="url(#colorExpenses)" />
//               </AreaChart>
//             </ResponsiveContainer>
//           </div>

//           <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
//             <div className="mb-6">
//               <h3 className="text-xl font-bold text-gray-800">Top Categories</h3>
//               <p className="text-gray-500 text-sm">This month's spending</p>
//             </div>
//             <div className="space-y-4">
//               {budgetsWithSpending.length > 0 ? (
//                 budgetsWithSpending.map((b) => {
//                   const percentUsed = b.allocated ? ((b.spent / b.allocated) * 100).toFixed(1) : 0;
//                   const barWidth = Math.min(percentUsed * 0.8, 100);
//                   return (
//                     <div key={b.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//                       <div>
//                         <p className="font-semibold text-gray-800">{b.category}</p>
//                         <div
//                           className={`w-20 h-2 rounded-full transition-all duration-300 ${getProgressColor(
//                             b.spent,
//                             b.allocated
//                           )} bg-gray-200 mt-1`}
//                           style={{ width: `${barWidth}%` }}
//                         />
//                       </div>
//                       <div className="text-right">
//                         <p className="font-bold text-gray-800">
//                           ₹{b.spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
//                         </p>
//                         <p className="text-xs text-gray-500">{percentUsed}% used</p>
//                       </div>
//                     </div>
//                   );
//                 })
//               ) : (
//                 <p className="text-gray-500 text-center">No spending data</p>
//               )}
//             </div>
//             <button className="w-full mt-6 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium rounded-lg transition-colors">
//               View All Categories
//             </button>
//           </div>
//         </div>

     
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    
//           <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
//             <div className="flex items-center justify-between mb-6">
//               <div>
//                 <h3 className="text-xl font-bold text-gray-800">
//                   Financial Goals
//                 </h3>
//                 <p className="text-gray-500 text-sm">Track your progress</p>
//               </div>
//               <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
//                 Add Goal
//               </button>
//             </div>

//             <div className="space-y-4">
//               <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
//                 <div className="flex items-center justify-between mb-3">
//                   <div>
//                     <p className="font-semibold text-gray-800">
//                       Emergency Fund
//                     </p>
//                     <p className="text-sm text-gray-600">₹3,200 of ₹10,000</p>
//                   </div>
//                   <span className="text-blue-600 font-semibold text-sm bg-blue-100 px-2 py-1 rounded">
//                     32%
//                   </span>
//                 </div>
//                 <div className="w-full h-2 bg-white rounded-full">
//                   <div className="w-8 h-2 bg-blue-600 rounded-full"></div>
//                 </div>
//               </div>
//               <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
//                 <div className="flex items-center justify-between mb-3">
//                   <div>
//                     <p className="font-semibold text-gray-800">Vacation Fund</p>
//                     <p className="text-sm text-gray-600">₹12,500 of ₹25,000</p>
//                   </div>
//                   <span className="text-gray-600 font-semibold text-sm bg-gray-100 px-2 py-1 rounded">
//                     50%
//                   </span>
//                 </div>
//                 <div className="w-full h-2 bg-white rounded-full">
//                   <div className="w-1/2 h-2 bg-gray-600 rounded-full"></div>
//                 </div>
//               </div>
//             </div>
//           </div>

   
//           <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
//             <div className="flex items-center justify-between mb-6">
//               <div>
//                 <h3 className="text-xl font-bold text-gray-800">Recent Activity</h3>
//                 <p className="text-gray-500 text-sm">Latest transactions</p>
//               </div>
//               <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
//                 View All →
//               </button>
//             </div>
//             <div className="space-y-4">
//               {recentTransactions.length > 0 ? (
//                 recentTransactions.map((tx) => {
//                   const safeType = tx.type || "expense";
//                   const safeAmount = Number(tx.amount);
//                   return (
//                     <div key={tx._id || Math.random()} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//                       <div>
//                         <p className="font-semibold text-gray-800">{tx.category || "Misc"}</p>
//                         <p className="text-gray-500 text-sm">
//                           {tx.note || ""}
//                           {" • "}
//                           {tx.date
//                             ? new Date(tx.date).toLocaleString([], { dateStyle: "short", timeStyle: "short" })
//                             : "No date"}
//                         </p>
//                       </div>
//                       <p className={`font-semibold ${safeType === "income" ? "text-green-600" : "text-red-600"}`}>
//                         {safeType === "income" ? "+" : "-"}₹{Math.abs(safeAmount).toLocaleString()}
//                       </p>
//                     </div>
//                   );
//                 })
//               ) : (
//                 <p className="text-center text-gray-500">No recent transactions</p>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// };

// export default Dashboard;









// import React, { useState, useEffect, useMemo } from "react";
// import {
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   Legend,
// } from "recharts";
// import {
//   BarChart3,
//   TrendingUp,
//   TrendingDown,
//   DollarSign,
//   Target,
//   Plus,
//   ArrowRight,
//   User,
//   LogOut,
// } from "lucide-react";

// const Dashboard = () => {
//   const [selectedPeriod, setSelectedPeriod] = useState("Last 30 days");
//   const [transactions, setTransactions] = useState([]);
//   const [budgets, setBudgets] = useState([]);
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [apiError, setApiError] = useState(null);

//   const navigateToPage = (path) => {
//     window.location.href = path;
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("user");
//     window.location.href = "/";
//   };

//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       setLoading(true);
//       setApiError(null);
//       try {
//         const token = localStorage.getItem("token");
//         if (!token) {
//           setApiError("You are not logged in.");
//           setTransactions([]);
//           setBudgets([]);
//           setUser(null);
//           setLoading(false);
//           return;
//         }
      
//         const [txRes, bdgRes, userRes] = await Promise.all([
//           fetch("http://localhost:5000/api/transactions", {
//             headers: { Authorization: `Bearer ${token}` },
//           }).then((r) => r.json()),
//           fetch("http://localhost:5000/api/budgets", {
//             headers: { Authorization: `Bearer ${token}` },
//           }).then((r) => r.json()),
//           fetch("http://localhost:5000/api/auth/profile", { 
//             headers: { Authorization: `Bearer ${token}` },
//           }).then((r) => r.json()),
//         ]);
        
//         setTransactions(Array.isArray(txRes) ? txRes : []);
//         setBudgets(Array.isArray(bdgRes) ? bdgRes : []);
//         setUser(userRes || null); 
//       } catch (error) {
//         setApiError("Error fetching dashboard data.");
//         setTransactions([]);
//         setBudgets([]);
//         setUser(null);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchDashboardData();
//   }, []);

//   const aggregatedData = useMemo(() => {
//     if (!Array.isArray(transactions) || !transactions.length) return [];

//     const today = new Date();
//     let daysToShow = 30;
//     if (selectedPeriod === "Last 7 days") daysToShow = 7;
//     else if (selectedPeriod === "Last 90 days") daysToShow = 90;
//     else if (selectedPeriod === "Last year") daysToShow = 365;

//     const dates = [];
//     for (let i = daysToShow - 1; i >= 0; i--) {
//       const d = new Date(today);
//       d.setDate(d.getDate() - i);
//       dates.push(d.toISOString().slice(0, 10));
//     }

//     const map = {};
//     dates.forEach((date) => {
//       map[date] = { income: 0, expenses: 0, date };
//     });

//     transactions.forEach((tx) => {
//       if (!tx.date) return;
//       const txDate = tx.date.slice(0, 10);
//       if (map[txDate]) {
//         if ((tx.type || "expense") === "income") map[txDate].income += Number(tx.amount);
//         else map[txDate].expenses += Number(tx.amount);
//       }
//     });

//     return Object.values(map);
//   }, [transactions, selectedPeriod]);

//   const totalIncome = Array.isArray(transactions)
//     ? transactions.filter((tx) => (tx.type || "expense") === "income")
//         .reduce((sum, tx) => sum + Number(tx.amount), 0)
//     : 0;
//   const totalExpenses = Array.isArray(transactions)
//     ? transactions.filter((tx) => (tx.type || "expense") === "expense")
//         .reduce((sum, tx) => sum + Number(tx.amount), 0)
//     : 0;
//   const netWorth = totalIncome - totalExpenses;

//   const budgetsWithSpending = Array.isArray(budgets)
//     ? budgets
//         .filter((b) => b.allocated > 0)
//         .sort((a, b) => (b.spent || 0) - (a.spent || 0))
//         .slice(0, 3)
//     : [];

//   const recentTransactions = Array.isArray(transactions)
//     ? [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4)
//     : [];

//   const getProgressColor = (spent, allocated) => {
//     const percentage = (spent / allocated) * 100;
//     if (percentage > 100) return "from-red-500 to-red-600";
//     if (percentage > 80) return "from-yellow-500 to-yellow-600";
//     return "from-blue-500 to-purple-500";
//   };

//   const userName = user?.firstName || "User";

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-black text-white flex items-center justify-center">
//         <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   if (apiError) {
//     return (
//       <div className="min-h-screen bg-black text-white">
//         {/* Navigation */}
//         <nav className="fixed top-0 w-full z-50 bg-black/90 backdrop-blur-xl border-b border-gray-800/50">
//           <div className="max-w-7xl mx-auto px-6 lg:px-8">
//             <div className="flex justify-between items-center h-16">
//               <div
//                 className="flex items-center group cursor-pointer"
//                 onClick={() => navigateToPage("/")}
//               >
//                 <div className="relative">
//                   <div className="w-8 h-8 bg-gradient-to-br from-blue-500 via-purple-500 to-blue-600 rounded-lg"></div>
//                   <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-blue-500 rounded-lg blur-sm opacity-50"></div>
//                 </div>
//                 <span className="ml-3 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
//                   FinTrack
//                 </span>
//               </div>
              
//               <div className="flex items-center space-x-4">
//                 {user && (
//                   <div className="flex items-center space-x-3 bg-gray-900/50 backdrop-blur-sm rounded-full px-4 py-2 border border-gray-700">
//                     <div className="flex items-center space-x-2">
//                       <img
//                         src={`https://ui-avatars.com/api/?name=${user.firstName || "User"}+${user.lastName || ""}&background=06b6d4&color=ffffff&size=32`}
//                         alt="Profile"
//                         className="w-8 h-8 rounded-full border-2 border-blue-400"
//                       />
//                       <span className="text-sm font-medium">
//                         {user.firstName} {user.lastName}
//                       </span>
//                     </div>
//                     <button
//                       onClick={handleLogout}
//                       className="flex items-center space-x-1 text-red-400 hover:text-red-300 text-sm transition-colors px-3 py-1 rounded-full hover:bg-red-500/20"
//                     >
//                       <LogOut className="w-4 h-4" />
//                       <span>Logout</span>
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </nav>

//         <div className="pt-24 px-6 flex items-center justify-center min-h-[50vh]">
//           <div className="text-center">
//             <p className="text-red-400 text-xl mb-4">{apiError}</p>
//             <button
//               onClick={() => window.location.reload()}
//               className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300"
//             >
//               Retry
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-black text-white overflow-x-hidden">
//       {/* Navigation */}
//       <nav className="fixed top-0 w-full z-50 bg-black/90 backdrop-blur-xl border-b border-gray-800/50">
//         <div className="max-w-7xl mx-auto px-6 lg:px-8">
//           <div className="flex justify-between items-center h-16">
//             <div
//               className="flex items-center group cursor-pointer"
//               onClick={() => navigateToPage("/")}
//             >
//               <div className="relative">
//                 <div className="w-8 h-8 bg-gradient-to-br from-blue-500 via-purple-500 to-blue-600 rounded-lg"></div>
//                 <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-blue-500 rounded-lg blur-sm opacity-50"></div>
//               </div>
//               <span className="ml-3 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
//                 FinTrack
//               </span>
//             </div>

//             <div className="hidden md:flex items-center space-x-8">
//               <button
//                 onClick={() => navigateToPage("/dashboard")}
//                 className="text-white transition-all duration-300 relative group"
//               >
//                 Dashboard
//                 <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-blue-500"></span>
//               </button>
//               <button
//                 onClick={() => navigateToPage("/transactions")}
//                 className="text-gray-300 hover:text-white transition-all duration-300 relative group"
//               >
//                 Transactions
//                 <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all duration-300 group-hover:w-full"></span>
//               </button>
//               <button
//                 onClick={() => navigateToPage("/budgets")}
//                 className="text-gray-300 hover:text-white transition-all duration-300 relative group"
//               >
//                 Budgets
//                 <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
//               </button>
//             </div>

//             <div className="flex items-center space-x-4">
//               {user && (
//                 <div className="flex items-center space-x-3 bg-gray-900/50 backdrop-blur-sm rounded-full px-4 py-2 border border-gray-700">
//                   <div className="flex items-center space-x-2">
//                     <img
//                       src={`https://ui-avatars.com/api/?name=${user.firstName || "User"}+${user.lastName || ""}&background=06b6d4&color=ffffff&size=32`}
//                       alt="Profile"
//                       className="w-8 h-8 rounded-full border-2 border-blue-400"
//                     />
//                     <span className="text-sm font-medium">
//                       {user.firstName} {user.lastName}
//                     </span>
//                   </div>
//                   <button
//                     onClick={handleLogout}
//                     className="flex items-center space-x-1 text-red-400 hover:text-red-300 text-sm transition-colors px-3 py-1 rounded-full hover:bg-red-500/20"
//                   >
//                     <LogOut className="w-4 h-4" />
//                     <span>Logout</span>
//                   </button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </nav>

//       {/* Floating Background Elements */}
//       <div className="fixed inset-0 pointer-events-none overflow-hidden">
//         <div className="absolute top-20 left-10 w-4 h-4 bg-blue-500 rounded-full animate-pulse opacity-60"></div>
//         <div
//           className="absolute top-40 right-20 w-6 h-6 bg-purple-500 rounded-full animate-pulse opacity-40"
//           style={{ animationDelay: "1s" }}
//         ></div>
//         <div
//           className="absolute bottom-40 left-20 w-3 h-3 bg-blue-400 rounded-full animate-pulse opacity-50"
//           style={{ animationDelay: "2s" }}
//         ></div>
//       </div>

//       {/* Main Content */}
//       <main className="pt-24 pb-16">
//         {/* Welcome Header */}
//         <section className="px-6 mb-12">
//           <div className="max-w-7xl mx-auto">
//             <div className="relative">
//               <div className="absolute -inset-10 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-3xl blur-3xl"></div>
//               <div className="relative bg-gray-900/50 backdrop-blur-xl rounded-3xl border border-gray-800 p-8">
//                 <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between">
//                   <div className="mb-6 lg:mb-0">
//                     <h1 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight">
//                       Welcome back,
//                       <br />
//                       <span className="bg-gradient-to-r from-blue-400 via-purple-500 to-blue-400 bg-clip-text text-transparent">
//                         {userName}
//                       </span>
//                     </h1>
//                     <p className="text-xl text-gray-400 leading-relaxed">
//                       {new Date().toLocaleDateString("en-GB", {
//                         weekday: "long",
//                         year: "numeric",
//                         month: "long",
//                         day: "numeric",
//                       })}
//                     </p>
//                   </div>
                  
//                   <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 min-w-[280px]">
//                     <div className="flex items-center justify-between mb-4">
//                       <span className="text-gray-400 text-sm">Net Worth</span>
//                       <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
//                         <DollarSign className="w-4 h-4 text-white" />
//                       </div>
//                     </div>
//                     <div className="text-3xl font-bold mb-2">
//                       ₹{netWorth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
//                     </div>
//                     <div className="flex items-center space-x-2">
//                       {netWorth >= 0 ? (
//                       ""
//                       ) : (
//                        ""
//                       )}
//                       <span className={`text-sm ${netWorth >= 0 ? "text-purple-400" : "text-red-400"}`}>
//                         {netWorth >= 0 ? "Positive" : "Negative"} balance
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Key Metrics */}
//         <section className="px-6 mb-12">
//           <div className="max-w-7xl mx-auto">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//               <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
//                 <div className="flex items-center justify-between mb-4">
//                   <span className="text-gray-400 text-sm">Total Income</span>
//                   <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
//                     <TrendingUp className="w-4 h-4 text-white" />
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold">₹{totalIncome.toLocaleString()}</div>
//                 <div className="text-sm text-purple-400 mt-1">
//                   {transactions.filter(tx => (tx.type || "expense") === "income").length} transactions
//                 </div>
//               </div>

//               <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
//                 <div className="flex items-center justify-between mb-4">
//                   <span className="text-gray-400 text-sm">Total Expenses</span>
//                   <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
//                     <TrendingDown className="w-4 h-4 text-white" />
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold">₹{totalExpenses.toLocaleString()}</div>
//                 <div className="text-sm text-purple-400 mt-1">
//                   {transactions.filter(tx => (tx.type || "expense") === "expense").length} transactions
//                 </div>
//               </div>

//               <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
//                 <div className="flex items-center justify-between mb-4">
//                   <span className="text-gray-400 text-sm">Active Budgets</span>
//                   <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
//                     <Target className="w-4 h-4 text-white" />
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold">{budgets.length}</div>
//                 <div className="text-sm text-purple-400 mt-1">
//                   {budgets.filter(b => (b.spent / b.allocated) < 1).length} on track
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Charts and Analytics */}
//         <section className="px-6 mb-12">
//           <div className="max-w-7xl mx-auto">
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//               {/* Cash Flow Chart */}
//               <div className="lg:col-span-2 bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
//                 <div className="flex items-center justify-between mb-6">
//                   <div>
//                     <h3 className="text-2xl font-bold mb-2">Cash Flow Overview</h3>
//                     <p className="text-gray-400">Track your money movement</p>
//                   </div>
//                   <select
//                     value={selectedPeriod}
//                     onChange={(e) => setSelectedPeriod(e.target.value)}
//                     className="bg-black border border-gray-700 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   >
//                     <option>Last 7 days</option>
//                     <option>Last 30 days</option>
//                     <option>Last 90 days</option>
//                     <option>Last year</option>
//                   </select>
//                 </div>

//                 <ResponsiveContainer width="100%" height={280}>
//                   <AreaChart data={aggregatedData} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
//                     <defs>
//                       <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
//                         <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
//                         <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
//                       </linearGradient>
//                       <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
//                         <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
//                         <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
//                       </linearGradient>
//                     </defs>
//                     <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9CA3AF' }} />
//                     <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} />
//                     <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
//                     <Tooltip 
//                       formatter={(value) => `₹${value.toLocaleString()}`}
//                       contentStyle={{ 
//                         backgroundColor: '#111827', 
//                         border: '1px solid #374151',
//                         borderRadius: '8px'
//                       }}
//                     />
//                     <Legend />
//                     <Area type="monotone" dataKey="income" stroke="#22c55e" fill="url(#colorIncome)" />
//                     <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="url(#colorExpenses)" />
//                   </AreaChart>
//                 </ResponsiveContainer>
//               </div>

//               {/* Top Categories */}
//               <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
//                 <div className="mb-6">
//                   <h3 className="text-2xl font-bold mb-2">Top Categories</h3>
//                   <p className="text-gray-400">This month's spending</p>
//                 </div>
//                 <div className="space-y-4">
//                   {budgetsWithSpending.length > 0 ? (
//                     budgetsWithSpending.map((b, index) => {
//                       const percentUsed = b.allocated ? ((b.spent / b.allocated) * 100).toFixed(1) : 0;
//                       return (
//                         <div key={b.category || index} className="p-4 bg-black/50 rounded-xl border border-gray-700">
//                           <div className="flex items-center justify-between mb-3">
//                             <div>
//                               <p className="font-semibold text-white">{b.category}</p>
//                               <p className="text-sm text-gray-400">
//                                 ₹{b.spent.toLocaleString()} of ₹{b.allocated.toLocaleString()}
//                               </p>
//                             </div>
//                             <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-700 text-gray-300">
//                               {percentUsed}%
//                             </span>
//                           </div>
//                           <div className="w-full h-2 bg-gray-700 rounded-full">
//                             <div
//                               className={`h-2 rounded-full bg-gradient-to-r ${getProgressColor(b.spent, b.allocated)}`}
//                               style={{ width: `${Math.min(percentUsed, 100)}%` }}
//                             />
//                           </div>
//                         </div>
//                       );
//                     })
//                   ) : (
//                     <div className="text-center py-8">
//                       <BarChart3 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//                       <p className="text-gray-400">No spending data yet</p>
//                     </div>
//                   )}
//                 </div>
//                 <button
//                   onClick={() => navigateToPage("/budgets")}
//                   className="w-full mt-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-xl transition-all duration-300 hover:scale-105"
//                 >
//                   View All Categories
//                 </button>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Bottom Section */}
//         <section className="px-6">
//           <div className="max-w-7xl mx-auto">
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
//               {/* Financial Goals */}
//               <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
//                 <div className="flex items-center justify-between mb-6">
//                   <div>
//                     <h3 className="text-2xl font-bold mb-2">Financial Goals</h3>
//                     <p className="text-gray-400">Track your progress</p>
//                   </div>
//                   <button className="group relative bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:scale-105">
//                     <Plus className="w-4 h-4 mr-2 inline" />
//                     Add Goal
//                   </button>
//                 </div>

//                 <div className="space-y-4">
//                   <div className="p-4 rounded-xl border border-blue-500/20">
//                     <div className="flex items-center justify-between mb-3">
//                       <div>
//                         <p className="font-semibold text-white">Emergency Fund</p>
//                         <p className="text-sm text-gray-400">₹3,200 of ₹10,000</p>
//                       </div>
//                       <span className="text-blue-400 font-semibold text-sm bg-blue-500/20 px-3 py-1 rounded-full">
//                         32%
//                       </span>
//                     </div>
//                     <div className="w-full h-2 bg-gray-700 rounded-full">
//                       <div className="w-8 h-2 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"></div>
//                     </div>
//                   </div>

//                   <div className="p-4  rounded-xl border border-purple-500/20">
//                     <div className="flex items-center justify-between mb-3">
//                       <div>
//                         <p className="font-semibold text-white">Vacation Fund</p>
//                         <p className="text-sm text-gray-400">₹12,500 of ₹25,000</p>
//                       </div>
//                       <span className="text-purple-400 font-semibold text-sm bg-purple-500/20 px-3 py-1 rounded-full">
//                         50%
//                       </span>
//                     </div>
//                     <div className="w-full h-2 bg-gray-700 rounded-full">
//                       <div className="w-1/2 h-2 bg-gradient-to-r from-purple-500 to-purple-400 rounded-full"></div>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Recent Activity */}
//               <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
//                 <div className="flex items-center justify-between mb-6">
//                   <div>
//                     <h3 className="text-2xl font-bold mb-2">Recent Activity</h3>
//                     <p className="text-gray-400">Latest transactions</p>
//                   </div>
//                   <button
//                     onClick={() => navigateToPage("/transactions")}
//                     className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 font-medium text-sm transition-colors"
//                   >
//                     <span>View All</span>
//                     <ArrowRight className="w-4 h-4" />
//                   </button>
//                 </div>
//                 <div className="space-y-3">
//                   {recentTransactions.length > 0 ? (
//                     recentTransactions.map((tx, index) => {
//                       const safeType = tx.type || "expense";
//                       const safeAmount = Number(tx.amount);
//                       return (
//                         <div key={tx._id || index} className="flex items-center justify-between p-4 bg-black/50 rounded-xl border border-gray-700">
//                           <div className="flex items-center space-x-3">
//                             <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
//                               safeType === "income" 
//                                 ? "bg-green-500/20 text-green-400" 
//                                 : "bg-red-500/20 text-red-400"
//                             }`}>
//                               {safeType === "income" ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
//                             </div>
//                             <div>
//                               <p className="font-semibold text-white">{tx.category || "Misc"}</p>
//                               <p className="text-gray-400 text-sm">
//                                 {tx.date
//                                   ? new Date(tx.date).toLocaleDateString()
//                                   : "No date"}
//                               </p>
//                             </div>
//                           </div>
//                           <p className={`font-semibold ${safeType === "income" ? "text-green-400" : "text-red-400"}`}>
//                             {safeType === "income" ? "+" : "-"}₹{Math.abs(safeAmount).toLocaleString()}
//                           </p>
//                         </div>
//                       );
//                     })
//                   ) : (
//                     <div className="text-center py-8">
//                       <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-4" />
//                       <p className="text-gray-400">No recent transactions</p>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>
//       </main>
//     </div>
//   );
// };

// export default Dashboard;




import React, { useState, useEffect, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  LayoutGrid,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  BarChart3,
  FileText,
  CreditCard,
  LogOut,
} from "lucide-react";

const Dashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("Last 30 days");
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const navigateToPage = (path) => {
    window.location.href = path;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setApiError(null);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setApiError("You are not logged in.");
          setTransactions([]);
          setBudgets([]);
          setUser(null);
          setLoading(false);
          return;
        }

        const [txRes, bdgRes, userRes] = await Promise.all([
          fetch("http://localhost:5000/api/transactions", {
            headers: { Authorization: `Bearer ${token}` },
          }).then((r) => r.json()),
          fetch("http://localhost:5000/api/budgets", {
            headers: { Authorization: `Bearer ${token}` },
          }).then((r) => r.json()),
          fetch("http://localhost:5000/api/auth/profile", {
            headers: { Authorization: `Bearer ${token}` },
          }).then((r) => r.json()),
        ]);

        setTransactions(Array.isArray(txRes) ? txRes : []);
        setBudgets(Array.isArray(bdgRes) ? bdgRes : []);
        setUser(userRes || null);
      } catch (error) {
        setApiError("Error fetching dashboard data.");
        setTransactions([]);
        setBudgets([]);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const aggregatedData = useMemo(() => {
    if (!Array.isArray(transactions) || !transactions.length) return [];

    const today = new Date();
    let daysToShow = 30;
    if (selectedPeriod === "Last 7 days") daysToShow = 7;
    else if (selectedPeriod === "Last 90 days") daysToShow = 90;
    else if (selectedPeriod === "Last year") daysToShow = 365;

    const dates = [];
    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }

    const map = {};
    dates.forEach((date) => {
      map[date] = { income: 0, expenses: 0, date };
    });

    transactions.forEach((tx) => {
      if (!tx.date) return;
      const txDate = tx.date.slice(0, 10);
      if (map[txDate]) {
        if ((tx.type || "expense") === "income") map[txDate].income += Number(tx.amount);
        else map[txDate].expenses += Number(tx.amount);
      }
    });

    return Object.values(map);
  }, [transactions, selectedPeriod]);

  const totalIncome = Array.isArray(transactions)
    ? transactions
        .filter((tx) => (tx.type || "expense") === "income")
        .reduce((sum, tx) => sum + Number(tx.amount), 0)
    : 0;
  const totalExpenses = Array.isArray(transactions)
    ? transactions
        .filter((tx) => (tx.type || "expense") === "expense")
        .reduce((sum, tx) => sum + Number(tx.amount), 0)
    : 0;
  const netWorth = totalIncome - totalExpenses;

  const budgetsWithSpending = Array.isArray(budgets)
    ? budgets
        .filter((b) => b.allocated > 0)
        .sort((a, b) => (b.spent || 0) - (a.spent || 0))
        .slice(0, 3)
    : [];

  const recentTransactions = Array.isArray(transactions)
    ? [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 4)
    : [];

  const getProgressGradient = (spent, allocated) => {
    const percentage = (spent / allocated) * 100;
    if (percentage > 100) return "from-red-500 to-red-600";
    if (percentage > 80) return "from-yellow-500 to-yellow-600";
    return "from-blue-500 to-purple-500";
  };

  const userName = user?.firstName || "User";

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (apiError) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center p-8 bg-gray-900/50 rounded-2xl border border-gray-800">
          <p className="text-red-400 text-xl mb-4">{apiError}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Sidebar + Content */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex md:w-72 lg:w-80 flex-col h-screen sticky top-0 bg-black/60 backdrop-blur-xl border-r border-gray-800">
          {/* Brand */}
          <div className="h-16 flex items-center px-6 border-b border-gray-800/60">
            <div className="flex items-center">
              <div className="relative">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 via-purple-500 to-blue-600 rounded-lg"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-blue-500 rounded-lg blur-sm opacity-50"></div>
              </div>
              <span className="ml-3 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                FinTrack
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
            <button
              onClick={() => navigateToPage("/dashboard")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-900/60 border border-gray-800 text-white"
            >
              <LayoutGrid className="w-5 h-5 text-blue-400" />
              <span className="font-medium">Dashboard</span>
            </button>
            <button
              onClick={() => navigateToPage("/transactions")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-900/40 border border-transparent hover:border-gray-800 text-gray-300 hover:text-white transition-colors"
            >
              <CreditCard className="w-5 h-5 text-purple-400" />
              <span className="font-medium">Transactions</span>
            </button>
            <button
              onClick={() => navigateToPage("/budgets")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-900/40 border border-transparent hover:border-gray-800 text-gray-300 hover:text-white transition-colors"
            >
              <Target className="w-5 h-5 text-blue-400" />
              <span className="font-medium">Budgets</span>
            </button>
            <button
              onClick={() => navigateToPage("/documents")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-900/40 border border-transparent hover:border-gray-800 text-gray-300 hover:text-white transition-colors"
            >
              <FileText className="w-5 h-5 text-purple-400" />
              <span className="font-medium">Documents</span>
            </button>
          </nav>

          {/* User / Logout */}
          <div className="px-4 py-4 border-t border-gray-800">
            {user && (
              <div className="flex items-center justify-between bg-gray-900/50 border border-gray-800 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <img
                    src={`https://ui-avatars.com/api/?name=${user.firstName || "User"}+${user.lastName || ""}&background=06b6d4&color=ffffff&size=32`}
                    alt="Profile"
                    className="w-9 h-9 rounded-full border-2 border-blue-400"
                  />
                  <div>
                    <p className="text-sm font-medium">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-gray-400 truncate max-w-[140px]">
                      {user.email || ""}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0">
          {/* Floating background accents for main content */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-20 left-[22rem] w-4 h-4 bg-blue-500 rounded-full animate-pulse opacity-60 hidden md:block"></div>
            <div
              className="absolute top-40 right-20 w-6 h-6 bg-purple-500 rounded-full animate-pulse opacity-40"
              style={{ animationDelay: "1s" }}
            ></div>
            <div
              className="absolute bottom-40 left-20 w-3 h-3 bg-blue-400 rounded-full animate-pulse opacity-50"
              style={{ animationDelay: "2s" }}
            ></div>
          </div>

          <div className="px-6 md:px-8 lg:px-10 pt-8 pb-16">
            {/* Welcome / Date + Net Worth */}
            <section className="mb-10">
              <div className="relative">
                <div className="absolute -inset-10 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-3xl blur-3xl"></div>
                <div className="relative bg-gray-900/50 backdrop-blur-xl rounded-3xl border border-gray-800 p-8">
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    <div>
                      <h1 className="text-4xl lg:text-5xl font-bold mb-2 leading-tight">
                        Welcome back,
                        <br />
                        <span className="bg-gradient-to-r from-blue-400 via-purple-500 to-blue-400 bg-clip-text text-transparent">
                          {userName}
                        </span>
                      </h1>
                      <p className="text-gray-400">
                        {new Date().toLocaleDateString("en-GB", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 min-w-[280px]">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-400 text-sm">Net Worth</span>
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <div className="text-3xl font-bold mb-2">
                        ₹{netWorth.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="flex items-center space-x-2">
                        {netWorth >= 0 ? (
                          <TrendingUp className="w-4 h-4 text-green-400" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        )}
                        <span
                          className={`text-sm ${
                            netWorth >= 0 ? "text-green-400" : "text-red-400"
                          }`}
                        >
                          {netWorth >= 0 ? "Positive" : "Negative"} balance
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* KPIs */}
            <section className="mb-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-400 text-sm">Total Income</span>
                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold">₹{totalIncome.toLocaleString()}</div>
                  <div className="text-sm text-green-400 mt-1">
                    {transactions.filter((tx) => (tx.type || "expense") === "income").length} transactions
                  </div>
                </div>

                <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-400 text-sm">Total Expenses</span>
                    <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center">
                      <TrendingDown className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold">₹{totalExpenses.toLocaleString()}</div>
                  <div className="text-sm text-red-400 mt-1">
                    {transactions.filter((tx) => (tx.type || "expense") === "expense").length} transactions
                  </div>
                </div>

                <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-400 text-sm">Active Budgets</span>
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                      <Target className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold">{budgets.length}</div>
                  <div className="text-sm text-purple-400 mt-1">
                    {budgets.filter((b) => (b.spent / b.allocated) < 1).length} on track
                  </div>
                </div>
              </div>
            </section>

            {/* Chart + Top Categories */}
            <section className="mb-10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cash Flow Chart */}
                <div className="lg:col-span-2 bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-1">Cash Flow Overview</h3>
                      <p className="text-gray-400 text-sm">Track your money movement</p>
                    </div>
                    <select
                      value={selectedPeriod}
                      onChange={(e) => setSelectedPeriod(e.target.value)}
                      className="bg-black border border-gray-700 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option>Last 7 days</option>
                      <option>Last 30 days</option>
                      <option>Last 90 days</option>
                      <option>Last year</option>
                    </select>
                  </div>

                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={aggregatedData} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#9CA3AF" }} />
                      <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} />
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                      <Tooltip
                        formatter={(value) => `₹${Number(value).toLocaleString()}`}
                        contentStyle={{
                          backgroundColor: "#0B0F19",
                          border: "1px solid #374151",
                          borderRadius: "8px",
                        }}
                        labelStyle={{ color: "#E5E7EB" }}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="income" stroke="#22c55e" fill="url(#colorIncome)" />
                      <Area type="monotone" dataKey="expenses" stroke="#ef4444" fill="url(#colorExpenses)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Top Categories */}
                <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold mb-1">Top Categories</h3>
                    <p className="text-gray-400 text-sm">This month's spending</p>
                  </div>
                  <div className="space-y-4">
                    {budgetsWithSpending.length > 0 ? (
                      budgetsWithSpending.map((b, index) => {
                        const percentUsed = b.allocated ? (b.spent / b.allocated) * 100 : 0;
                        return (
                          <div key={b.category || index} className="p-4 bg-black/50 rounded-xl border border-gray-700">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <p className="font-semibold text-white">{b.category}</p>
                                <p className="text-sm text-gray-400">
                                  ₹{b.spent.toLocaleString()} of ₹{b.allocated.toLocaleString()}
                                </p>
                              </div>
                              <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-700 text-gray-300">
                                {percentUsed.toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full h-2 bg-gray-700 rounded-full">
                              <div
                                className={`h-2 rounded-full bg-gradient-to-r ${getProgressGradient(
                                  b.spent,
                                  b.allocated
                                )}`}
                                style={{ width: `${Math.min(percentUsed, 100)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8">
                        <BarChart3 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No spending data yet</p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => navigateToPage("/budgets")}
                    className="w-full mt-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-xl transition-all duration-300 hover:scale-105"
                  >
                    View All Categories
                  </button>
                </div>
              </div>
            </section>

            {/* Recent Activity */}
            <section>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Financial Goals (kept as simple placeholders, no extra features added) */}
                <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-1">Financial Goals</h3>
                      <p className="text-gray-400 text-sm">Track your progress</p>
                    </div>
                    <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-sm font-medium transition-all">
                      Add Goal
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold text-white">Emergency Fund</p>
                          <p className="text-sm text-gray-400">₹3,200 of ₹10,000</p>
                        </div>
                        <span className="text-blue-400 font-semibold text-sm bg-blue-500/20 px-3 py-1 rounded-full">
                          32%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-700 rounded-full">
                        <div className="w-8 h-2 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"></div>
                      </div>
                    </div>

                    <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/20">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold text-white">Vacation Fund</p>
                          <p className="text-sm text-gray-400">₹12,500 of ₹25,000</p>
                        </div>
                        <span className="text-purple-400 font-semibold text-sm bg-purple-500/20 px-3 py-1 rounded-full">
                          50%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-700 rounded-full">
                        <div className="w-1/2 h-2 bg-gradient-to-r from-purple-500 to-purple-400 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-1">Recent Activity</h3>
                      <p className="text-gray-400 text-sm">Latest transactions</p>
                    </div>
                    <button
                      onClick={() => navigateToPage("/transactions")}
                      className="text-blue-400 hover:text-blue-300 font-medium text-sm transition-colors"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {recentTransactions.length > 0 ? (
                      recentTransactions.map((tx, index) => {
                        const safeType = tx.type || "expense";
                        const safeAmount = Number(tx.amount);
                        return (
                          <div
                            key={tx._id || index}
                            className="flex items-center justify-between p-4 bg-black/50 rounded-xl border border-gray-700"
                          >
                            <div className="flex items-center space-x-3">
                              <div
                                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                  safeType === "income"
                                    ? "bg-green-500/20 text-green-400"
                                    : "bg-red-500/20 text-red-400"
                                }`}
                              >
                                {safeType === "income" ? (
                                  <TrendingUp className="w-5 h-5" />
                                ) : (
                                  <TrendingDown className="w-5 h-5" />
                                )}
                              </div>
                              <div>
                                <p className="font-semibold text-white">{tx.category || "Misc"}</p>
                                <p className="text-gray-400 text-sm">
                                  {tx.date ? new Date(tx.date).toLocaleDateString() : "No date"}
                                </p>
                              </div>
                            </div>
                            <p
                              className={`font-semibold ${
                                safeType === "income" ? "text-green-400" : "text-red-400"
                              }`}
                            >
                              {safeType === "income" ? "+" : "-"}₹{Math.abs(safeAmount).toLocaleString()}
                            </p>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8">
                        <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No recent transactions</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
