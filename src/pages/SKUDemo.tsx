import { SKUPerformanceDemo } from '@/components/demo/SKUPerformanceDemo';

export default function SKUDemo() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="mr-4 hidden md:flex">
            <a className="mr-6 flex items-center space-x-2" href="/">
              <span className="hidden font-bold sm:inline-block">
                Performance Dashboard
              </span>
            </a>
          </div>
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <h2 className="text-lg font-semibold">SKU Performance API Demo</h2>
          </div>
        </div>
      </div>
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">SKU Performance API Demo</h1>
            <p className="text-muted-foreground">
              Demonstrates the new direct API flow: API Response → EnhancedPerformanceTable
            </p>
          </div>
          <SKUPerformanceDemo />
        </div>
      </div>
    </div>
  );
}