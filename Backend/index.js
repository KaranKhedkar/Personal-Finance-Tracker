const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://localhost:27017/finance-tracker');


//Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/documents', require('./routes/document'));
app.use('/api/budgets', require('./routes/budgets'));
app.use("/api/transactions", require("./routes/transactions"));
app.use('/api/profile', require('./routes/profile'));




app.listen(5000, () => {
  console.log('Server running on port 5000');
});
