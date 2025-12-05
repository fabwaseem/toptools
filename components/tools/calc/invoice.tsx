"use client";

import { useState, useMemo, useRef } from "react";
import { FileText, Plus, Trash2, Download, Printer } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export function InvoiceGenerator() {
  const [invoiceNumber, setInvoiceNumber] = useState("INV-001");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [fromName, setFromName] = useState("");
  const [fromAddress, setFromAddress] = useState("");
  const [toName, setToName] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "", quantity: 1, unitPrice: 0 },
  ]);
  const [taxRate, setTaxRate] = useState(0);
  const [notes, setNotes] = useState("");
  const invoiceRef = useRef<HTMLDivElement>(null);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now().toString(), description: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateItem = (
    id: string,
    field: keyof LineItem,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const calculations = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [items, taxRate]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const printInvoice = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Print Button */}
          <div className="flex justify-end print:hidden">
            <Button onClick={printInvoice}>
              <Printer className="h-4 w-4 mr-2" />
              Print Invoice
            </Button>
          </div>

          {/* Invoice Preview */}
          <Card
            ref={invoiceRef}
            className="print:shadow-none print:border-none"
          >
            <CardContent className="p-8">
              {/* Header */}
              <div className="flex justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-primary">INVOICE</h1>
                  <div className="mt-4 space-y-1 print:hidden">
                    <Input
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      className="font-mono"
                      placeholder="INV-001"
                    />
                  </div>
                  <p className="hidden print:block font-mono mt-2">
                    #{invoiceNumber}
                  </p>
                </div>
                <div className="text-right space-y-2 print:hidden">
                  <div>
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Due Date</Label>
                    <Input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="hidden print:block text-right">
                  <p>Date: {invoiceDate}</p>
                  <p>Due: {dueDate}</p>
                </div>
              </div>

              {/* From / To */}
              <div className="grid gap-8 md:grid-cols-2 mb-8">
                <div className="print:hidden">
                  <Label>From</Label>
                  <Input
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Your name/company"
                    className="mt-1 mb-2"
                  />
                  <Textarea
                    value={fromAddress}
                    onChange={(e) => setFromAddress(e.target.value)}
                    placeholder="Your address"
                    rows={3}
                  />
                </div>
                <div className="hidden print:block">
                  <p className="font-semibold">From:</p>
                  <p>{fromName}</p>
                  <p className="whitespace-pre-line">{fromAddress}</p>
                </div>
                <div className="print:hidden">
                  <Label>Bill To</Label>
                  <Input
                    value={toName}
                    onChange={(e) => setToName(e.target.value)}
                    placeholder="Client name/company"
                    className="mt-1 mb-2"
                  />
                  <Textarea
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    placeholder="Client address"
                    rows={3}
                  />
                </div>
                <div className="hidden print:block">
                  <p className="font-semibold">Bill To:</p>
                  <p>{toName}</p>
                  <p className="whitespace-pre-line">{toAddress}</p>
                </div>
              </div>

              {/* Items */}
              <div className="mb-8">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-2">Description</th>
                      <th className="py-2 w-24 text-right">Qty</th>
                      <th className="py-2 w-32 text-right">Price</th>
                      <th className="py-2 w-32 text-right">Total</th>
                      <th className="py-2 w-10 print:hidden"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="py-2 print:hidden">
                          <Input
                            value={item.description}
                            onChange={(e) =>
                              updateItem(item.id, "description", e.target.value)
                            }
                            placeholder="Item description"
                          />
                        </td>
                        <td className="py-2 hidden print:table-cell">
                          {item.description}
                        </td>
                        <td className="py-2 print:hidden">
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(
                                item.id,
                                "quantity",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="text-right"
                          />
                        </td>
                        <td className="py-2 text-right hidden print:table-cell">
                          {item.quantity}
                        </td>
                        <td className="py-2 print:hidden">
                          <Input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateItem(
                                item.id,
                                "unitPrice",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="text-right"
                          />
                        </td>
                        <td className="py-2 text-right hidden print:table-cell">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="py-2 text-right">
                          {formatCurrency(item.quantity * item.unitPrice)}
                        </td>
                        <td className="py-2 print:hidden">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addItem}
                  className="mt-2 print:hidden"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(calculations.subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center print:hidden">
                    <span>Tax:</span>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={taxRate}
                        onChange={(e) =>
                          setTaxRate(parseFloat(e.target.value) || 0)
                        }
                        className="w-16 text-right"
                      />
                      <span>%</span>
                    </div>
                  </div>
                  <div className="hidden print:flex justify-between">
                    <span>Tax ({taxRate}%):</span>
                    <span>{formatCurrency(calculations.tax)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total:</span>
                    <span>{formatCurrency(calculations.total)}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="mt-8 print:hidden">
                <Label>Notes</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Payment terms, thank you message, etc."
                  rows={3}
                  className="mt-1"
                />
              </div>
              {notes && (
                <div className="hidden print:block mt-8">
                  <p className="font-semibold">Notes:</p>
                  <p className="whitespace-pre-line">{notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
          }
          .print\\:table-cell {
            display: table-cell !important;
          }
        }
      `}</style>
    </div>
  );
}
