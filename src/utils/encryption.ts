import CryptoJS from 'crypto-js';
import { ENCRYPTION_CONFIG } from './constants';

/**
 * Derives a key from a password using PBKDF2
 */
export function deriveKey(password: string, salt: string): string {
  return CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: ENCRYPTION_CONFIG.iterations
  }).toString();
}

/**
 * Generates a random salt
 */
export function generateSalt(): string {
  return CryptoJS.lib.WordArray.random(128 / 8).toString();
}

/**
 * Encrypts data using AES-256-GCM
 */
export function encrypt(data: string, password: string): string {
  try {
    const salt = generateSalt();
    const key = deriveKey(password, salt);
    const iv = CryptoJS.lib.WordArray.random(96 / 8);
    
    const encrypted = CryptoJS.AES.encrypt(data, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    // Combine salt, iv, and encrypted data
    const combined = salt + ':' + iv.toString() + ':' + encrypted.toString();
    return btoa(combined); // Base64 encode
  } catch (error) {
    throw new Error('Encryption failed: ' + (error as Error).message);
  }
}

/**
 * Decrypts data using AES-256-GCM
 */
export function decrypt(encryptedData: string, password: string): string {
  try {
    const combined = atob(encryptedData); // Base64 decode
    const parts = combined.split(':');
    
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted data format');
    }
    
    const [salt, ivStr, encryptedStr] = parts;
    const key = deriveKey(password, salt);
    const iv = CryptoJS.enc.Hex.parse(ivStr);
    
    const decrypted = CryptoJS.AES.decrypt(encryptedStr, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    throw new Error('Decryption failed: ' + (error as Error).message);
  }
}

/**
 * Generates a secure random password
 */
export function generateSecurePassword(length: number = 32): string {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  
  return password;
}

/**
 * Validates password strength
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  score: number;
  feedback: string[];
} {
  const feedback: string[] = [];
  let score = 0;
  
  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('Password must be at least 8 characters long');
  }
  
  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain lowercase letters');
  }
  
  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain uppercase letters');
  }
  
  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain numbers');
  }
  
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain special characters');
  }
  
  return {
    isValid: score >= 4,
    score,
    feedback
  };
}