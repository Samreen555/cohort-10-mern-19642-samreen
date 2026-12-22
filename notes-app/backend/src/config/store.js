const fs = require('fs');
const path = require('path');

const DEFAULT_FILE = path.join(__dirname, '..', '..', 'data', 'db.json');
const file = () => process.env.DATA_FILE || DEFAULT_FILE;
const empty = () => ({ users: [], notes: [], nextUserId: 1, nextNoteId: 1 });

const load = () => {
  try {
    return JSON.parse(fs.readFileSync(file(), 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return empty();
    throw err;
  }
};

const save = (data) => {
  const target = file();
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(data, null, 2));
};

module.exports = { load, save };
