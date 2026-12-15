"use strict";

/**
 * Caché en memoria con TTL y limpieza perezosa.
 * Se usa para lecturas frecuentes (espacios, eventos, resúmenes) y se invalida
 * por prefijo cuando se escribe en la base de datos.
 */
class TtlCache {
  constructor() {
    this.store = new Map();
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      return undefined;
    }
    if (entry.expires < Date.now()) {
      this.store.delete(key);
      this.misses += 1;
      return undefined;
    }
    this.hits += 1;
    return entry.value;
  }

  set(key, value, ttlMs) {
    this.store.set(key, { value, expires: Date.now() + ttlMs });
    if (this.store.size > 500) this.prune();
    return value;
  }

  delete(key) {
    this.store.delete(key);
  }

  /** Invalida todas las entradas cuya clave empiece por el prefijo. */
  invalidate(prefix) {
    for (const key of this.store.keys()) {
      if (!prefix || key.startsWith(prefix)) this.store.delete(key);
    }
  }

  prune() {
    const now = Date.now();
    for (const [key, entry] of this.store) {
      if (entry.expires < now) this.store.delete(key);
    }
  }

  async wrap(key, ttlMs, fn) {
    const cached = this.get(key);
    if (cached !== undefined) return cached;
    const value = await fn();
    if (value !== undefined) this.set(key, value, ttlMs);
    return value;
  }

  stats() {
    return {
      size: this.store.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: this.hits + this.misses ? Number((this.hits / (this.hits + this.misses)).toFixed(3)) : 0,
    };
  }
}

module.exports = { cache: new TtlCache(), TtlCache };
