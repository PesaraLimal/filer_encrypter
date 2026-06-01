// PezaAra Web Encryption System Logic
// Powered by browser native Web Crypto API (AES-GCM 256-bit)

// UI Selectors
const tabEncrypt = document.getElementById('tab-encrypt');
const tabDecrypt = document.getElementById('tab-decrypt');
const methodPassword = document.getElementById('method-password');
const methodKeyfile = document.getElementById('method-keyfile');

const sectionPassword = document.getElementById('section-password');
const sectionKeyfile = document.getElementById('section-keyfile');

const inputPassphrase = document.getElementById('input-passphrase');
const btnTogglePassphrase = document.getElementById('btn-toggle-passphrase');

const btnGenerateKey = document.getElementById('btn-generate-key');
const labelKeyfile = document.getElementById('label-keyfile');
const inputKeyfile = document.getElementById('input-keyfile');
const activeKeyStatus = document.getElementById('active-key-status');

const fileDropZone = document.getElementById('file-drop-zone');
const inputFile = document.getElementById('input-file');
const dropIcon = document.getElementById('drop-icon');
const dropTitle = document.getElementById('drop-title');
const selectedFileCard = document.getElementById('selected-file-card');
const selectedFileName = document.getElementById('selected-file-name');
const selectedFileSize = document.getElementById('selected-file-size');
const btnRemoveFile = document.getElementById('btn-remove-file');

const appProgressContainer = document.getElementById('app-progress-container');
const progressStatusText = document.getElementById('progress-status-text');
const progressPercentageText = document.getElementById('progress-percentage-text');
const progressBarFill = document.getElementById('progress-bar-fill');

const btnAction = document.getElementById('btn-action');

const successCard = document.getElementById('success-card');
const successFileName = document.getElementById('success-file-name');
const successFileSize = document.getElementById('success-file-size');
const btnDownload = document.getElementById('btn-download');

// App State Variables
let currentMode = 'encrypt'; // 'encrypt' | 'decrypt'
let keyMethod = 'password'; // 'password' | 'keyfile'
let selectedFile = null;
let loadedKeyData = null;
let processedFileBlob = null;
let processedFileName = '';

// Cryptographic Magic Headers (8 bytes)
const MAGIC_PWD = new TextEncoder().encode("PEZA-PWD");
const MAGIC_KEY = new TextEncoder().encode("PEZA-KEY");

// ----------------------------------------------------
// UI Logic & Tab Management
// ----------------------------------------------------

// Tab Switch Function
function setMode(mode) {
    currentMode = mode;
    successCard.classList.add('hidden');
    processedFileBlob = null;

    if (mode === 'encrypt') {
        tabEncrypt.classList.add('active');
        tabEncrypt.setAttribute('aria-selected', 'true');
        tabDecrypt.classList.remove('active');
        tabDecrypt.setAttribute('aria-selected', 'false');
        btnAction.textContent = '🔐 Encrypt File';
        btnAction.className = 'btn btn-primary btn-block';
        dropIcon.textContent = '📂';
        if (!selectedFile) {
            dropTitle.textContent = 'Drag & drop your file here';
        }
    } else {
        tabDecrypt.classList.add('active');
        tabDecrypt.setAttribute('aria-selected', 'true');
        tabEncrypt.classList.remove('active');
        tabEncrypt.setAttribute('aria-selected', 'false');
        btnAction.textContent = '🔓 Decrypt File';
        btnAction.className = 'btn btn-success btn-block';
        dropIcon.textContent = '🔒';
        if (!selectedFile) {
            dropTitle.textContent = 'Drag & drop .peza file here';
        }
    }
    updateActionBtnState();
}

tabEncrypt.addEventListener('click', () => setMode('encrypt'));
tabDecrypt.addEventListener('click', () => setMode('decrypt'));

// Key Method Switching
methodPassword.addEventListener('change', () => {
    keyMethod = 'password';
    sectionPassword.classList.remove('hidden');
    sectionKeyfile.classList.add('hidden');
});

methodKeyfile.addEventListener('change', () => {
    keyMethod = 'keyfile';
    sectionPassword.classList.add('hidden');
    sectionKeyfile.classList.remove('hidden');
});

// Toggle Passphrase Visibility
btnTogglePassphrase.addEventListener('click', () => {
    if (inputPassphrase.type === 'password') {
        inputPassphrase.type = 'text';
        btnTogglePassphrase.textContent = '🙈';
    } else {
        inputPassphrase.type = 'password';
        btnTogglePassphrase.textContent = '👁️';
    }
});

// ----------------------------------------------------
// File Handling (Drag & Drop)
// ----------------------------------------------------

// Drag & Drop event bindings
['dragenter', 'dragover'].forEach(eventName => {
    fileDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        fileDropZone.classList.add('dragover');
    }, false);
});

['dragleave', 'drop'].forEach(eventName => {
    fileDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        fileDropZone.classList.remove('dragover');
    }, false);
});

fileDropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

