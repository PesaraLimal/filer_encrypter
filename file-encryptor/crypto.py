from cryptography.fernet import Fernet
import os

PEZA_ARA_KEY_FILE = "peza_ara.key"
PEZA_ARA_EXT = ".peza"

class PezaAraEncryptor:
    """
    PezaAra Encryption System
    Developed by peza_ara
    Powered by AES-128-CBC (Fernet)
    """

    def __init__(self):
        self.key = self._load_key()
        self._fernet = Fernet(self.key)

    def _generate_key(self):
        key = Fernet.generate_key()
        with open(PEZA_ARA_KEY_FILE, "wb") as f:
            f.write(key)
        print("[PezaAra] New key generated → peza_ara.key")
        return key

    def _load_key(self):
        if not os.path.exists(PEZA_ARA_KEY_FILE):
            print("[PezaAra] No key found. Generating new key...")
            return self._generate_key()
        with open(PEZA_ARA_KEY_FILE, "rb") as f:
            return f.read()

    def encrypt(self, filepath):
        with open(filepath, "rb") as f:
            data = f.read()
        encrypted = self._fernet.encrypt(data)
        output = filepath + PEZA_ARA_EXT
        with open(output, "wb") as f:
            f.write(encrypted)
        print(f"[PezaAra] Encrypted: {filepath} → {output}")
        return output

    def decrypt(self, filepath):
        with open(filepath, "rb") as f:
            data = f.read()
        try:
            decrypted = self._fernet.decrypt(data)
        except Exception:
            raise ValueError("[PezaAra] Decryption failed. Wrong key or corrupted file.")
        output = filepath.replace(PEZA_ARA_EXT, "")
        with open(output, "wb") as f:
            f.write(decrypted)
        print(f"[PezaAra] Decrypted: {filepath} → {output}")
        return output


# Helper functions (app.py වලට)
_encryptor = None

def get_encryptor():
    global _encryptor
    if _encryptor is None:
        _encryptor = PezaAraEncryptor()
    return _encryptor

def encrypt_file(filepath):
    return get_encryptor().encrypt(filepath)

def decrypt_file(filepath):
    return get_encryptor().decrypt(filepath)