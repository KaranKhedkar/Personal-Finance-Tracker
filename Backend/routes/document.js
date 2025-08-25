const express = require('express');
const router = express.Router();
const Document = require('../models/document');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const pdf = require('pdf-thumbnail');
const auth = require('../middleware/auth');


const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, 
  fileFilter: function (req, file, cb) {
    const allowedTypes = /pdf|doc|docx|xls|xlsx|jpg|jpeg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    

    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp'
    ];
    
    const mimetype = allowedMimes.includes(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed types: PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, PNG, GIF, WEBP`));
    }
  }
});

const getReadableFileSize = (bytes) => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Byte';
  const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

const getFileType = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  const typeMap = {
    '.pdf': 'pdf',
    '.doc': 'word',
    '.docx': 'word',
    '.xls': 'excel',
    '.xlsx': 'excel',
    '.jpg': 'image',
    '.jpeg': 'image',
    '.png': 'image',
    '.gif': 'image',
    '.webp': 'image'
  };
  return typeMap[ext] || 'unknown';
};

router.get('/', auth, async (req, res) => {
  try {
    const documents = await Document.find({ user: req.user.id })
      .sort({ uploadDate: -1 }); 
    res.json(documents);
  } catch (err) {
    console.error('Error fetching documents:', err);
    res.status(500).json({ message: 'Failed to fetch documents', error: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }
    res.json(doc);
  } catch (err) {
    console.error('Error fetching document:', err);
    res.status(500).json({ message: 'Failed to fetch document', error: err.message });
  }
});


router.get('/file/:filename', auth, async (req, res) => {
  try {
  
    const doc = await Document.findOne({ 
      $or: [
        { filename: req.params.filename },
        { thumbnail: req.params.filename }
      ],
      user: req.user.id 
    });
    
    if (!doc) {
      return res.status(404).json({ message: 'File not found or access denied' });
    }

    const filePath = path.join(__dirname, '../uploads', req.params.filename);
    

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    const stats = fs.statSync(filePath);
    const ext = path.extname(req.params.filename).toLowerCase();

    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
      res.set({
        'Content-Type': `image/${ext.substring(1) === 'jpg' ? 'jpeg' : ext.substring(1)}`,
        'Content-Length': stats.size,
        'Cache-Control': 'public, max-age=31536000', 
      });
    } else if (ext === '.pdf') {
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Length': stats.size,
        'Content-Disposition': `inline; filename="${doc.name || req.params.filename}"`,
      });
    } else {
      res.set({
        'Content-Type': 'application/octet-stream',
        'Content-Length': stats.size,
        'Content-Disposition': `attachment; filename="${doc.name || req.params.filename}"`,
      });
    }

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
    
  } catch (err) {
    console.error('Error serving file:', err);
    res.status(500).json({ message: 'Error serving file', error: err.message });
  }
});

router.get('/view/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const filePath = path.join(__dirname, '../uploads', doc.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    const ext = path.extname(doc.filename).toLowerCase();
    if (ext === '.pdf') {
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${doc.name}"`,
      });
    } else if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
      res.set({
        'Content-Type': `image/${ext.substring(1) === 'jpg' ? 'jpeg' : ext.substring(1)}`,
      });
    }

    res.sendFile(path.resolve(filePath));
  } catch (err) {
    console.error('Error viewing document:', err);
    res.status(500).json({ message: 'Error viewing document', error: err.message });
  }
});

router.get('/download/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const filePath = path.join(__dirname, '../uploads', doc.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    res.set({
      'Content-Disposition': `attachment; filename="${doc.name}"`,
      'Content-Type': 'application/octet-stream',
    });

    res.download(filePath, doc.name, (err) => {
      if (err) {
        console.error('Download error:', err);
        if (!res.headersSent) {
          res.status(500).json({ message: 'Download failed', error: err.message });
        }
      }
    });
  } catch (err) {
    console.error('Error downloading document:', err);
    res.status(500).json({ message: 'Download failed', error: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const newDoc = new Document({ 
      ...req.body, 
      user: req.user.id,
      uploadDate: new Date()
    });
    const savedDoc = await newDoc.save();
    res.status(201).json(savedDoc);
  } catch (err) {
    console.error('Error creating document:', err);
    res.status(400).json({ message: 'Failed to create document', error: err.message });
  }
});


