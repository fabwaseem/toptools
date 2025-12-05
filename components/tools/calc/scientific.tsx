"use client";

import { useState, useCallback } from "react";
import { Calculator, RotateCcw, Delete, History } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type Operation =
  | "+"
  | "-"
  | "*"
  | "/"
  | "^"
  | "sin"
  | "cos"
  | "tan"
  | "log"
  | "ln"
  | "sqrt"
  | "("
  | ")";

export function ScientificCalculator() {
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<Operation | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState<string[]>([]);

  const inputNumber = useCallback(
    (num: string) => {
      if (waitingForOperand) {
        setDisplay(num);
        setWaitingForOperand(false);
      } else {
        setDisplay(display === "0" ? num : display + num);
      }
    },
    [display, waitingForOperand]
  );

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (display.indexOf(".") === -1) {
      setDisplay(display + ".");
    }
  }, [display, waitingForOperand]);

  const performOperation = useCallback(
    (nextOperation: Operation) => {
      const inputValue = parseFloat(display);

      if (previousValue === null) {
        setPreviousValue(inputValue);
      } else if (operation) {
        const currentValue = previousValue || 0;
        let newValue: number;

        switch (operation) {
          case "+":
            newValue = currentValue + inputValue;
            break;
          case "-":
            newValue = currentValue - inputValue;
            break;
          case "*":
            newValue = currentValue * inputValue;
            break;
          case "/":
            if (inputValue === 0) {
              toast.error("Cannot divide by zero");
              return;
            }
            newValue = currentValue / inputValue;
            break;
          case "^":
            newValue = Math.pow(currentValue, inputValue);
            break;
          default:
            newValue = inputValue;
        }

        setDisplay(String(newValue));
        setPreviousValue(newValue);
        setHistory((prev) => [
          ...prev.slice(-9),
          `${currentValue} ${operation} ${inputValue} = ${newValue}`,
        ]);
      }

      setWaitingForOperand(true);
      setOperation(nextOperation);
    },
    [display, previousValue, operation]
  );

  const performFunction = useCallback(
    (func: string) => {
      const value = parseFloat(display);
      let result: number;

      try {
        switch (func) {
          case "sin":
            result = Math.sin(value * (Math.PI / 180)); // Convert to radians
            break;
          case "cos":
            result = Math.cos(value * (Math.PI / 180));
            break;
          case "tan":
            result = Math.tan(value * (Math.PI / 180));
            break;
          case "log":
            if (value <= 0) {
              toast.error("Logarithm of non-positive number");
              return;
            }
            result = Math.log10(value);
            break;
          case "ln":
            if (value <= 0) {
              toast.error("Logarithm of non-positive number");
              return;
            }
            result = Math.log(value);
            break;
          case "sqrt":
            if (value < 0) {
              toast.error("Square root of negative number");
              return;
            }
            result = Math.sqrt(value);
            break;
          case "1/x":
            if (value === 0) {
              toast.error("Cannot divide by zero");
              return;
            }
            result = 1 / value;
            break;
          case "x²":
            result = value * value;
            break;
          case "x³":
            result = value * value * value;
            break;
          default:
            return;
        }

        setDisplay(String(result));
        setHistory((prev) => [
          ...prev.slice(-9),
          `${func}(${value}) = ${result}`,
        ]);
        setWaitingForOperand(true);
      } catch (error) {
        toast.error("Invalid operation");
      }
    },
    [display]
  );

  const inputConstant = useCallback((constant: string) => {
    if (constant === "π") {
      setDisplay(String(Math.PI));
    } else if (constant === "e") {
      setDisplay(String(Math.E));
    }
    setWaitingForOperand(true);
  }, []);

  const calculate = useCallback(() => {
    const inputValue = parseFloat(display);

    if (previousValue !== null && operation) {
      performOperation(operation);
      setOperation(null);
      setPreviousValue(null);
    }
  }, [display, previousValue, operation, performOperation]);

  const clear = useCallback(() => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  }, []);

  const clearEntry = useCallback(() => {
    setDisplay("0");
  }, []);

  const backspace = useCallback(() => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay("0");
    }
  }, [display]);

  const memoryAdd = useCallback(() => {
    setMemory(memory + parseFloat(display));
    toast.success("Added to memory");
  }, [memory, display]);

  const memorySubtract = useCallback(() => {
    setMemory(memory - parseFloat(display));
    toast.success("Subtracted from memory");
  }, [memory, display]);

  const memoryRecall = useCallback(() => {
    setDisplay(String(memory));
    setWaitingForOperand(true);
  }, [memory]);

  const memoryClear = useCallback(() => {
    setMemory(0);
    toast.success("Memory cleared");
  }, []);

  const formatDisplay = (value: string): string => {
    if (value.length > 12) {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        return num.toExponential(6);
      }
    }
    return value;
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Calculator className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Scientific Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Advanced calculator with scientific functions
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calculator */}
            <div className="lg:col-span-2 space-y-4">
              {/* Display */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        {operation && previousValue !== null && (
                          <span>
                            {previousValue} {operation}
                          </span>
                        )}
                      </div>
                      {memory !== 0 && (
                        <Badge variant="outline">M: {memory.toFixed(2)}</Badge>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-mono font-bold overflow-x-auto">
                        {formatDisplay(display)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Buttons */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-5 gap-2">
                    {/* Row 1: Functions */}
                    <Button
                      onClick={() => performFunction("sin")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      sin
                    </Button>
                    <Button
                      onClick={() => performFunction("cos")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      cos
                    </Button>
                    <Button
                      onClick={() => performFunction("tan")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      tan
                    </Button>
                    <Button
                      onClick={() => performFunction("log")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      log
                    </Button>
                    <Button
                      onClick={() => performFunction("ln")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      ln
                    </Button>

                    {/* Row 2: More Functions */}
                    <Button
                      onClick={() => performFunction("sqrt")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      √
                    </Button>
                    <Button
                      onClick={() => performFunction("x²")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      x²
                    </Button>
                    <Button
                      onClick={() => performFunction("x³")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      x³
                    </Button>
                    <Button
                      onClick={() => performFunction("1/x")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      1/x
                    </Button>
                    <Button
                      onClick={() => inputConstant("π")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      π
                    </Button>

                    {/* Row 3: Memory and Constants */}
                    <Button
                      onClick={memoryAdd}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      M+
                    </Button>
                    <Button
                      onClick={memorySubtract}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      M-
                    </Button>
                    <Button
                      onClick={memoryRecall}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      MR
                    </Button>
                    <Button
                      onClick={memoryClear}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      MC
                    </Button>
                    <Button
                      onClick={() => inputConstant("e")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      e
                    </Button>

                    {/* Row 4: Clear and Operations */}
                    <Button
                      onClick={clear}
                      variant="destructive"
                      size="sm"
                      className="col-span-2"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                    <Button
                      onClick={clearEntry}
                      variant="outline"
                      size="sm"
                    >
                      CE
                    </Button>
                    <Button onClick={backspace} variant="outline" size="sm">
                      <Delete className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => performOperation("/")}
                      variant="outline"
                      size="sm"
                      className="bg-primary/10"
                    >
                      ÷
                    </Button>

                    {/* Row 5: Numbers and Operations */}
                    <Button
                      onClick={() => inputNumber("7")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      7
                    </Button>
                    <Button
                      onClick={() => inputNumber("8")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      8
                    </Button>
                    <Button
                      onClick={() => inputNumber("9")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      9
                    </Button>
                    <Button
                      onClick={() => performOperation("*")}
                      variant="outline"
                      size="sm"
                      className="bg-primary/10"
                    >
                      ×
                    </Button>
                    <Button
                      onClick={() => performOperation("^")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      x^y
                    </Button>

                    {/* Row 6 */}
                    <Button
                      onClick={() => inputNumber("4")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      4
                    </Button>
                    <Button
                      onClick={() => inputNumber("5")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      5
                    </Button>
                    <Button
                      onClick={() => inputNumber("6")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      6
                    </Button>
                    <Button
                      onClick={() => performOperation("-")}
                      variant="outline"
                      size="sm"
                      className="bg-primary/10"
                    >
                      −
                    </Button>
                    <Button
                      onClick={() => performOperation("(")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      (
                    </Button>

                    {/* Row 7 */}
                    <Button
                      onClick={() => inputNumber("1")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      1
                    </Button>
                    <Button
                      onClick={() => inputNumber("2")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      2
                    </Button>
                    <Button
                      onClick={() => inputNumber("3")}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      3
                    </Button>
                    <Button
                      onClick={() => performOperation("+")}
                      variant="outline"
                      size="sm"
                      className="bg-primary/10"
                    >
                      +
                    </Button>
                    <Button
                      onClick={() => performOperation(")")}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      )
                    </Button>

                    {/* Row 8: Bottom Row */}
                    <Button
                      onClick={() => inputNumber("0")}
                      variant="outline"
                      size="sm"
                      className="h-12 col-span-2"
                    >
                      0
                    </Button>
                    <Button
                      onClick={inputDecimal}
                      variant="outline"
                      size="sm"
                      className="h-12"
                    >
                      .
                    </Button>
                    <Button
                      onClick={calculate}
                      variant="default"
                      size="sm"
                      className="h-12 col-span-2 bg-primary"
                    >
                      =
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* History Sidebar */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <History className="h-5 w-5" />
                    History
                  </CardTitle>
                  <CardDescription>Recent calculations</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {history.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No calculations yet
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {history.slice().reverse().map((item, index) => (
                          <div
                            key={index}
                            className="p-2 bg-muted rounded text-sm font-mono"
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Info */}
              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Functions</AlertTitle>
                <AlertDescription className="text-xs space-y-1">
                  <p>
                    <strong>Trigonometric:</strong> sin, cos, tan (degrees)
                  </p>
                  <p>
                    <strong>Logarithmic:</strong> log (base 10), ln (natural)
                  </p>
                  <p>
                    <strong>Power:</strong> x², x³, x^y, √
                  </p>
                  <p>
                    <strong>Constants:</strong> π, e
                  </p>
                </AlertDescription>
              </Alert>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
