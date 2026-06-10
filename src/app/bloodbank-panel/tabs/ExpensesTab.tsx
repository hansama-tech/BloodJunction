"use client";

import React, { useEffect, useState, useMemo } from "react";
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
  DialogContent,
  DialogDescription,
  DialogFooter,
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
  const panel = useBloodBankPanel();
  const { activeBank, tab } = panel;

  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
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

  const fetchExpenses = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    
    setLoading(true);
    try {
      const res = await axios.get(`/api/bloodbank/${activeBank.id}/expenses`, { headers });
      setExpenses(res.data?.data || []);
    } catch (err) {
      toast({ variant: "destructive", title: "Failed to fetch expenses" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "expenses" && activeBank?.id) {
      fetchExpenses();
    }
  }, [tab, activeBank?.id]);

  const handleSave = async () => {
    if (!activeBank?.id) return;
    if (!title || !amount || !date || !category) {
      toast({ variant: "destructive", title: "Please fill all required fields" });
      return;
    }

    const headers = bearerAuthHeaders();
    if (!headers) return;

    setSaving(true);
    try {
      await axios.post(
        `/api/bloodbank/${activeBank.id}/expenses`,
        { title, category, amount, date, description },
        { headers }
      );
      toast({ title: "Expense saved successfully" });
      setOpen(false);
      
      // Reset form
      setTitle("");
      setAmount("");
      setDescription("");
      setCategory("Utilities");
      
      fetchExpenses();
    } catch (err) {
      toast({ variant: "destructive", title: "Failed to save expense" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (expenseId: string) => {
    if (!activeBank?.id || !confirm("Are you sure you want to delete this expense?")) return;
    
    const headers = bearerAuthHeaders();
    if (!headers) return;

    try {
      await axios.delete(`/api/bloodbank/${activeBank.id}/expenses/${expenseId}`, { headers });
      toast({ title: "Expense deleted" });
      fetchExpenses();
    } catch (err) {
      toast({ variant: "destructive", title: "Failed to delete expense" });
    }
  };

  const totalExpenses = useMemo(() => {
    return expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  }, [expenses]);

  if (tab !== "expenses") return null;

  return (
    <div className="w-full animate-in fade-in duration-500 flex flex-col gap-6">
      {!activeBank ? (
        <p className="text-gray-600">Please register a blood bank first.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-[2rem] border border-red-100 bg-gradient-to-br from-red-50 to-white p-6 shadow-sm flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-2xl bg-red-100 text-primary">
                  <Wallet className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-500">Total Expenses</h3>
              </div>
              <p className="text-4xl font-black text-gray-900 mt-2 flex items-center">
                <IndianRupee className="h-8 w-8 text-gray-400 mr-1" />
                {totalExpenses.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 p-6 soft-shadow flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Expense Logs</h3>
                <p className="text-sm text-gray-500">Track and manage your blood bank&apos;s spending.</p>
              </div>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-xl h-11 px-6 font-bold flex items-center gap-2">
                    <Plus className="h-4 w-4" /> Add Expense
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] sm:rounded-[2rem]">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Add New Expense</DialogTitle>
                    <DialogDescription>
                      Record a new expense for this branch.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-xs font-bold text-gray-600 uppercase">Title</Label>
                      <Input
                        id="title"
                        placeholder="e.g. Electricity Bill"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="rounded-xl h-12 bg-gray-50/50"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category" className="text-xs font-bold text-gray-600 uppercase">Category</Label>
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
                        <Label htmlFor="date" className="text-xs font-bold text-gray-600 uppercase">Date</Label>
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
                      <Label htmlFor="amount" className="text-xs font-bold text-gray-600 uppercase">Amount (₹)</Label>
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
                      <Label htmlFor="desc" className="text-xs font-bold text-gray-600 uppercase">Description (Optional)</Label>
                      <Input
                        id="desc"
                        placeholder="Additional notes..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="rounded-xl h-12 bg-gray-50/50"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                      Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving} className="rounded-xl">
                      {saving ? "Saving..." : "Save Expense"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {loading ? (
              <div className="py-10 flex justify-center text-gray-400">Loading expenses...</div>
            ) : expenses.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-gray-400 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                <AlertCircle className="h-10 w-10 mb-2 opacity-50" />
                <p className="font-semibold">No expenses recorded yet.</p>
                <p className="text-sm">Click &quot;Add Expense&quot; to start tracking.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50/80 text-gray-500 font-black uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-xl">Date</th>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3 rounded-tr-xl text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {expenses.map((expense) => (
                      <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="px-4 py-4 text-gray-600 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          {new Date(expense.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-bold text-gray-900">{expense.title}</p>
                          {expense.description && (
                            <p className="text-xs text-gray-500 truncate max-w-[200px]">{expense.description}</p>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-black uppercase bg-gray-100 text-gray-600 border border-gray-200">
                            <Tag className="h-3 w-3" />
                            {expense.category}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-bold text-gray-900 flex items-center">
                            ₹{expense.amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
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
