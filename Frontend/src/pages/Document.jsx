import React, { useState, useEffect } from "react";
import Layout from "../components/layout";

const DocumentsPage = () => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [dragOver, setDragOver] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [uploadForm, setUploadForm] = useState({
    name: "",
    category: "Tax Documents",
    tags: "",
    isSecure: false,
    file: null,
  });

  const API_BASE = "http://localhost:5000/api";

  // Icon Components
  const UploadIcon = ({ size = 20, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
  );

  const SearchIcon = ({ size = 20, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );

  const GridIcon = ({ size = 20, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );

  const ListIcon = ({ size = 20, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  );

  const DownloadIcon = ({ size = 16, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );

  const ShareIcon = ({ size = 16, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
    </svg>
  );

  const TrashIcon = ({ size = 16, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1H8a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );

  const EyeIcon = ({ size = 16, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  const FileTextIcon = ({ size = 20, className = "" }) => (
    <svg className={className} width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );

  const categories = [
    "all",
    "Tax Documents",
    "Bank Statements",
    "Insurance",
    "Investments",
    "Contracts",
    "Receipts",
    "Other",
  ];

  // Fixed: Get token from localStorage safely
  const getToken = () => {
    try {
      return localStorage.getItem("token");
    } catch (error) {
      console.error("Error accessing localStorage:", error);
      return null;
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const token = getToken();
      
      const response = await fetch(`${API_BASE}/documents`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error("Failed to fetch documents");
      const data = await response.json();
      setDocuments(data);
      setError(null);
    } catch (err) {
      setError("Failed to load documents");
      console.error("Error fetching documents:", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (id) => {
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE}/documents/${id}`, {
        method: "DELETE",
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error("Failed to delete document");
      setDocuments((docs) => docs.filter((doc) => doc._id !== id));
    } catch (err) {
      console.error("Error deleting document:", err);
      alert("Failed to delete document");
    }
  };

  // Fixed: Improved file type detection
  const getFileExtension = (filename) => {
    if (!filename) return 'unknown';
    return filename.split('.').pop()?.toLowerCase() || 'unknown';
  };

  const getFileType = (doc) => {
    // Use the type field if available, otherwise determine from filename
    if (doc.type) return doc.type.toLowerCase();
    
    const extension = getFileExtension(doc.filename || doc.name);
    const typeMap = {
      'pdf': 'pdf',
      'doc': 'word',
      'docx': 'word',
      'xls': 'excel',
      'xlsx': 'excel',
      'jpg': 'image',
      'jpeg': 'image',
      'png': 'image',
      'gif': 'image',
      'webp': 'image'
    };
    
    return typeMap[extension] || 'unknown';
  };

  // Fixed: Improved thumbnail generation
  const generateThumbnail = (doc) => {
    const fileType = getFileType(doc);
    
    // If document has a thumbnail field, try to use it
    if (doc.thumbnail) {
      return (
        <div className="relative w-16 h-16">
          <img
            src={`${API_BASE}/documents/file/${doc.thumbnail}`}
            alt={doc.name}
            className="w-16 h-16 object-cover rounded-lg border shadow-sm"
            onError={(e) => {
              // Fallback to type-based thumbnail if image fails
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
          <div
            className={`w-16 h-16 ${getTypeColor(fileType)} rounded-lg flex flex-col items-center justify-center text-white text-xs p-1 shadow-sm`}
            style={{ display: "none" }}
          >
            <div className="text-xl mb-1">{getTypeIcon(fileType)}</div>
            <div className="text-center leading-tight font-semibold">
              {getTypeLabel(fileType)}
            </div>
          </div>
        </div>
      );
    }

    // For images, try to display the actual file
    if (fileType === "image" && doc.filename) {
      return (
        <div className="relative w-16 h-16">
          <img
            src={`${API_BASE}/documents/file/${doc.filename}`}
            alt={doc.name}
            className="w-16 h-16 object-cover rounded-lg border shadow-sm"
            onError={(e) => {
              // Fallback to generic image icon if actual image fails
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
          <div
            className="w-16 h-16 bg-purple-500 rounded-lg flex flex-col items-center justify-center text-white text-xs p-1 shadow-sm"
            style={{ display: "none" }}
          >
            <div className="text-xl mb-1">🖼️</div>
            <div className="text-center leading-tight font-semibold">IMG</div>
          </div>
        </div>
      );
    }

    // Default fallback: type-based icon
    return (
      <div
        className={`w-16 h-16 ${getTypeColor(fileType)} rounded-lg flex flex-col items-center justify-center text-white text-xs p-1 shadow-sm`}
      >
        <div className="text-xl mb-1">{getTypeIcon(fileType)}</div>
        <div className="text-center leading-tight font-semibold">
          {getTypeLabel(fileType)}
        </div>
      </div>
    );
  };

  const getTypeColor = (type) => {
    const typeColors = {
      pdf: "bg-red-500",
      excel: "bg-green-500",
      word: "bg-blue-500",
      image: "bg-purple-500",
      unknown: "bg-gray-500",
    };
    return typeColors[type] || typeColors.unknown;
  };

  const getTypeIcon = (type) => {
    const typeIcons = {
      pdf: "📄",
      excel: "📊",
      word: "📝",
      image: "🖼️",
      unknown: "📎",
    };
    return typeIcons[type] || typeIcons.unknown;
  };

  const getTypeLabel = (type) => {
    const typeLabels = {
      pdf: "PDF",
      excel: "XLS",
      word: "DOC",
      image: "IMG",
      unknown: "FILE",
    };
    return typeLabels[type] || typeLabels.unknown;
  };

  const getFileTypeColor = (type) => {
    switch (type) {
      case "pdf":
        return "bg-red-100 text-red-600";
      case "excel":
        return "bg-green-100 text-green-600";
      case "word":
        return "bg-blue-100 text-blue-600";
      case "image":
        return "bg-purple-100 text-purple-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // Fixed: Improved document viewing
  const viewDocument = async (doc) => {
    console.log("Viewing document:", doc);
    
    if (!doc.filename && !doc._id) {
      alert("Document file not available");
      return;
    }

    try {
      const token = getToken();
      let viewUrl;
      
      // Try different URL patterns based on your backend setup
      if (doc.filename) {
        viewUrl = `${API_BASE}/documents/file/${doc.filename}`;
      } else {
        viewUrl = `${API_BASE}/documents/view/${doc._id}`;
      }

      console.log("Opening URL:", viewUrl);

      // For images, open directly
      if (getFileType(doc) === 'image') {
        window.open(viewUrl, "_blank");
        return;
      }

      // For PDFs and other documents, try to open with authentication
      const response = await fetch(viewUrl, {
        headers: { 
          'Authorization': `Bearer ${token}`,
        }
      });

      if (response.ok) {
        // If the response is successful, create a blob URL and open it
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
        
        // Clean up the blob URL after a delay
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      } else {
        // Fallback: try opening the URL directly
        window.open(viewUrl, "_blank");
      }
    } catch (error) {
      console.error("Error viewing document:", error);
      alert("Failed to open document. Please try downloading instead.");
    }
  };

  // Fixed: Improved download function
  const downloadDocument = async (doc) => {
    console.log("Downloading document:", doc);
    
    try {
      const token = getToken();
      let downloadUrl;
      
      // Try different URL patterns
      if (doc._id) {
        downloadUrl = `${API_BASE}/documents/download/${doc._id}`;
      } else if (doc.filename) {
        downloadUrl = `${API_BASE}/documents/file/${doc.filename}`;
      } else {
        throw new Error("No download URL available");
      }

      console.log("Download URL:", downloadUrl);

      const response = await fetch(downloadUrl, {
        headers: { 
          'Authorization': `Bearer ${token}`,
        }
      });

      if (!response.ok) {
        throw new Error(`Download failed: ${response.status} ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.name || doc.filename || "document";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download document: " + err.message);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadForm((prev) => ({
        ...prev,
        name: file.name,
        file: file,
      }));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);

    const files = e.dataTransfer.files;
    if (files[0]) {
      setSelectedFile(files[0]);
      setUploadForm((prev) => ({
        ...prev,
        name: files[0].name,
        file: files[0],
      }));
      setShowUploadModal(true);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const filteredDocuments = documents.filter((doc) => {
    const matchesCategory =
      selectedCategory === "all" || doc.category === selectedCategory;
    const matchesSearch =
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.tags && Array.isArray(doc.tags) && doc.tags.some((tag) =>
        tag.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    return matchesCategory && matchesSearch;
  });

  const totalSizeBytes = documents.reduce((total, doc) => {
    const sizeStr = doc.size || "0KB";
    let sizeInBytes = 0;
    
    if (sizeStr.includes("MB")) {
      sizeInBytes = parseFloat(sizeStr) * 1024 * 1024;
    } else if (sizeStr.includes("KB")) {
      sizeInBytes = parseFloat(sizeStr) * 1024;
    } else if (sizeStr.includes("GB")) {
      sizeInBytes = parseFloat(sizeStr) * 1024 * 1024 * 1024;
    }
    
    return total + sizeInBytes;
  }, 0);
  
  const totalSizeMB = (totalSizeBytes / (1024 * 1024)).toFixed(1);
  const storageLimit = 500;
  const storageUsagePercent = (totalSizeMB / storageLimit) * 100;

  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please select a file to upload");
      return;
    }

    try {
      setUploadProgress(10);
      const token = getToken();

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("name", uploadForm.name);
      formData.append("category", uploadForm.category);
      formData.append("tags", uploadForm.tags);
      formData.append("isSecure", uploadForm.isSecure);

      setUploadProgress(50);

      const response = await fetch(`${API_BASE}/documents/upload`, {
        method: "POST",
        body: formData,
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("Upload failed");

      setUploadProgress(90);
      const newDoc = await response.json();
      setDocuments((prev) => [...prev, newDoc]);

      setUploadProgress(100);

      setTimeout(() => {
        setShowUploadModal(false);
        setSelectedFile(null);
        setUploadForm({
          name: "",
          category: "Tax Documents",
          tags: "",
          isSecure: false,
          file: null,
        });
        setUploadProgress(0);
      }, 500);
    } catch (err) {
      setUploadProgress(0);
      alert("Failed to upload document: " + err.message);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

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
        onClick={() => setShowUploadModal(true)}
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors duration-200"
      >
        <UploadIcon size={18} />
        <span>Upload Document</span>
      </button>
      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full"></div>
    </div>
  );

  if (loading) {
    return (
      <Layout pageTitle="Document Management" headerContent={headerContent}>
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading documents...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout pageTitle="Document Management" headerContent={headerContent}>
      {error && (
        <div className="px-6 pt-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        </div>
      )}

      <div className="px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Total Documents</p>
                <p className="text-2xl font-black text-blue-600">{documents.length}</p>
                <p className="text-blue-500 text-sm font-semibold">Files uploaded</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center">
                <FileTextIcon className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Storage Used</p>
                <p className="text-2xl font-black text-blue-600">{totalSizeMB} MB</p>
                <p className="text-blue-500 text-sm font-semibold">of {storageLimit} MB</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Secure Files</p>
                <p className="text-2xl font-black text-blue-600">
                  {documents.filter((doc) => doc.isSecure).length}
                </p>
                <p className="text-blue-500 text-sm font-semibold">Password protected</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Categories</p>
                <p className="text-2xl font-black text-blue-600">{categories.length - 1}</p>
                <p className="text-blue-500 text-sm font-semibold">Document types</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Storage Usage Progress */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800">Storage Usage</h3>
            <div className="text-right">
              <p className="text-sm text-gray-500">Used Space</p>
              <p className="text-lg font-bold text-gray-800">{totalSizeMB} MB / {storageLimit} MB</p>
            </div>
          </div>
          <div className="w-full h-4 bg-gray-200 rounded-full mb-2">
            <div
              className={`h-4 rounded-full transition-all duration-300 ${
                storageUsagePercent > 90 ? "bg-red-500" : storageUsagePercent > 70 ? "bg-yellow-500" : "bg-blue-500"
              }`}
              style={{ width: `${Math.min(storageUsagePercent, 100)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>0%</span>
            <span>{storageUsagePercent.toFixed(1)}% used</span>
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
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-sm text-gray-600">
              {filteredDocuments.length} of {documents.length} documents
            </div>
          </div>
        </div>

  
        <div
          className={`bg-white rounded-2xl p-8 shadow-sm mb-6 border-2 border-dashed transition-all duration-200 ${
            dragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-blue-50"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="text-center">
            <UploadIcon className={`mx-auto mb-4 ${dragOver ? "text-blue-600" : "text-gray-400"}`} size={48} />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {dragOver ? "Drop files here" : "Drag & drop files here"}
            </h3>
            <p className="text-gray-500 mb-4">
              or{" "}
              <button
                onClick={() => setShowUploadModal(true)}
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                browse to upload
              </button>
            </p>
            <p className="text-xs text-gray-400">
              Supported formats: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (Max 10MB)
            </p>
          </div>
        </div>


        {filteredDocuments.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDocuments.map((doc) => (
                <div
                  key={doc._id}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-shrink-0">{generateThumbnail(doc)}</div>
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          viewDocument(doc);
                        }}
                        className="p-1 text-gray-400 hover:text-blue-600 rounded transition-colors"
                        title="View Document"
                      >
                        <EyeIcon size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          downloadDocument(doc);
                        }}
                        className="p-1 text-gray-400 hover:text-green-600 rounded transition-colors"
                        title="Download Document"
                      >
                        <DownloadIcon size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteDocument(doc._id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
                        title="Delete Document"
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-800 truncate">{doc.name}</h4>
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getFileTypeColor(getFileType(doc))}`}>
                        {getFileType(doc).toUpperCase()}
                      </span>
                      {doc.isSecure && <span className="text-xs text-green-600">🔒 Secure</span>}
                    </div>
                    <p className="text-sm text-gray-600">{doc.category}</p>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{doc.size}</span>
                      <span>{formatDate(doc.uploadDate)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {doc.tags && Array.isArray(doc.tags) && doc.tags.slice(0, 2).map((tag, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          #{tag}
                        </span>
                      ))}
                      {doc.tags && Array.isArray(doc.tags) && doc.tags.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{doc.tags.length - 2}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-800">Documents</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {filteredDocuments.map((doc) => (
                  <div key={doc._id} className="p-6 hover:bg-gray-50 transition-colors duration-200 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12">{generateThumbnail(doc)}</div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-3 mb-1">
                            <h4 className="font-semibold text-gray-800 truncate">{doc.name}</h4>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getFileTypeColor(getFileType(doc))}`}>
                              {getFileType(doc).toUpperCase()}
                            </span>
                            {doc.isSecure && (
                              <span className="text-xs text-green-600 flex items-center">🔒 Secure</span>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>{doc.category}</span>
                            <span>•</span>
                            <span>{doc.size}</span>
                            <span>•</span>
                            <span>Uploaded {formatDate(doc.uploadDate)}</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {doc.tags && Array.isArray(doc.tags) && doc.tags.map((tag, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            viewDocument(doc);
                          }}
                          className="p-1 text-gray-400 hover:text-blue-600 rounded transition-colors"
                          title="View Document"
                        >
                          <EyeIcon size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            downloadDocument(doc);
                          }}
                          className="p-1 text-gray-400 hover:text-green-600 rounded transition-colors"
                          title="Download Document"
                        >
                          <DownloadIcon size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            deleteDocument(doc._id);
                          }}
                          className="p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
                          title="Delete Document"
                        >
                          <TrashIcon size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileTextIcon className="text-gray-400" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No documents found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || selectedCategory !== "all"
                ? "Try adjusting your search or filter criteria"
                : "Upload your first document to get started"}
            </p>
            {!searchTerm && selectedCategory === "all" && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors duration-200"
              >
                Upload Your First Document
              </button>
            )}
          </div>
        )}
      </div>

      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Upload Document</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select File</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                  {selectedFile ? (
                    <div className="space-y-2">
                      <div className="text-green-600 text-4xl">📄</div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setUploadForm((prev) => ({ ...prev, file: null, name: "" }));
                        }}
                        className="text-red-600 hover:text-red-700 text-sm underline"
                      >
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <div>
                      <UploadIcon className="mx-auto mb-2 text-gray-400" size={32} />
                      <p className="text-sm text-gray-600 mb-2">Click to browse or drag and drop</p>
                      <input
                        type="file"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="file-upload"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                      />
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                      >
                        Choose File
                      </label>
                      <p className="text-xs text-gray-400 mt-2">
                        Max size: 10MB. Supports PDF, DOC, XLS, JPG, PNG
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Document Name</label>
                <input
                  type="text"
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter document name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={uploadForm.category}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.filter((cat) => cat !== "all").map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
                <input
                  type="text"
                  value={uploadForm.tags}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, tags: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., important, tax, 2024"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="secure"
                  checked={uploadForm.isSecure}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, isSecure: e.target.checked }))}
                  className="rounded"
                />
                <label htmlFor="secure" className="text-sm text-gray-700">Mark as secure document</label>
              </div>

              {uploadProgress > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFile(null);
                  setUploadForm({
                    name: "",
                    category: "Tax Documents",
                    tags: "",
                    isSecure: false,
                    file: null,
                  });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile}
                className={`flex-1 px-4 py-2 rounded-xl transition-colors duration-200 ${
                  selectedFile
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default DocumentsPage;