fileDropZone.addEventListener('click', (e) => {
    // Prevent triggering browser open if clicking the remove button or child inputs
    if (e.target.id !== 'btn-remove-file' && !selectedFile) {
        inputFile.click();
    }
});

inputFile.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

function handleFileSelect(file) {
    selectedFile = file;
    selectedFileName.textContent = file.name;
    selectedFileSize.textContent = formatBytes(file.size);
    
    selectedFileCard.classList.remove('hidden');
    fileDropZone.classList.add('file-selected');
    successCard.classList.add('hidden');
    processedFileBlob = null;
    
    updateActionBtnState();
}

btnRemoveFile.addEventListener('click', (e) => {
    e.stopPropagation();
    selectedFile = null;
    inputFile.value = '';
    
    selectedFileCard.classList.add('hidden');
    fileDropZone.classList.remove('file-selected');
    successCard.classList.add('hidden');
    processedFileBlob = null;
    
    updateActionBtnState();
});

// Key File upload handling
inputKeyfile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        loadedKeyData = new Uint8Array(evt.target.result);
        if (loadedKeyData.length !== 32) {
            alert("Invalid key file. Key files must be exactly 32 bytes (256-bit).");
            loadedKeyData = null;
            activeKeyStatus.textContent = "No key file selected.";
            labelKeyfile.textContent = "📂 Upload .key File";
        } else {
            activeKeyStatus.textContent = `Active Key: ${file.name}`;
            labelKeyfile.textContent = "✓ Key Uploaded";
        }
        updateActionBtnState();
    };
    reader.readAsArrayBuffer(file);
});

// Generate and Download Key File
btnGenerateKey.addEventListener('click', () => {
    const randomKey = crypto.getRandomValues(new Uint8Array(32));
    loadedKeyData = randomKey;

    // Create a download blob for the key
    const blob = new Blob([randomKey], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    const keyId = Math.floor(1000 + Math.random() * 9000);
    const fileName = `peza_key_${keyId}.key`;
    
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    activeKeyStatus.textContent = `Active Key: Generated (${fileName})`;
    labelKeyfile.textContent = "✓ Key Active";
    updateActionBtnState();
});

// ----------------------------------------------------
// Utility Functions
// ----------------------------------------------------

function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function updateActionBtnState() {
    let isValid = true;
    
    if (!selectedFile) isValid = false;
    
    if (keyMethod === 'password') {
        if (inputPassphrase.value.length < 8) isValid = false;
    } else {
        if (!loadedKeyData) isValid = false;
    }
    
    btnAction.disabled = !isValid;
}

inputPassphrase.addEventListener('input', updateActionBtnState);

// ----------------------------------------------------
// Cryptography Implementation (Web Crypto API)
// ----------------------------------------------------

// Derives a 256-bit AES key from a passphrase and a salt using PBKDF2
async function deriveKeyFromPassphrase(passphrase, salt) {
    const enc = new TextEncoder();
    const passphraseKey = await crypto.subtle.importKey(
        "raw",
        enc.encode(passphrase),
        "PBKDF2",
        false,
        ["deriveKey"]
    );
    
    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: 100000,
            hash: "SHA-256"
        },
        passphraseKey,
        {
            name: "AES-GCM",
            length: 256
        },
        false,
        ["encrypt", "decrypt"]
    );
}

// Imports raw 32-byte array as an AES-GCM Web Crypto Key
async function importRawKey(rawKeyBytes) {
    return crypto.subtle.importKey(
        "raw",
        rawKeyBytes,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

// UI Progress Simulator & Processing Handler
async function processFile() {
    if (!selectedFile) return;

    // Reset Success states
    successCard.classList.add('hidden');
    appProgressContainer.classList.remove('hidden');
    btnAction.disabled = true;

    try {
        updateProgress("Reading file from disk...", 15);

        // Read the file as ArrayBuffer
        const fileData = await readFileAsArrayBuffer(selectedFile);
        
        updateProgress("Preparing cryptographic engines...", 40);
        
        let resultBuffer;

        if (currentMode === 'encrypt') {
            resultBuffer = await encryptData(fileData);
            processedFileName = selectedFile.name + '.peza';
        } else {
            resultBuffer = await decryptData(fileData);
            
            // Strip the .peza extension if it exists
            if (selectedFile.name.endsWith('.peza')) {
                processedFileName = selectedFile.name.slice(0, -5);
            } else {
                processedFileName = 'decrypted_' + selectedFile.name;
            }
        }

        updateProgress("Finalizing compilation...", 90);

        processedFileBlob = new Blob([resultBuffer], { type: 'application/octet-stream' });
        
        // Update Downloader UI card
        successFileName.textContent = processedFileName;
        successFileSize.textContent = formatBytes(processedFileBlob.size);
        
        updateProgress("Complete", 100);
        
        setTimeout(() => {
            appProgressContainer.classList.add('hidden');
            successCard.classList.remove('hidden');
            btnAction.disabled = false;
        }, 600);

    } catch (error) {
        console.error(error);
        alert(`Error: ${error.message}`);
        appProgressContainer.classList.add('hidden');
        btnAction.disabled = false;
    }
}

// Wrap FileReader in a Promise
function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onprogress = (event) => {
            if (event.lengthComputable) {
                const percent = Math.round((event.loaded / event.total) * 20) + 15; // Maps file reading to 15% - 35% progress
                updateProgress("Reading file contents...", percent);
            }
        };
        
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read the input file."));
        reader.readAsArrayBuffer(file);
    });
}

