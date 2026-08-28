// Persistent personal records. localStorage survives reloads; it is scoped to this browser.
const GameRecords = {
  key: 'la-estacion-del-padre.records.v1',
  _data: null,
  _load() {
    if (this._data) return this._data;
    try { this._data = JSON.parse(window.localStorage.getItem(this.key) || '{}'); } catch (_) { this._data = {}; }
    return this._data;
  },
  get(id) { return this._load()[id]; },
  high(id, value) { const data = this._load(); if (typeof data[id] !== 'number' || value > data[id]) { data[id] = value; this._save(); return true; } return false; },
  low(id, value) { const data = this._load(); if (typeof data[id] !== 'number' || value < data[id]) { data[id] = value; this._save(); return true; } return false; },
  _save() { try { window.localStorage.setItem(this.key, JSON.stringify(this._data)); } catch (_) {} },
};
