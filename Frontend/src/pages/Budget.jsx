

import { useLocation } from "react-router-dom";

import React, { useState, useEffect } from "react";
import {
  HomeIcon,
  ShoppingCartIcon,
  FilmIcon,
  BoltIcon,
  HeartIcon,
  TruckIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  FolderIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";

import { Icon } from "@iconify/react";
import Fuse from "fuse.js";

import Layout from "../components/layout";




const categories = [
  "Groceries",
  "Housing",
  "Transportation",
  "Entertainment",
  "Utilities",
  "Healthcare",
];

const categoryIconMap = {
  Groceries: "mdi:cart",
  Housing: "mdi:home",
  Transportation: "mdi:truck",
  Entertainment: "mdi:movie-open",
  Utilities: "mdi:lightning-bolt",
  Healthcare: "mdi:heart-pulse",
};


const fallbackIcons = [
  "mdi:tag",
  "mdi:star",
  "mdi:gift",
  "mdi:calendar",
  "mdi:palette",
  "mdi:heart",
  "mdi:user",
  "mdi:cloud",
  "mdi:bag-personal",
  "mdi:briefcase",
];

const fuse = new Fuse(categories, { includeScore: true, threshold: 0.4 });


function getFallbackIcon(category) {
  const index =
    Math.abs(
      category
        .split("")
        .map((c) => c.charCodeAt(0))
        .reduce((acc, val) => acc + val, 0)
    ) % fallbackIcons.length;
  return fallbackIcons[index];
}


function getIconForCategory(category) {
  if (!category) return "mdi:folder";
  const result = fuse.search(category);
  if (result.length && result[0].score < 0.4) {
    return categoryIconMap[result[0].item];
  }
  return getFallbackIcon(category);
}

const BudgetPage = () => {

  const [showAddBudgetModal, setShowAddBudgetModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("monthly");
  const [editingBudget, setEditingBudget] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const location = useLocation();

  const [newBudget, setNewBudget] = useState({
    category: "",
    allocated: "",
  });

  const [budgets, setBudgets] = useState([]);

  const API_URL = "http://localhost:5000/api/budgets";

  const getToken = () => localStorage.getItem("token");


  const fetchBudgets = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const token = getToken();
      if (!token) {
        setErrorMsg("You must be logged in to view budgets.");
        setBudgets([]);
        setLoading(false);
        return;
      }
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch budgets.");
      }
      const data = await response.json();
      setBudgets(data);
    } catch (error) {
      setErrorMsg(error.message || "Error fetching budgets.");
      setBudgets([]);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
  fetchBudgets();

}, [location.pathname]);


  const totalAllocated = budgets.reduce((sum, b) => sum + b.allocated, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalAllocated - totalSpent;


  const handleAddBudget = async () => {
    if (newBudget.category && newBudget.allocated) {
      try {
        const token = getToken();
        if (!token) {
          alert("You must be logged in to add a budget.");
          return;
        }
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            category: newBudget.category,
            allocated: parseInt(newBudget.allocated),
            period: selectedPeriod,
            tags: [],
          }),
        });
        if (!response.ok) {
          throw new Error("Failed to add budget.");
        }
        const data = await response.json();
        setBudgets([...budgets, data]);
        setNewBudget({ category: "", allocated: "" });
        setShowAddBudgetModal(false);
      } catch (error) {
        alert(error.message || "Error adding budget.");
        console.error("Error adding budget:", error);
      }
    }
  };

  const handleEditBudget = async (id, updatedBudget) => {
    try {
      const token = getToken();
      if (!token) {
        alert("You must be logged in to edit budgets.");
        return;
      }
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedBudget),
      });
      if (!response.ok) {
        throw new Error("Failed to update budget.");
      }
      const data = await response.json();
      setBudgets(budgets.map((budget) => (budget._id === id ? data : budget)));
      setEditingBudget(null);
    } catch (error) {
      alert(error.message || "Error updating budget.");
      console.error("Error updating budget:", error);
    }
  };

  const handleDeleteBudget = (budget) => {
    setDeleteConfirmation(budget);
  };

  const confirmDelete = async () => {
    if (deleteConfirmation) {
      try {
        const token = getToken();
        if (!token) {
          alert("You must be logged in to delete budgets.");
          return;
        }
        const response = await fetch(`${API_URL}/${deleteConfirmation._id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error("Failed to delete budget.");
        }
        setBudgets(budgets.filter((budget) => budget._id !== deleteConfirmation._id));
        setDeleteConfirmation(null);
      } catch (error) {
        alert(error.message || "Error deleting budget.");
        console.error("Error deleting budget:", error);
      }
    }
  };


  const getProgressColor = (spent, allocated) => {
    const percentage = (spent / allocated) * 100;
    if (percentage > 100) return "bg-red-500";
    if (percentage > 80) return "bg-yellow-500";
    return "bg-blue-500";
  };

  const getBudgetStatus = (spent, allocated) => {
    const percentage = (spent / allocated) * 100;
    if (percentage > 100) return { status: "Over Budget", color: "text-red-600" };
    if (percentage > 80) return { status: "Nearly Full", color: "text-yellow-600" };
    return { status: "On Track", color: "text-green-600" };
  };

  const getStatusColor = (remaining) => {
    if (remaining < 0) return "bg-red-100 text-red-600";
    if (remaining < 100) return "bg-yellow-100 text-yellow-600";
    return "bg-green-100 text-green-600";
  };

  
  const budgetsWithRemaining = budgets.map((budget) => ({
    ...budget,
    remaining: budget.allocated - budget.spent,
  }));


  const filteredBudgets = budgetsWithRemaining.filter((budget) => {
    const matchesSearch =
      budget.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (budget.tags && budget.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())));
    return matchesSearch;
  });


  const GridIcon = ({ size = 20, className = "" }) => (
    <svg
      className={className}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
      />
    </svg>
  );

  const ListIcon = ({ size = 20, className = "" }) => (
    <svg
      className={className}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4 6h16M4 10h16M4 14h16M4 18h16"
      />
    </svg>
  );

  const SearchIcon = ({ size = 20, className = "" }) => (
    <svg
      className={className}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );

  const DollarSignIcon = ({ size = 24, className = "" }) => (
    <svg
      className={className}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
      />
    </svg>
  );

  const headerContent = (
    <div className="flex items-center space-x-4">
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setViewMode("grid")}
          className={`p-2 rounded-lg transition-colors duration-200 ${
            viewMode === "grid"
              ? "bg-blue-100 text-blue-600"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <GridIcon size={20} />
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={`p-2 rounded-lg transition-colors duration-200 ${
            viewMode === "list"
              ? "bg-blue-100 text-blue-600"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <ListIcon size={20} />
        </button>
      </div>
      <button
        onClick={() => setShowAddBudgetModal(true)}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors duration-200"
      >
        <PlusIcon size={18} />
        <span>Add Budget</span>
      </button>
      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full"></div>
      <div className="flex items-center space-x-4">
        <button
          onClick={fetchBudgets}
          className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
          title="Refresh Budget Data"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>
    </div>
  );


  if (loading) {
    return (
      <Layout pageTitle="Budget Management" headerContent={headerContent}>
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading budgets...</p>
          </div>
        </div>
      </Layout>
    );
  }


  if (errorMsg) {
    return (
      <Layout pageTitle="Budget Management" headerContent={headerContent}>
        <div className="flex items-center justify-center min-h-96">
          <p className="text-red-600 text-lg">{errorMsg}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout pageTitle="Budget Management" headerContent={headerContent}>
      <div className="px-6 py-6">
 
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">
                  Total Budget
                </p>
                <p className="text-2xl font-black text-blue-600">
                  ₹{totalAllocated.toLocaleString()}
                </p>
                <p className="text-blue-500 text-sm font-semibold">
                  Monthly allocation
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">
                  Total Spent
                </p>
                <p className="text-2xl font-black text-blue-600">
                  ₹{totalSpent.toLocaleString()}
                </p>
                <p className="text-blue-500 text-sm font-semibold">
                  {totalAllocated > 0
                    ? ((totalSpent / totalAllocated) * 100).toFixed(1)
                    : 0}
                  % of budget
                </p>
              </div>
              <div className="w-12 h-12  rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">
                  {totalRemaining >= 0 ? "Remaining" : "Over Budget"}
                </p>
                <p
                  className={`text-2xl font-black ${
                    totalRemaining >= 0 ? "text-blue-600" : "text-red-600"
                  }`}
                >
                  ₹{Math.abs(totalRemaining).toLocaleString()}
                </p>
                <p
                  className={`text-sm font-semibold ${
                    totalRemaining >= 0 ? "text-blue-500" : "text-red-500"
                  }`}
                >
                  {totalRemaining >= 0
                    ? "Available to spend"
                    : "Budget exceeded"}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Categories</p>
                <p className="text-2xl font-black text-blue-600">{budgets.length}</p>
                <p className="text-blue-500 text-sm font-semibold">Active budgets</p>
              </div>
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>


        <div className="bg-white rounded-2xl p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800">Budget Overview</h3>
            <div className="text-right">
              <p className="text-sm text-gray-500">Overall Progress</p>
              <p className="text-lg font-bold text-gray-800">
                ₹{totalSpent.toLocaleString()} / ₹{totalAllocated.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="w-full h-4 bg-gray-200 rounded-full mb-2">
            <div
              className={`h-4 rounded-full transition-all duration-300 ${
                totalSpent / totalAllocated > 1
                  ? "bg-red-500"
                  : totalSpent / totalAllocated > 0.8
                  ? "bg-yellow-500"
                  : "bg-blue-500"
              }`}
              style={{ width: `${Math.min((totalSpent / totalAllocated) * 100, 100)}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-sm text-gray-600">
            <span>0%</span>
            <span>{totalAllocated > 0 ? ((totalSpent / totalAllocated) * 100).toFixed(1) : 0}% used</span>
            <span>100%</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search budgets..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="monthly">Monthly Budget</option>
                <option value="weekly">Weekly Budget</option>
                <option value="yearly">Yearly Budget</option>
              </select>
            </div>

            <div className="text-sm text-gray-600">
              {filteredBudgets.length} of {budgets.length} budgets
            </div>
          </div>
        </div>

        {/* Add Budget Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-800">Budget Categories</h3>
            <button
              onClick={() => setShowAddBudgetModal(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add New Budget
            </button>
          </div>
        </div>

   
        {filteredBudgets.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredBudgets.map((budget) => {
                const { status } = getBudgetStatus(budget.spent, budget.allocated);
                const progressPercentage = (budget.spent / budget.allocated) * 100;

                return (
                  <div
                    key={budget._id}
                    className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16  rounded-xl flex items-center justify-center">
                          <Icon icon={getIconForCategory(budget.category)} width="28" height="28" />
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setEditingBudget(budget)}
                          className="p-2 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                          title="Edit Budget"
                        >
                          <PencilSquareIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBudget(budget)}
                          className="p-2 text-red-600 rounded-lg hover:bg-red-100 transition-colors duration-200"
                          title="Delete Budget"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-semibold text-gray-800 truncate">{budget.category}</h4>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(budget.remaining)}`}>
                          {status}
                        </span>
                      </div>
                      <p className="text-sm text-grey-800">
                        ₹{budget.spent.toLocaleString()} / ₹{budget.allocated.toLocaleString()}
                      </p>

                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(
                            budget.spent,
                            budget.allocated
                          )}`}
                          style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{progressPercentage.toFixed(1)}% used</span>
                        <span className={budget.remaining >= 0 ? "text-green-600" : "text-red-600"}>
                          {budget.remaining >= 0 ? "+" : ""}
                          ₹{budget.remaining.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-2">
                        {budget.tags &&
                          budget.tags.slice(0, 2).map((tag, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                            >
                              #{tag}
                            </span>
                          ))}
                        {budget.tags && budget.tags.length > 2 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{budget.tags.length - 2}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="divide-y divide-gray-100">
                {filteredBudgets.map((budget) => {
                  const { status } = getBudgetStatus(budget.spent, budget.allocated);
                  const progressPercentage = (budget.spent / budget.allocated) * 100;

                  return (
                    <div key={budget._id} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="flex-shrink-0">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                              <Icon icon={getIconForCategory(budget.category)} width="24" height="24" />
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-3 mb-1">
                              <h4 className="font-semibold text-gray-800 truncate">{budget.category}</h4>
                              <span
                                className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                                  budget.remaining
                                )}`}
                              >
                                {status}
                              </span>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                              <span>
                                ₹{budget.spent.toLocaleString()} / ₹{budget.allocated.toLocaleString()}
                              </span>
                              <span>•</span>
                              <span>{progressPercentage.toFixed(1)}% used</span>
                              <span>•</span>
                              <span className={budget.remaining >= 0 ? "text-green-600" : "text-red-600"}>
                                {budget.remaining >= 0 ? "+" : ""}
                                ₹{budget.remaining.toLocaleString()} remaining
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                              <div
                                className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(
                                  budget.spent,
                                  budget.allocated
                                )}`}
                                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                              />
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {budget.tags &&
                                budget.tags.map((tag, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setEditingBudget(budget)}
                            className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                            title="Edit Budget"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBudget(budget)}
                            className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors duration-200"
                            title="Delete Budget"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSignIcon className="text-gray-400" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No budgets found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm ? "Try adjusting your search criteria" : "Create your first budget to get started"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowAddBudgetModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors duration-200"
              >
                Create Your First Budget
              </button>
            )}
          </div>
        )}
      </div>

  
      {showAddBudgetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Add New Budget</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <input
                  type="text"
                  value={newBudget.category}
                  onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter category name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Allocated Amount</label>
                <input
                  type="number"
                  value={newBudget.allocated}
                  onChange={(e) => setNewBudget({ ...newBudget, allocated: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter amount"
                  min="1"
                  required
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddBudgetModal(false);
                  setNewBudget({ category: "", allocated: "" });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBudget}
                disabled={!newBudget.category || !newBudget.allocated}
                className={`flex-1 px-4 py-2 rounded-xl transition-colors duration-200 ${
                  newBudget.category && newBudget.allocated
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Add Budget
              </button>
            </div>
          </div>
        </div>
      )}


      {editingBudget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Edit Budget</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <input
                  type="text"
                  value={editingBudget.category}
                  onChange={(e) => setEditingBudget({ ...editingBudget, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Allocated Amount</label>
                <input
                  type="number"
                  value={editingBudget.allocated}
                  onChange={(e) =>
                    setEditingBudget({ ...editingBudget, allocated: parseInt(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                  required
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setEditingBudget(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleEditBudget(editingBudget._id, editingBudget)}
                disabled={!editingBudget.category || !editingBudget.allocated}
                className={`flex-1 px-4 py-2 rounded-xl transition-colors duration-200 ${
                  editingBudget.category && editingBudget.allocated
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Update Budget
              </button>
            </div>
          </div>
        </div>
      )}


      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Budget</h3>
                <p className="text-sm text-gray-500">This action cannot be undone</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-gray-700">
                Are you sure you want to delete the{" "}
                <span className="font-semibold text-gray-900">
                  "{deleteConfirmation.category}"
                </span>{" "}
                budget? This will permanently remove all associated data.
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setDeleteConfirmation(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors duration-200"
              >
                Delete Budget
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default BudgetPage;
