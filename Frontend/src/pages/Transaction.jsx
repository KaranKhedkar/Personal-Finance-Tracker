import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  InboxArrowDownIcon,
} from "@heroicons/react/24/solid";
import Layout from "../components/layout";
import { getGmailToken } from "../utils/googleAuth";

const TransactionPage = () => {
  const API = "http://localhost:5000/api/transactions";
  const BUDGET_API = "http://localhost:5000/api/budgets";
  const [txs, setTxs] = useState([]);
  const [budgetCats, setBudgetCats] = useState([]);
  const [otherCats, setOtherCats] = useState([
    "Salary", "Freelance", "Investment", "Gift",
    "Miscellaneous", "Education", "Travel", "Insurance"
  ]);
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState("");
  const [errorMsg, setErrorMsg] = useState(null); 

  const [form, setForm] = useState({
    category: "",
    amount: "",
    note: "",
    type: "expense"
  });

  const asNumber = (n) => {
    if (typeof n === "number") return n;
    if (!n) return 0;
    const parsed = Number(n);
    return isNaN(parsed) ? 0 : parsed;
  };

  const getToken = () => localStorage.getItem("token");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const token = getToken();
      if (!token) {
        setErrorMsg("You are not logged in.");
        setTxs([]);
        setBudgetCats([]);
        setLoading(false);
        return;
      }
      const [t, c] = await Promise.all([
        fetch(API, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(BUDGET_API, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ]);
      setTxs(Array.isArray(t) ? t : []);
      setBudgetCats(Array.isArray(c) ? c.map(b => b.category) : []);
    } catch (error) {
      setErrorMsg("Error fetching data.");
      setTxs([]);
      setBudgetCats([]);
    }
    setLoading(false);
  };

  const fetchBudgets = async () => {
  try {
    const token = getToken();
    const c = await fetch(BUDGET_API, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json());
    setBudgetCats(Array.isArray(c) ? c.map(b => b.category) : []);
  } catch {
    setBudgetCats([]);
  }
};


  const updateBudgetSpending = async (category) => {
    try {
      const token = getToken();
      await fetch(`${BUDGET_API}/calculate-spending/${category}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });
    } catch (error) {
    }
  };

  const saveTx = async () => {
    const token = getToken();
    const finalCategory = form.category === "custom" ? customCategory.trim() : form.category;
    const body = {
      ...form,
      category: finalCategory,
      amount: asNumber(form.amount),
      date: new Date().toISOString(),
      type: form.type || "expense"
    };
    try {
      const res = editing
        ? await fetch(`${API}/${editing._id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(body)
          })
        : await fetch(API, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(body)
          });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setTxs(editing ? txs.map(t => t._id === data._id ? data : t) : [...txs, data]);
      if (budgetCats.includes(finalCategory)) {
        await updateBudgetSpending(finalCategory);
        await fetchBudgets();
      }
      if (form.category === "custom" && finalCategory && !otherCats.includes(finalCategory)) {
        setOtherCats(prev => [...prev, finalCategory]);
      }
      cancel();
    } catch (error) {
      console.error("Error saving transaction:", error);
      alert("Error saving transaction. Please try again.");
    }
  };

  const delTx = async () => {
    const token = getToken();
    try {
      await fetch(`${API}/${confirm._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (budgetCats.includes(confirm.category)) {
        await updateBudgetSpending(confirm.category);
        await fetchBudgets();
      }
      setTxs(txs.filter(t => t._id !== confirm._id));
      setConfirm(null);
    } catch (error) {
      console.error("Error deleting transaction:", error);
      alert('Error deleting transaction. Please try again.');
    }
  };

  const cancel = () => {
    setShowAdd(false);
    setEditing(null);
    setForm({ category: "", amount: "", note: "", type: "expense" });
    setShowCustomCategory(false);
    setCustomCategory("");
  };

  
  const importGmail = async () => {
    try {
      const gmailToken = await getGmailToken(); 
      const appToken = getToken();
      const response = await fetch("http://localhost:5000/api/transactions/import/gmail", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${appToken}`,           
          "gmail-authorization": `Bearer ${gmailToken}`,     
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) throw new Error("Failed Gmail import");
      const result = await response.json();
      alert(`Successfully imported ${result.imported} transactions from Gmail!`);
      fetchData();
      for (const category of budgetCats) {
        await updateBudgetSpending(category);
      }
    } catch (error) {
      console.error("Gmail import failed:", error);
      alert("Gmail import failed. Please try again.");
    }
  };

  const totalIncome = txs
    .filter(t => (t.type || "expense") === 'income')
    .reduce((sum, t) => sum + asNumber(t.amount), 0);
  const totalExpense = txs
    .filter(t => (t.type || "expense") === 'expense')
    .reduce((sum, t) => sum + asNumber(t.amount), 0);
  const netAmount = totalIncome - totalExpense;

  
