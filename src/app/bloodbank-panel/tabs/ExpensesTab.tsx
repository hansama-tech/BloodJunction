"use client";

import { usePanelLocale, usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelDialogContent, PanelDialogFooter } from "@/components/custom/bloodbank-panel/PanelDialog";

import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";
import { useBloodBankPanel } from "../BloodBankPanelContext";
import { bearerAuthHeaders } from "@/lib/client-auth";
import {
  Wallet,
  Plus,
  Trash2,
  Calendar,
  IndianRupee,
  Tag,
  AlertCircle
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const EXPENSE_CATEGORIES = [
  "Utilities",
  "Salary",
  "Maintenance",
  "Marketing",
  "Equipment",
  "Other"
];

export function ExpensesTab() {
  const tr = usePanelText();
  const locale = usePanelLocale();
  const panel = useBloodBankPanel();
  const { activeBank, tab } = panel;
  const bankId = activeBank?.id;
  const request = useRef<AbortController | null>(null);
  const mounted = useRef(false);

  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  
  // Dialog State
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Utilities");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [description, setDescription] = useState("");

  const fetchExpenses = useCallback(async () => {
    if (!bankId || !mounted.current) return;
    const headers = bearerAuthHeaders();
    request.current?.abort();
    if (!headers) {
      setExpenses([]);
      setLoading(false);
      setLoadError(true);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    
    setLoading(true);
    setLoadError(false);
    try {
      const res = await axios.get(`/api/bloodbank/${bankId}/expenses`, { headers, signal: controller.signal });
      if (!controller.signal.aborted) setExpenses(res.data?.data || []);
    } catch {
      if (!controller.signal.aborted) {
        setExpenses([]);
        setLoadError(true);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [bankId]);

  useEffect(() => {
    if (tab !== "expenses" || !bankId) return;
    mounted.current = true;
    void fetchExpenses();
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, [tab, bankId, fetchExpenses]);

  const handleSave = async () => {
    if (!bankId || saving) return;
    if (!title.trim() || !amount || !date || !category) {
      toast({ variant: "destructive", title: tr("Please fill all required fields") });
      return;
    }

    const expenseAmount = Number(amount);
    if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
      toast({ variant: "destructive", title: tr("Enter a valid expense amount greater than zero.") });
      return;
    }
    const headers = bearerAuthHeaders();
    if (!headers) return;

    setSaving(true);
    try {
      await axios.post(
        `/api/bloodbank/${bankId}/expenses`,
        { title, category, amount: expenseAmount, date, description },
        { headers }
      );
      toast({ title: tr("Expense saved successfully") });
      setOpen(false);
      
      // Reset form
      setTitle("");
      setAmount("");
      setDescription("");
      setCategory("Utilities");
      
      fetchExpenses();
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      toast({ variant: "destructive", title: tr(typeof message === "string" ? message : "Failed to save expense") });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (expenseId: string) => {
    if (!activeBank?.id || !confirm(tr("Are you sure you want to delete this expense?"))) return;
    
    const headers = bearerAuthHeaders();
    if (!headers) return;

    try {
      await axios.delete(`/api/bloodbank/${activeBank.id}/expenses/${expenseId}`, { headers });
      toast({ title: tr("Expense deleted") });
      fetchExpenses();
    } catch (err) {
      toast({ variant: "destructive", title: tr("Failed to delete expense") });
    }
  };

  const totalExpenses = useMemo(() => {
    return expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  }, [expenses]);

  if (tab !== "expenses") return null;

  return (
    <div className="flex w-full flex-col gap-3">
      {!activeBank ? (
        <p className="text-gray-600">{tr("Please register a blood bank first.")}</p>
      ) : (
        <>
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="flex flex-col justify-center rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-2xl bg-red-100 text-primary">
                  <Wallet className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-500">{tr("Total Expenses")}</h3>
              </div>
              <p className="text-4xl font-black text-gray-900 mt-2 flex items-center">
                <IndianRupee className="h-8 w-8 text-gray-400 mr-1" />
                {totalExpenses.toLocaleString(locale, { maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{tr("Expense Logs")}</h3>
                <p className="text-sm text-gray-500">{tr("Track and manage your blood bank's spending.")}</p>
              </div>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-xl h-11 px-6 font-bold flex items-center gap-2">
                    <Plus className="h-4 w-4" />{" " + tr("Add Expense")}
                  </Button>
                </DialogTrigger>
                <PanelDialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">{tr("Add New Expense")}</DialogTitle>
                    <DialogDescription>
                      {tr("Record a new expense for this branch.")}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-xs font-bold text-gray-600 uppercase">{tr("Title")}</Label>
                      <Input
                        id="title"
                        placeholder={tr("e.g. Electricity Bill")}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="rounded-xl h-12 bg-gray-50/50"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category" className="text-xs font-bold text-gray-600 uppercase">{tr("Category")}</Label>
                        <select
                          id="category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full h-12 rounded-xl border border-gray-200 bg-gray-50/50 px-3 text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {EXPENSE_CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="date" className="text-xs font-bold text-gray-600 uppercase">{tr("Date")}</Label>
                        <Input
                          id="date"
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="rounded-xl h-12 bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="amount" className="text-xs font-bold text-gray-600 uppercase">{tr("Amount (₹)")}</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="rounded-xl h-12 bg-gray-50/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="desc" className="text-xs font-bold text-gray-600 uppercase">{tr("Description (Optional)")}</Label>
                      <Input
                        id="desc"
                        placeholder={tr("Additional notes...")}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="rounded-xl h-12 bg-gray-50/50"
                      />
                    </div>
                  </div>
                  <PanelDialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                      {tr("Cancel")}
                    </Button>
                    <Button onClick={handleSave} disabled={saving} className="rounded-xl">
                      {saving ? tr("Saving...") : tr("Save Expense")}
                    </Button>
                  </PanelDialogFooter>
                </PanelDialogContent>
              </Dialog>
            </div>

            {loading ? (
              <PanelState loading>{tr("Loading expenses…")}</PanelState>
            ) : loadError ? (
              <PanelState retry={fetchExpenses}>{tr("Could not load expenses.")}</PanelState>
            ) : expenses.length === 0 ? (
              <PanelState>{tr("No expenses recorded yet.")}</PanelState>
            ) : (
              <div tabIndex={0} role="region" aria-label={tr("Expense Logs")} className="min-w-0 overflow-x-auto">
                <table className="w-full min-w-[30rem] text-left text-sm">
                  <thead className="bg-gray-50/80 text-gray-500 font-black uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-xl">{tr("Date")}</th>
                      <th className="px-4 py-3">{tr("Title")}</th>
                      <th className="px-4 py-3">{tr("Category")}</th>
                      <th className="px-4 py-3">{tr("Amount")}</th>
                      <th className="px-4 py-3 rounded-tr-xl text-right">{tr("Action")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {expenses.map((expense) => (
                      <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-3 py-2.5 text-gray-600 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          {new Date(expense.date).toLocaleDateString(locale)}
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-bold text-gray-900">{expense.title}</p>
                          {expense.description && (
                            <p className="text-xs text-gray-500 truncate max-w-[200px]">{expense.description}</p>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-black uppercase bg-gray-100 text-gray-600 border border-gray-200">
                            <Tag className="h-3 w-3" />
                            {tr(expense.category)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-bold text-gray-900 flex items-center">
                            ₹{expense.amount.toLocaleString(locale, { maximumFractionDigits: 2 })}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            aria-label={tr("Delete expense")}
                            onClick={() => handleDelete(expense.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
