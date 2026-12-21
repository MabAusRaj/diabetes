"""Descriptive statistics only. Input: [timestamp_ms, mmol/L] pairs."""
import json
import sys
import time
from statistics import fmean

now = time.time() * 1000
values = [v for t, v in json.load(sys.stdin)
          if now - 86400000 <= t <= now + 60000 and 0 < v <= 60]
print(json.dumps(dict(count=len(values), avg=round(fmean(values), 1),
                      inside=round(100 * sum(3.9 <= v <= 10 for v in values) / len(values)))
                 if values else None))
