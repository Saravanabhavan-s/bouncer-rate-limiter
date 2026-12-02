function fixedWindow({ max, windowMs, now = Date.now }) {
  const counters = new Map();

  return function (req, res, next) {
    const time = now();
    const window = Math.floor(time / windowMs);
    const ip = req.ip;

    let entry = counters.get(ip);

    if (!entry || entry.window !== window) {
      entry = { window: window, count: 0 };
      counters.set(ip, entry);
    }
    entry.count++;

    if (entry.count > max) {
      const retryAFter = Math.ceil(((window + 1) * windowMs - time) / 1000);
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        error: "Too many requests",
        retryAfterSeconds: retryAfter,
      });
      next();
    }
  };
}

module.exports = { fixedWindow };
