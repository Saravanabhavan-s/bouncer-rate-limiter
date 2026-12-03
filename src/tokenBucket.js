function tokenBucket({ capacity, refillPerSecond, now = Date.now }) {
  const buckets = new Map();

  return function (req, res, next) {
    const time = now();
    const ip = req.ip;
    let bucket = buckets.get(ip);

    if (!bucket) {
      bucket = { tokens: capacity, last: time };
      buckets.set(ip, bucket);
    }

    const elapsedSeconds = (time - bucket.last) / 1000;
    bucket.tokens = Math.min(
      capacity,
      bucket.tokens + elapsedSeconds * refillPerSecond,
    );
    bucket.last = time;

    if (bucket.tokens < 1) {
      const retryAfter = Math.ceil((1 - bucket.tokens) / refillPerSecond);
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        error: "Too many requests",
        retryAfterSeconds: retryAfter,
      });
    }
    bucket.tokens -= 1;
    next();
  };
}

module.exports = { tokenBucket };
