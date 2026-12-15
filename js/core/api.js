/* Cliente HTTP compartido. Todas las páginas hablan con /api (Node.js). */
(function (global) {
  "use strict";

  const cache = new Map();
  const inflight = new Map();

  function keyOf(url, options) {
    const method = (options && options.method) || "GET";
    const body = options && options.body ? String(options.body) : "";
    return method + ":" + url + ":" + body;
  }

  function parseResponse(response) {
    const type = response.headers.get("content-type") || "";
    const parsed = type.indexOf("application/json") !== -1
      ? response.json().catch(function () { return null; })
      : response.text();
    return parsed.then(function (data) {
      if (!response.ok) {
        const message = (data && (data.message || data.error)) || "Error HTTP " + response.status;
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
      }
      return data;
    });
  }

  function request(url, options) {
    options = options || {};
    const method = (options.method || "GET").toUpperCase();
    const cacheable = method === "GET" && options.cache !== false;
    const k = keyOf(url, options);
    if (cacheable && cache.has(k)) return Promise.resolve(cache.get(k));
    if (inflight.has(k)) return inflight.get(k);

    const fetchOptions = Object.assign({}, options);
    delete fetchOptions.cache;
    fetchOptions.method = method;
    fetchOptions.credentials = "same-origin";
    fetchOptions.headers = Object.assign({ Accept: "application/json" }, options.headers || {});

    const pending = fetch(url, fetchOptions)
      .then(parseResponse)
      .then(function (data) {
        if (cacheable) cache.set(k, data);
        inflight.delete(k);
        return data;
      })
      .catch(function (error) {
        inflight.delete(k);
        throw error;
      });

    inflight.set(k, pending);
    return pending;
  }

  function get(url, cacheEnabled) {
    return request(url, { method: "GET", cache: cacheEnabled !== false }).then(unwrap);
  }

  function send(method, url, body) {
    const options = { method: method };
    if (body instanceof FormData) {
      options.body = body;
    } else if (body !== undefined && body !== null) {
      options.headers = { "Content-Type": "application/json" };
      options.body = JSON.stringify(body);
    }
    return request(url, options);
  }

  function invalidate(urlPrefix) {
    Array.from(cache.keys()).forEach(function (key) {
      if (!urlPrefix || key.indexOf(urlPrefix) !== -1) cache.delete(key);
    });
  }

  function debounce(fn, wait) {
    let timer;
    return function () {
      const ctx = this;
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait || 300);
    };
  }

  function unwrap(value) {
    return value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "data")
      ? value.data
      : value;
  }

  global.UnivalleAPI = {
    request: request,
    get: get,
    post: function (url, body) { return send("POST", url, body); },
    put: function (url, body) { return send("PUT", url, body); },
    del: function (url) { return send("DELETE", url); },
    invalidate: invalidate,
    debounce: debounce,
    unwrap: unwrap
  };
})(window);
