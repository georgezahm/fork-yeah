"""Encrypt the plan bundle with the shared sign-up code (AES-256-GCM, key from PBKDF2-SHA256).
   python3 tools/lock_plans.py <bundle.json> <code>  ->  data/plans.enc.json
The app normalises the code (lower case, letters and digits only) before deriving the key."""
import sys, os, json, base64, hashlib, re
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
ITER = 310000
src, code = sys.argv[1], sys.argv[2]
norm = re.sub(r'[^a-z0-9]', '', code.lower())
salt, iv = os.urandom(16), os.urandom(12)
key = hashlib.pbkdf2_hmac('sha256', norm.encode(), salt, ITER, 32)
ct = AESGCM(key).encrypt(iv, open(src, 'rb').read(), None)
b = lambda x: base64.b64encode(x).decode()
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'plans.enc.json')
json.dump({'v': 1, 'kdf': 'PBKDF2-SHA256', 'iter': ITER, 'salt': b(salt), 'iv': b(iv), 'ct': b(ct)}, open(out, 'w'))
print('wrote', out, round(os.path.getsize(out) / 1024), 'KB')