function updateProgress(message, percentage) {
    progressStatusText.textContent = message;
    progressPercentageText.textContent = `${percentage}%`;
    progressBarFill.style.width = `${percentage}%`;
}

// ----------------------------------------------------
// Encryption Algorithm
// ----------------------------------------------------
async function encryptData(arrayBuffer) {
    const rawData = new Uint8Array(arrayBuffer);
    const iv = crypto.getRandomValues(new Uint8Array(12)); // 12-byte IV for GCM
    
    let key;
    let header;
    let salt = new Uint8Array(0);

    if (keyMethod === 'password') {
        const passphrase = inputPassphrase.value;
        salt = crypto.getRandomValues(new Uint8Array(16)); // 16-byte random salt
        key = await deriveKeyFromPassphrase(passphrase, salt);
        header = MAGIC_PWD;
    } else {
        key = await importRawKey(loadedKeyData);
        header = MAGIC_KEY;
    }

    updateProgress("Calculating cryptographic hash...", 70);

    const ciphertext = await crypto.subtle.encrypt(
        {
            name: "AES-GCM",
            iv: iv
        },
        key,
        rawData
    );

    const ciphertextBytes = new Uint8Array(ciphertext);

    // Build the output byte array structure:
    // PWD: MAGIC (8B) + SALT (16B) + IV (12B) + CIPHERTEXT
    // KEY: MAGIC (8B) + IV (12B) + CIPHERTEXT
    const totalLength = header.length + salt.length + iv.length + ciphertextBytes.length;
    const outputBuffer = new Uint8Array(totalLength);
    
    let offset = 0;
    outputBuffer.set(header, offset);
    offset += header.length;
    
    if (salt.length > 0) {
        outputBuffer.set(salt, offset);
        offset += salt.length;
    }
    
    outputBuffer.set(iv, offset);
    offset += iv.length;
    
    outputBuffer.set(ciphertextBytes, offset);

    return outputBuffer.buffer;
}

// ----------------------------------------------------
// Decryption Algorithm
// ----------------------------------------------------
async function decryptData(arrayBuffer) {
    const fullData = new Uint8Array(arrayBuffer);
    
    if (fullData.length < 28) {
        throw new Error("File is too small to be a valid PezaAra encrypted file.");
    }

    // Verify magic headers
    const fileHeader = fullData.slice(0, 8);
    const isPwdMethod = arrayBufferEquals(fileHeader, MAGIC_PWD);
    const isKeyMethod = arrayBufferEquals(fileHeader, MAGIC_KEY);

    if (!isPwdMethod && !isKeyMethod) {
        throw new Error("File structure is not recognized. Make sure it is an authentic .peza file.");
    }

    let key;
    let iv;
    let ciphertextBytes;

    if (isPwdMethod) {
        if (keyMethod !== 'password') {
            throw new Error("This file was encrypted with a passphrase. Please toggle to 'Use Passphrase' mode.");
        }
        
        const passphrase = inputPassphrase.value;
        if (!passphrase) {
            throw new Error("Please enter your passphrase to decrypt.");
        }

        const salt = fullData.slice(8, 24);
        iv = fullData.slice(24, 36);
        ciphertextBytes = fullData.slice(36);

        key = await deriveKeyFromPassphrase(passphrase, salt);
    } else {
        if (keyMethod !== 'keyfile') {
            throw new Error("This file was encrypted using a key file. Please toggle to 'Use Generated Key' mode and upload your .key file.");
        }
        if (!loadedKeyData) {
            throw new Error("Please upload the correct .key file to proceed.");
        }

        iv = fullData.slice(8, 20);
        ciphertextBytes = fullData.slice(20);

        key = await importRawKey(loadedKeyData);
    }

    updateProgress("Validating integrity checksum...", 70);

    try {
        const decrypted = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: iv
            },
            key,
            ciphertextBytes
        );
        return decrypted;
    } catch (e) {
        throw new Error("Decryption failed. The password/key is incorrect or the file is corrupted.");
    }
}

// Helper to compare Uint8Arrays
function arrayBufferEquals(buf1, buf2) {
    if (buf1.byteLength !== buf2.byteLength) return false;
    for (let i = 0; i < buf1.byteLength; i++) {
        if (buf1[i] !== buf2[i]) return false;
    }
    return true;
}

// Trigger Encryption or Decryption on Click
btnAction.addEventListener('click', processFile);

// Trigger file download
btnDownload.addEventListener('click', () => {
    if (!processedFileBlob) return;
    
    const url = URL.createObjectURL(processedFileBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = processedFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});
