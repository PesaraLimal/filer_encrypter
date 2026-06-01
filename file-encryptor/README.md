# 🔒 Secure File Encryption Tool

A beginner-friendly file encryption app built with Python. Encrypt and decrypt any file using AES encryption (Fernet/AES-128-CBC).

## Features
- 🔐 AES-128 encryption via Python `cryptography` library (Fernet)
- 🖥️ Clean drag & drop GUI built with CustomTkinter
- 🔑 Auto-generates and stores your encryption key
- 📁 Works with any file type (images, documents, videos, etc.)
- ✅ Simple one-click encrypt / decrypt

## Installation

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/file-encryptor.git
cd file-encryptor

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate     # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the app
python app.py
```

## Usage
1. Click **Encrypt a File** — select any file — a `.enc` version is created
2. Click **Decrypt a File** — select the `.enc` file — original is restored

## ⚠️ Important
- Keep your `secret.key` file safe and backed up
- Without `secret.key`, encrypted files **cannot** be recovered
- Never upload `secret.key` to GitHub (it's in `.gitignore`)

## Tech Stack
| Library | Purpose |
|---|---|
| `cryptography` (Fernet) | AES-128-CBC encryption |
| `pycryptodome` | Low-level crypto primitives |
| `customtkinter` | Modern dark-theme GUI |

## Skills You'll Learn
- Cryptography basics (symmetric encryption, keys)
- Python file I/O
- GUI development with Tkinter
- Virtual environments & dependency management
- Git & GitHub workflow
