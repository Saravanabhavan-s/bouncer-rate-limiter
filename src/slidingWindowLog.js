function slidingWindowLog({ max, windowMs, now = Date.now }) {
  const logs = new Map();
  return function (req, res, next) {
    const time = now();
    const ip = req.ip;
    let log = logs.get(ip);
    if (!log) {
      log = [];
      logs.set(ip, log);
    }
    while (log.length > 0 && log[0] <= time - windowMs) {
      log.shift();
    }
    if (log.length >= max) {
      const retryAfter = Math.ceil((log[0] + windowMs - time) / 1000);
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        error: "Too many requests",
        retryAfterSeconds: retryAfter,
      });
    }
    log.push(time);
    next();
  };
}

module.exports = { slidingWindowLog };
