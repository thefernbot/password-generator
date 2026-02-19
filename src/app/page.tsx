"use client";

import { useState, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  RefreshCw,
  Copy,
  Check,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Plus,
  Trash2,
  Lock,
} from "lucide-react";

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";
const SIMILAR = "lI1O0";

interface PasswordEntry {
  id: string;
  password: string;
  timestamp: Date;
}

function calculateEntropy(length: number, charsetSize: number): number {
  if (charsetSize === 0) return 0;
  return length * Math.log2(charsetSize);
}

function getStrengthLabel(entropy: number): {
  label: string;
  color: string;
  icon: typeof Shield;
  percentage: number;
} {
  if (entropy < 28) {
    return {
      label: "Very Weak",
      color: "bg-red-500",
      icon: ShieldAlert,
      percentage: 15,
    };
  }
  if (entropy < 36) {
    return {
      label: "Weak",
      color: "bg-orange-500",
      icon: ShieldAlert,
      percentage: 30,
    };
  }
  if (entropy < 60) {
    return {
      label: "Fair",
      color: "bg-yellow-500",
      icon: Shield,
      percentage: 50,
    };
  }
  if (entropy < 80) {
    return {
      label: "Strong",
      color: "bg-green-500",
      icon: ShieldCheck,
      percentage: 75,
    };
  }
  return {
    label: "Very Strong",
    color: "bg-emerald-500",
    icon: ShieldCheck,
    percentage: 100,
  };
}

function generatePassword(
  length: number,
  useLowercase: boolean,
  useUppercase: boolean,
  useNumbers: boolean,
  useSymbols: boolean,
  excludeSimilar: boolean
): string {
  let charset = "";
  if (useLowercase) charset += LOWERCASE;
  if (useUppercase) charset += UPPERCASE;
  if (useNumbers) charset += NUMBERS;
  if (useSymbols) charset += SYMBOLS;

  if (excludeSimilar) {
    charset = charset
      .split("")
      .filter((c) => !SIMILAR.includes(c))
      .join("");
  }

  if (charset.length === 0) return "";

  let password = "";
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length];
  }
  return password;
}