// Transaction card
function TransactionCard({ tx }) {
  const safeType = tx.type || "expense";
  const safeAmount = asNumber(tx.amount);
  
  return (
    <div className="group relative bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 p-3">
      <div className="flex items-center justify-between">
        {/* Left Content */}
        <div className="flex flex-col flex-grow min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900 text-sm truncate">
              {tx.category}
            </span>
            {budgetCats.includes(tx.category) && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600">
                Budget
              </span>
            )}
          </div>
          
          <div className="text-xs text-gray-500 leading-relaxed">
            {tx.note ? (
              <span className="break-words">{tx.note}</span>
            ) : (
              <span className="italic">No note</span>
            )}
          </div>
          
          <div className="text-xs text-gray-400">
            {tx.date
              ? new Date(tx.date).toLocaleString([], { dateStyle: "short", timeStyle: "short" })
              : "No date"}
          </div>
        </div>
        
   
        <div className="flex items-center gap-3 pl-3">
          <div className="text-right">
            <div className={`text-sm font-semibold ${
              safeType === "income" ? "text-emerald-600" : "text-rose-600"
            }`}>
              {safeType === "income" ? "+" : "-"}₹{Math.abs(safeAmount).toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 capitalize">
              {safeType}
            </div>
          </div>
          
  
          <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button 
              onClick={() => {
                setEditing(tx);
                setForm({
                  category: tx.category || "",
                  amount: tx.amount || "",
                  note: tx.note || "",
                  type: tx.type || "expense"
                });
                setShowAdd(true);
              }}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors duration-150"
            >
              <PencilSquareIcon className="h-3.5 w-3.5" />
            </button>
            <button 
              onClick={() => setConfirm(tx)}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors duration-150"
            >
              <TrashIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

  if (errorMsg) {
    return (
      <Layout pageTitle="Transactions">
        <div className="px-6 py-6 flex justify-center items-center min-h-[300px]">
          <div className="text-red-600 text-lg">{errorMsg}</div>
        </div>
      </Layout>
    );
  }

  if (loading) {
    return (
      <Layout pageTitle="Transactions">
        <div className="px-6 py-6 flex justify-center items-center min-h-[300px]">
          <p className="text-gray-600 text-lg">Loading transactions...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout pageTitle="Transactions">
      <div className="px-6 py-6">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black text-blue-600">Transactions</h2>
          <div className="flex space-x-3">
            <button
              onClick={importGmail}
              className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
            >
              <InboxArrowDownIcon className="h-5 w-5 mr-2" />
              Import from Gmail
            </button>
            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Transaction
            </button>
          </div>
        </div>

        {/* Totals section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-2xl p-5 shadow">
            <p className="text-gray-500 text-sm font-medium mb-1">Total Income</p>
            <p className="text-2xl font-extrabold text-green-600">
              +₹{totalIncome.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow">
            <p className="text-gray-500 text-sm font-medium mb-1">Total Expense</p>
            <p className="text-2xl font-extrabold text-red-600">
              -₹{totalExpense.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow">
            <p className="text-gray-500 text-sm font-medium mb-1">Net Amount</p>
            <p className={`text-2xl font-extrabold ${netAmount >= 0 ? "text-green-600" : "text-red-600"}`}>
              {(netAmount >= 0 ? "+" : "-") + "₹" + Math.abs(netAmount).toLocaleString()}
            </p>
          </div>
        </div>

   
        <div className="space-y-2">
          {txs.length > 0 ? (
            txs.map(tx => (
              <TransactionCard key={tx._id} tx={tx} />
            ))
          ) : (
            <div className="bg-white rounded-2xl p-10 shadow-sm text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No transactions yet</h3>
              <p className="text-gray-500 mb-4">Start by adding your first transaction</p>
              <button
                onClick={() => setShowAdd(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold"
              >
                Add Transaction
              </button>
            </div>
          )}
        </div>
      </div>

   
      {(showAdd || editing) && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">{editing ? "Edit" : "Add"} Transaction</h3>
            <div className="space-y-4">
       
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={form.category}
                  onChange={e => {
                    setForm({ ...form, category: e.target.value });
                    setShowCustomCategory(e.target.value === "custom");
                  }}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select category</option>
                  {budgetCats.length > 0 && (
                    <optgroup label="Budget Categories">
                      {budgetCats.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Other Categories">
                    {otherCats.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="custom">+ Add Custom Category</option>
                  </optgroup>
                </select>
              </div>
              {showCustomCategory && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Custom Category</label>
                  <input
                    type="text"
                    placeholder="Enter custom category"
                    value={customCategory}
                    onChange={e => setCustomCategory(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="Amount"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Note (optional)</label>
                <input
                  type="text"
                  placeholder="Add a note..."
                  value={form.note || ""}
                  onChange={e => setForm({ ...form, note: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              {budgetCats.includes(form.category) && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                    <span className="text-sm text-blue-700 font-medium">
                      This will update your "{form.category}" budget
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex space-x-3 mt-6">
              <button onClick={cancel} className="flex-1 px-4 py-2 border rounded-xl">
                Cancel
              </button>
              <button
                onClick={saveTx}
                disabled={!form.category || !form.amount || (form.category === "custom" && !customCategory)}
                className={`flex-1 px-4 py-2 rounded-xl ${
                  form.category && form.amount && (form.category !== "custom" || customCategory)
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500"
                }`}
              >
                {editing ? "Update" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}


      {confirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
            <p className="mb-6">Delete this transaction?</p>
            <div className="flex space-x-3">
              <button onClick={() => setConfirm(null)} className="flex-1 px-4 py-2 border rounded-xl">
                Cancel
              </button>
              <button onClick={delTx} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default TransactionPage;
