import customtkinter as ctk
from tkinter import filedialog, messagebox
import os
import shutil
import subprocess
from crypto import encrypt_file, decrypt_file

ctk.set_appearance_mode("dark")
ctk.set_default_color_theme("blue")

class EncryptorApp(ctk.CTk):
    def __init__(self):
        super().__init__()
        self.title("PezaAra Encryption System")
        self.geometry("500x400")
        self.resizable(True, True)
        self.is_fullscreen = False
        self.bind("<F11>", self.toggle_fullscreen)
        self.bind("<Escape>", self.exit_fullscreen)
        self._build_ui()

    def toggle_fullscreen(self, event=None):
        self.is_fullscreen = not self.is_fullscreen
        self.attributes("-fullscreen", self.is_fullscreen)

    def exit_fullscreen(self, event=None):
        self.is_fullscreen = False
        self.attributes("-fullscreen", False)

    def _build_ui(self):
        header = ctk.CTkFrame(self, fg_color="#1a1a2e", corner_radius=0)
        header.pack(fill="x")
        ctk.CTkLabel(
            header,
            text="🔒  PezaAra Encryption System",
            font=ctk.CTkFont(size=20, weight="bold"),
            text_color="#e0e0ff"
        ).pack(pady=20)

        self.drop_frame = ctk.CTkFrame(self, border_width=2, border_color="#3a3a5c", corner_radius=12)
        self.drop_frame.pack(fill="both", expand=True, padx=20, pady=16)

        ctk.CTkLabel(
            self.drop_frame,
            text="📂",
            font=ctk.CTkFont(size=40)
        ).pack(pady=(24, 4))

        ctk.CTkLabel(
            self.drop_frame,
            text="Select a file to encrypt or decrypt",
            font=ctk.CTkFont(size=14),
            text_color="gray"
        ).pack()

        btn_frame = ctk.CTkFrame(self.drop_frame, fg_color="transparent")
        btn_frame.pack(pady=20)

        ctk.CTkButton(
            btn_frame,
            text="🔐  Encrypt a File",
            command=self.encrypt_action,
            width=200, height=40,
            fg_color="#5c5cff", hover_color="#4a4ae0",
            font=ctk.CTkFont(size=13, weight="bold")
        ).grid(row=0, column=0, padx=8)

        ctk.CTkButton(
            btn_frame,
            text="🔓  Decrypt a File",
            command=self.decrypt_action,
            width=200, height=40,
            fg_color="#2a9d8f", hover_color="#21867a",
            font=ctk.CTkFont(size=13, weight="bold")
        ).grid(row=0, column=1, padx=8)

        ctk.CTkButton(
            self,
            text="⛶  Full Screen (F11)",
            command=self.toggle_fullscreen,
            width=160, height=30,
            fg_color="transparent",
            border_width=1,
            border_color="#3a3a5c",
            font=ctk.CTkFont(size=11)
        ).pack(pady=(0, 4))

        self.status_var = ctk.StringVar(value="Ready")
        self.status_label = ctk.CTkLabel(
            self,
            textvariable=self.status_var,
            text_color="gray",
            font=ctk.CTkFont(size=12)
        )
        self.status_label.pack(pady=(0, 16))

    def set_status(self, msg, color="gray"):
        self.status_var.set(msg)
        self.status_label.configure(text_color=color)

    def encrypt_action(self):  # ✅ එකක් විතරයි
        filepath = filedialog.askopenfilename(title="Select file to encrypt")
        if not filepath:
            return
        try:
            out = encrypt_file(filepath)
            filename = os.path.basename(out)
            self.set_status(f"✅  Encrypted → {filename}", "#2a9d8f")
            self._show_save_share_dialog(out)
        except Exception as e:
            self.set_status(f"❌  Error: {e}", "#e74c3c")
            messagebox.showerror("Error", str(e))

    def _show_save_share_dialog(self, filepath):  # ✅ class ඇතුළේ
        dialog = ctk.CTkToplevel(self)
        dialog.title("PezaAra ✅")
        dialog.geometry("400x250")
        dialog.resizable(False, False)
        dialog.grab_set()

        ctk.CTkLabel(
            dialog,
            text="✅  File Encrypted Successfully!",
            font=ctk.CTkFont(size=15, weight="bold"),
            text_color="#2a9d8f"
        ).pack(pady=(24, 4))

        filename = os.path.basename(filepath)
        ctk.CTkLabel(
            dialog,
            text=f"📁  {filename}",
            font=ctk.CTkFont(size=12),
            text_color="gray"
        ).pack(pady=(0, 20))

        btn_frame = ctk.CTkFrame(dialog, fg_color="transparent")
        btn_frame.pack(pady=8)

        def save_action():
            save_path = filedialog.asksaveasfilename(
                title="Save Encrypted File",
                initialfile=filename,
                defaultextension=".peza",
                filetypes=[("PezaAra Encrypted", "*.peza")]
            )
            if save_path:
                shutil.copy2(filepath, save_path)
                dialog.destroy()
                messagebox.showinfo("PezaAra ✅", f"File saved to:\n{save_path}")

        def share_action():
            subprocess.Popen(f'explorer /select,"{os.path.abspath(filepath)}"')
            dialog.destroy()

        ctk.CTkButton(
            btn_frame,
            text="💾  Save",
            command=save_action,
            width=160, height=45,
            fg_color="#5c5cff", hover_color="#4a4ae0",
            font=ctk.CTkFont(size=13, weight="bold")
        ).grid(row=0, column=0, padx=10)

        ctk.CTkButton(
            btn_frame,
            text="📂  Share (Open Folder)",
            command=share_action,
            width=160, height=45,
            fg_color="#2a9d8f", hover_color="#21867a",
            font=ctk.CTkFont(size=13, weight="bold")
        ).grid(row=0, column=1, padx=10)

        ctk.CTkLabel(
            dialog,
            text="⚠️  Keep peza_ara.key safe to decrypt later!",
            font=ctk.CTkFont(size=11),
            text_color="#e74c3c"
        ).pack(pady=(20, 0))

    def decrypt_action(self):
        filepath = filedialog.askopenfilename(
            title="Select .peza file to decrypt",
            filetypes=[("PezaAra Encrypted files", "*.peza"), ("All files", "*.*")]
        )
        if not filepath:
            return
        try:
            out = decrypt_file(filepath)
            filename = os.path.basename(out)
            self.set_status(f"✅  Decrypted → {filename}", "#2a9d8f")
            messagebox.showinfo("PezaAra ✅", f"File decrypted!\n\nRestored as:\n{out}")
        except Exception as e:
            self.set_status(f"❌  Decryption failed", "#e74c3c")
            messagebox.showerror("Error", f"Decryption failed.\n\nMake sure you have the correct peza_ara.key file.\n\n{e}")

if __name__ == "__main__":
    app = EncryptorApp()
    app.mainloop()