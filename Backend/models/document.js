const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  type: { type: String, required: true }, 
  size: { type: String, required: true }, 
  uploadDate: { type: Date, default: Date.now },
  lastModified: { type: Date, default: Date.now },
  tags: { type: [String], default: [] },
  isSecure: { type: Boolean, default: false },
  url: { type: String }, 
  filename: { type: String, required: true }, 
  thumbnail: { type: String }, 
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  

  version: { type: Number, default: 1 },
  status: { 
    type: String, 
    enum: ['active', 'archived', 'deleted'], 
    default: 'active' 
  },
  

  sharedWith: [{ 
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    permissions: { type: String, enum: ['view', 'edit'], default: 'view' },
    sharedDate: { type: Date, default: Date.now }
  }],
  
  extractedText: { type: String },
  

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  modifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true, 
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


DocumentSchema.index({ user: 1, uploadDate: -1 });
DocumentSchema.index({ user: 1, category: 1 });
DocumentSchema.index({ user: 1, type: 1 });
DocumentSchema.index({ user: 1, tags: 1 });
DocumentSchema.index({ user: 1, name: 'text', tags: 'text' }); 


DocumentSchema.virtual('readableSize').get(function() {
  if (this.fileSize) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (this.fileSize === 0) return '0 Byte';
    const i = parseInt(Math.floor(Math.log(this.fileSize) / Math.log(1024)));
    return Math.round(this.fileSize / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }
  return this.size; 
});


DocumentSchema.virtual('extension').get(function() {
  if (this.filename) {
    return this.filename.split('.').pop().toLowerCase();
  }
  return this.type;
});


DocumentSchema.pre('save', function(next) {
  if (this.isModified() && !this.isModified('lastModified')) {
    this.lastModified = new Date();
  }
  next();
});


DocumentSchema.methods.incrementAccess = function() {
  this.accessCount += 1;
  this.lastAccessed = new Date();
  return this.save();
};


DocumentSchema.statics.findByUserPaginated = function(userId, options = {}) {
  const { page = 1, limit = 20, category, type, search } = options;
  const skip = (page - 1) * limit;
  
  let query = { user: userId, status: 'active' };
  
  if (category && category !== 'all') {
    query.category = category;
  }
  
  if (type) {
    query.type = type;
  }
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }
  
  return this.find(query)
    .sort({ uploadDate: -1 })
    .skip(skip)
    .limit(limit)
    .populate('user', 'name email');
};


DocumentSchema.statics.getStorageStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId), status: 'active' } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalSize: { $sum: '$fileSize' }
      }
    }
  ]);
  
  const totalStats = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId), status: 'active' } },
    {
      $group: {
        _id: null,
        totalDocuments: { $sum: 1 },
        totalSize: { $sum: '$fileSize' },
        secureDocuments: { $sum: { $cond: ['$isSecure', 1, 0] } }
      }
    }
  ]);
  
  return {
    byCategory: stats,
    total: totalStats[0] || { totalDocuments: 0, totalSize: 0, secureDocuments: 0 }
  };
};

module.exports = mongoose.model('Document', DocumentSchema);