router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const { name, category, tags, isSecure } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    console.log('File uploaded:', file.originalname, 'Size:', file.size, 'Type:', file.mimetype);

    let thumbnailFilename = null;
    const fileType = getFileType(file.originalname);

   
    if (file.mimetype.startsWith('image/')) {
      thumbnailFilename = `thumb_${Date.now()}_${path.parse(file.filename).name}.jpg`;
      const thumbnailPath = path.join(__dirname, '../uploads', thumbnailFilename);
      
      try {
        await sharp(file.path)
          .resize(200, 200, { 
            fit: 'cover', 
            position: 'center',
            background: { r: 255, g: 255, b: 255, alpha: 1 }
          })
          .jpeg({ quality: 80 })
          .toFile(thumbnailPath);
        
        console.log('Image thumbnail generated:', thumbnailFilename);
      } catch (err) {
        console.error('Failed to generate image thumbnail:', err);
        thumbnailFilename = null;
      }
    }

  
    if (file.mimetype === 'application/pdf') {
      thumbnailFilename = `thumb_${Date.now()}_${path.parse(file.filename).name}.jpg`;
      const thumbnailPath = path.join(__dirname, '../uploads', thumbnailFilename);
      
      try {
        const thumbnail = await pdf(file.path, { 
          compress: { 
            type: 'JPEG', 
            quality: 70 
          },
          width: 200,
          height: 200
        });
        await fs.promises.writeFile(thumbnailPath, thumbnail);
        console.log('PDF thumbnail generated:', thumbnailFilename);
      } catch (err) {
        console.error('Failed to generate PDF thumbnail:', err);
        thumbnailFilename = null;
      }
    }


    const newDoc = new Document({
      name: name || file.originalname,
      category: category || 'Other',
      type: fileType,
      size: getReadableFileSize(file.size),
      tags: tags ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [],
      isSecure: isSecure === 'true' || isSecure === true,
      url: file.path,
      filename: file.filename,
      thumbnail: thumbnailFilename,
      user: req.user.id,
      uploadDate: new Date(),
      originalName: file.originalname,
      mimeType: file.mimetype
    });

    const savedDoc = await newDoc.save();
    console.log('Document saved to database:', savedDoc._id);
    
    res.status(201).json(savedDoc);
  } catch (err) {
    console.error('Error uploading document:', err);
    

    if (req.file && req.file.path) {
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (cleanupErr) {
        console.error('Error cleaning up file:', cleanupErr);
      }
    }
    
    res.status(400).json({ message: 'Upload failed', error: err.message });
  }
});


router.put('/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const allowedUpdates = ['name', 'category', 'tags', 'isSecure'];
    const updates = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        if (key === 'tags' && typeof req.body[key] === 'string') {
          updates[key] = req.body[key].split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
        } else {
          updates[key] = req.body[key];
        }
      }
    });

    const updatedDoc = await Document.findByIdAndUpdate(
      req.params.id, 
      updates, 
      { new: true, runValidators: true }
    );

    res.json(updatedDoc);
  } catch (err) {
    console.error('Error updating document:', err);
    res.status(400).json({ message: 'Update failed', error: err.message });
  }
});


router.delete('/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }


    if (doc.filename) {
      const filePath = path.join(__dirname, '../uploads', doc.filename);
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log('File deleted:', doc.filename);
        }
      } catch (err) {
        console.error('Error deleting file:', err);
      }
    }


    if (doc.thumbnail) {
      const thumbnailPath = path.join(__dirname, '../uploads', doc.thumbnail);
      try {
        if (fs.existsSync(thumbnailPath)) {
          fs.unlinkSync(thumbnailPath);
          console.log('Thumbnail deleted:', doc.thumbnail);
        }
      } catch (err) {
        console.error('Error deleting thumbnail:', err);
      }
    }


    await Document.findByIdAndDelete(req.params.id);
    console.log('Document deleted from database:', req.params.id);
    
    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error('Error deleting document:', err);
    res.status(500).json({ message: 'Delete failed', error: err.message });
  }
});


router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
    }
  }
  if (error.message) {
    return res.status(400).json({ message: error.message });
  }
  next(error);
});

module.exports = router;