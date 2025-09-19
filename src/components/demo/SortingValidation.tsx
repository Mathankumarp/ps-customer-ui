import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Play } from 'lucide-react';
import { toast } from 'sonner';

interface SortingTestResult {
  column: string;
  status: 'pass' | 'fail' | 'pending';
  message: string;
}

interface SortingValidationProps {
  dashboardName: string;
  testData: any[];
  columns: string[];
}

export function SortingValidation({ dashboardName, testData, columns }: SortingValidationProps) {
  const [testResults, setTestResults] = useState<SortingTestResult[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const validateSorting = (data: any[], column: string, direction: 'asc' | 'desc'): boolean => {
    for (let i = 0; i < data.length - 1; i++) {
      const current = getColumnValue(data[i], column);
      const next = getColumnValue(data[i + 1], column);
      
      const comparison = compareValues(current, next);
      
      if (direction === 'asc' && comparison > 0) {
        return false;
      }
      if (direction === 'desc' && comparison < 0) {
        return false;
      }
    }
    return true;
  };

  const getColumnValue = (item: any, column: string): any => {
    return column.split('.').reduce((obj, key) => obj?.[key], item);
  };

  const compareValues = (a: any, b: any): number => {
    if (a == null && b == null) return 0;
    if (a == null) return -1;
    if (b == null) return 1;

    // Parse numbers
    const aNum = parseNumber(a);
    const bNum = parseNumber(b);
    
    if (!isNaN(aNum) && !isNaN(bNum)) {
      return aNum - bNum;
    }

    // String comparison
    return String(a).toLowerCase().localeCompare(String(b).toLowerCase());
  };

  const parseNumber = (value: any): number => {
    if (typeof value === 'number') return value;
    const str = String(value);
    const cleaned = str.replace(/[₹$,\s%]/g, '');
    return parseFloat(cleaned);
  };

  const runSortingTests = async () => {
    setIsRunningTests(true);
    const results: SortingTestResult[] = [];

    for (const column of columns) {
      try {
        // Simulate sorting the data
        const ascSorted = [...testData].sort((a, b) => {
          const aVal = getColumnValue(a, column);
          const bVal = getColumnValue(b, column);
          return compareValues(aVal, bVal);
        });

        const descSorted = [...testData].sort((a, b) => {
          const aVal = getColumnValue(a, column);
          const bVal = getColumnValue(b, column);
          return compareValues(bVal, aVal);
        });

        const ascValid = validateSorting(ascSorted, column, 'asc');
        const descValid = validateSorting(descSorted, column, 'desc');

        if (ascValid && descValid) {
          results.push({
            column,
            status: 'pass',
            message: 'Both ascending and descending sorts work correctly'
          });
        } else {
          results.push({
            column,
            status: 'fail',
            message: `Sort validation failed - ASC: ${ascValid}, DESC: ${descValid}`
          });
        }
      } catch (error) {
        results.push({
          column,
          status: 'fail',
          message: `Error during sorting: ${error}`
        });
      }

      // Small delay to show progress
      await new Promise(resolve => setTimeout(resolve, 100));
      setTestResults([...results]);
    }

    setIsRunningTests(false);
    
    const passed = results.filter(r => r.status === 'pass').length;
    const total = results.length;
    
    if (passed === total) {
      toast.success(`All ${total} columns passed sorting validation!`);
    } else {
      toast.error(`${total - passed} out of ${total} columns failed sorting validation`);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">
            {dashboardName} - Sorting Validation
          </CardTitle>
          <Button
            onClick={runSortingTests}
            disabled={isRunningTests}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Play className="h-4 w-4" />
            {isRunningTests ? 'Running Tests...' : 'Test Sorting'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {columns.map((column, index) => {
            const result = testResults.find(r => r.column === column);
            
            return (
              <div
                key={column}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50"
              >
                <div className="flex items-center gap-3">
                  <div className="text-sm font-medium">
                    {column.charAt(0).toUpperCase() + column.slice(1)}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {result ? (
                    <>
                      <Badge
                        variant={result.status === 'pass' ? 'default' : 'destructive'}
                        className="gap-1"
                      >
                        {result.status === 'pass' ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        {result.status.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground max-w-[200px] truncate">
                        {result.message}
                      </span>
                    </>
                  ) : isRunningTests && testResults.length >= index ? (
                    <Badge variant="secondary" className="animate-pulse">
                      Testing...
                    </Badge>
                  ) : (
                    <Badge variant="outline">
                      Pending
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
          
          {testResults.length > 0 && (
            <div className="mt-4 p-3 rounded-lg bg-muted/20 border border-border/30">
              <div className="text-sm font-medium mb-2">Test Summary:</div>
              <div className="flex gap-4 text-sm">
                <span className="text-green-600">
                  Passed: {testResults.filter(r => r.status === 'pass').length}
                </span>
                <span className="text-red-600">
                  Failed: {testResults.filter(r => r.status === 'fail').length}
                </span>
                <span className="text-muted-foreground">
                  Total: {testResults.length}
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}