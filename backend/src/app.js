const express      = require('express');
const cors         = require('cors');
const combinations = require('./routes/combinations');
const suggestions  = require('./routes/suggestions');
const lottery      = require('./routes/lottery');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/combinations', combinations);
app.use('/api/suggestions',  suggestions);
app.use('/api/lottery',      lottery);

module.exports = app;
