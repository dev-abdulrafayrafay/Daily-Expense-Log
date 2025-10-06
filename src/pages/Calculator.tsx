import React, { useCallback, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Operator = "+" | "-" | "×" | "÷";

function evaluateBinary(aStr: string, operator: Operator, bStr: string): string {
  const a = Number(aStr);
  const b = Number(bStr);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return "0";
  let result: number;
  switch (operator) {
    case "+":
      result = a + b;
      break;
    case "-":
      result = a - b;
      break;
    case "×":
      result = a * b;
      break;
    case "÷":
      if (b === 0) return "Error";
      result = a / b;
      break;
    default:
      result = b;
  }
  // Avoid scientific notation for common ranges and trim trailing zeros
  const asFixed = result.toString();
  if (!asFixed.includes(".")) return asFixed;
  return parseFloat(result.toFixed(12)).toString();
}

function formatForDisplay(value: string): string {
  if (value === "Error") return value;
  if (value === "-") return value;
  const [intPart, decPart] = value.split(".");
  const intFormatted = Number(intPart).toLocaleString();
  if (decPart === undefined) return intFormatted;
  // Preserve trailing decimals typed by user
  return `${intFormatted}.${decPart}`;
}

const Calculator: React.FC = () => {
  const [current, setCurrent] = useState<string>("0");
  const [previous, setPrevious] = useState<string | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [overwrite, setOverwrite] = useState<boolean>(false);

  const display = useMemo(() => formatForDisplay(current), [current]);

  const clearAll = useCallback(() => {
    setCurrent("0");
    setPrevious(null);
    setOperator(null);
    setOverwrite(false);
  }, []);

  const addDigit = useCallback((digit: string) => {
    if (current === "Error") {
      setCurrent(digit === "." ? "0." : digit);
      setOverwrite(false);
      return;
    }
    if (overwrite) {
      setCurrent(digit === "." ? "0." : digit);
      setOverwrite(false);
      return;
    }
    if (digit === ".") {
      if (current.includes(".")) return;
      setCurrent(current + ".");
      return;
    }
    if (current === "0") {
      setCurrent(digit);
    } else if (current === "-") {
      setCurrent("-" + digit);
    } else {
      setCurrent(current + digit);
    }
  }, [current, overwrite]);

  const chooseOperation = useCallback((op: Operator) => {
    if (current === "Error") return;
    if (previous == null) {
      setPrevious(current);
      setOperator(op);
      setOverwrite(true);
      return;
    }
    if (overwrite) {
      setOperator(op);
      return;
    }
    const result = evaluateBinary(previous, operator ?? op, current);
    setPrevious(result === "Error" ? null : result);
    setCurrent(result);
    setOperator(result === "Error" ? null : op);
    setOverwrite(true);
  }, [current, previous, operator]);

  const evaluate = useCallback(() => {
    if (current === "Error" || previous == null || operator == null) return;
    const result = evaluateBinary(previous, operator, current);
    setCurrent(result);
    setPrevious(result === "Error" ? null : null);
    setOperator(null);
    setOverwrite(true);
  }, [current, previous, operator]);

  const deleteDigit = useCallback(() => {
    if (current === "Error") {
      setCurrent("0");
      setOverwrite(false);
      return;
    }
    if (overwrite) {
      setOverwrite(false);
      setCurrent("0");
      return;
    }
    if (current.length <= 1 || (current.length === 2 && current.startsWith("-"))) {
      setCurrent("0");
    } else {
      setCurrent(current.slice(0, -1));
    }
  }, [current, overwrite]);

  const toggleSign = useCallback(() => {
    if (current === "Error") return;
    if (current.startsWith("-")) {
      setCurrent(current.slice(1));
    } else if (current !== "0") {
      setCurrent("-" + current);
    }
  }, [current]);

  const percent = useCallback(() => {
    if (current === "Error") return;
    const value = Number(current);
    if (!Number.isFinite(value)) return;
    setCurrent((value / 100).toString());
  }, [current]);

  const OperationButton: React.FC<{ op: Operator }> = ({ op }) => (
    <Button
      onClick={() => chooseOperation(op)}
      className="h-14 text-xl font-medium bg-accent text-accent-foreground hover:bg-accent/80"
      variant="secondary"
    >
      {op}
    </Button>
  );

  const DigitButton: React.FC<{ d: string; className?: string }> = ({ d, className }) => (
    <Button onClick={() => addDigit(d)} className={"h-14 text-xl " + (className ?? "")}>
      {d}
    </Button>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-md">
        <Card className="border-muted">
          <CardHeader>
            <CardTitle>Calculator</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-md bg-muted px-3 py-4">
              <div className="text-right text-muted-foreground h-5">
                {previous && operator ? (
                  <span>
                    {formatForDisplay(previous)} {operator}
                  </span>
                ) : (
                  <span>&nbsp;</span>
                )}
              </div>
              <div className="text-right text-3xl font-semibold text-foreground break-all">
                {display}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <Button onClick={clearAll} className="h-14" variant="secondary">AC</Button>
              <Button onClick={deleteDigit} className="h-14" variant="secondary">DEL</Button>
              <Button onClick={percent} className="h-14" variant="secondary">%</Button>
              <OperationButton op="÷" />

              <DigitButton d="7" />
              <DigitButton d="8" />
              <DigitButton d="9" />
              <OperationButton op="×" />

              <DigitButton d="4" />
              <DigitButton d="5" />
              <DigitButton d="6" />
              <OperationButton op="-" />

              <DigitButton d="1" />
              <DigitButton d="2" />
              <DigitButton d="3" />
              <OperationButton op="+" />

              <Button onClick={toggleSign} className="h-14" variant="secondary">±</Button>
              <DigitButton d="0" />
              <DigitButton d="." />
              <Button onClick={evaluate} className="h-14 text-xl">=</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Calculator;