export default function PasswordGenerator() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [useLowercase, setUseLowercase] = useState(true);
  const [useUppercase, setUseUppercase] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<PasswordEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const charsetSize = (() => {
    let size = 0;
    let lower = LOWERCASE;
    let upper = UPPERCASE;
    let numbers = NUMBERS;

    if (excludeSimilar) {
      lower = lower.replace(/[lI1O0]/g, "");
      upper = upper.replace(/[lI1O0]/g, "");
      numbers = numbers.replace(/[lI1O0]/g, "");
    }

    if (useLowercase) size += lower.length;
    if (useUppercase) size += upper.length;
    if (useNumbers) size += numbers.length;
    if (useSymbols) size += SYMBOLS.length;
    return size;
  })();

  const entropy = calculateEntropy(length, charsetSize);
  const strength = getStrengthLabel(entropy);
  const StrengthIcon = strength.icon;

  const generate = useCallback(() => {
    const newPassword = generatePassword(
      length,
      useLowercase,
      useUppercase,
      useNumbers,
      useSymbols,
      excludeSimilar
    );
    setPassword(newPassword);
    setCopied(false);
  }, [length, useLowercase, useUppercase, useNumbers, useSymbols, excludeSimilar]);

  useEffect(() => {
    generate();
  }, [generate]);

  const copyToClipboard = async (text: string, id?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (id) {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      } else {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const addToHistory = () => {
    if (!password) return;
    const entry: PasswordEntry = {
      id: crypto.randomUUID(),
      password,
      timestamp: new Date(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 10));
    generate();
  };

  const removeFromHistory = (id: string) => {
    setHistory((prev) => prev.filter((entry) => entry.id !== id));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const hasOptions = useLowercase || useUppercase || useNumbers || useSymbols;

  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Lock className="h-8 w-8" />
            <h1 className="text-3xl font-bold tracking-tight">Password Generator</h1>
          </div>
          <p className="text-muted-foreground">
            Generate secure, cryptographically random passwords
          </p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-6">
            {/* Generated Password Display */}
            <div className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={password}
                  readOnly
                  className="font-mono text-lg tracking-wide"
                  placeholder={hasOptions ? "Click generate" : "Select at least one character type"}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyToClipboard(password)}
                  disabled={!password}
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={generate}
                  disabled={!hasOptions}
                  title="Generate new password"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>

              {/* Strength Indicator */}
              {hasOptions && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <StrengthIcon className="h-4 w-4" />
                      <span className="font-medium">{strength.label}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {entropy.toFixed(0)} bits of entropy
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${strength.percentage}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Length Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Password Length</Label>
                <span className="text-sm font-mono bg-muted px-2 py-1 rounded">
                  {length}
                </span>
              </div>
              <Slider
                value={[length]}
                onValueChange={([value]) => setLength(value)}
                min={4}
                max={64}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>4</span>
                <span>64</span>
              </div>
            </div>

            {/* Character Options */}
            <div className="space-y-3">
              <Label>Character Types</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="lowercase" className="font-normal cursor-pointer">
                    Lowercase (a-z)
                  </Label>
                  <Switch
                    id="lowercase"
                    checked={useLowercase}
                    onCheckedChange={setUseLowercase}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="uppercase" className="font-normal cursor-pointer">
                    Uppercase (A-Z)
                  </Label>
                  <Switch
                    id="uppercase"
                    checked={useUppercase}
                    onCheckedChange={setUseUppercase}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="numbers" className="font-normal cursor-pointer">
                    Numbers (0-9)
                  </Label>
                  <Switch
                    id="numbers"
                    checked={useNumbers}
                    onCheckedChange={setUseNumbers}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="symbols" className="font-normal cursor-pointer">
                    Symbols (!@#$...)
                  </Label>
                  <Switch
                    id="symbols"
                    checked={useSymbols}
                    onCheckedChange={setUseSymbols}
                  />
                </div>
              </div>
            </div>

            {/* Additional Options */}
            <div className="flex items-center justify-between border-t pt-4">
              <Label htmlFor="exclude-similar" className="font-normal cursor-pointer">
                Exclude similar characters (l, I, 1, O, 0)
              </Label>
              <Switch
                id="exclude-similar"
                checked={excludeSimilar}
                onCheckedChange={setExcludeSimilar}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <Button onClick={addToHistory} disabled={!password} className="flex-1">
                <Plus className="h-4 w-4 mr-2" />
                Add to List & Generate New
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Password History */}
        {history.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Generated Passwords</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearHistory}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-2 p-2 bg-muted/50 rounded-md group"
                >
                  <code className="flex-1 font-mono text-sm truncate">
                    {entry.password}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyToClipboard(entry.password, entry.id)}
                  >
                    {copiedId === entry.id ? (
                      <Check className="h-3 w-3 text-green-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeFromHistory(entry.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 text-sm">
              <div>
                <h3 className="font-medium mb-1">About Password Entropy</h3>
                <p className="text-muted-foreground">
                  Entropy measures password unpredictability in bits. Higher entropy means
                  more possible combinations and better security against brute-force attacks.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-muted-foreground">
                <div>
                  <p className="font-medium text-foreground">Strength Guidelines</p>
                  <ul className="mt-1 space-y-1">
                    <li>&lt;28 bits: Very weak</li>
                    <li>28-35 bits: Weak</li>
                    <li>36-59 bits: Fair</li>
                    <li>60-79 bits: Strong</li>
                    <li>80+ bits: Very strong</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-foreground">Character Set Sizes</p>
                  <ul className="mt-1 space-y-1">
                    <li>Lowercase: 26 chars</li>
                    <li>Uppercase: 26 chars</li>
                    <li>Numbers: 10 chars</li>
                    <li>Symbols: 26 chars</li>
                    <li>All combined: 88 chars</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Passwords are generated locally using the Web Crypto API. Nothing is stored or transmitted.
        </p>
      </div>
    </main>
  );
}
