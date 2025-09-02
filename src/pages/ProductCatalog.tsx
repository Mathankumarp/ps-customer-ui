import React, { useState, useEffect } from 'react';
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Search, Download, Upload, RefreshCw, Package, Settings, ChevronUp, ChevronDown, Edit3, Save, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface ProductCatalogItem {
  sku: string;
  asin?: string;
  description: string;
  purchaseCost?: number;
  mrp?: number;
  status?: string;
  category: string;
  subCategory: string;
  class: string;
  subClass?: string;
  division?: string;
}

interface ColumnConfig {
  key: keyof ProductCatalogItem;
  label: string;
  visible: boolean;
  sortable: boolean;
}

const defaultColumns: ColumnConfig[] = [
  { key: 'sku', label: 'SKU', visible: true, sortable: true },
  { key: 'asin', label: 'ASIN', visible: true, sortable: true },
  { key: 'description', label: 'Description', visible: true, sortable: true },
  { key: 'purchaseCost', label: 'Purchase Cost', visible: true, sortable: true },
  { key: 'mrp', label: 'MRP', visible: true, sortable: true },
  { key: 'status', label: 'Status', visible: false, sortable: true },
  { key: 'category', label: 'Category', visible: true, sortable: true },
  { key: 'subCategory', label: 'Sub Category', visible: true, sortable: true },
  { key: 'class', label: 'Class', visible: true, sortable: true },
  { key: 'subClass', label: 'Sub Class', visible: true, sortable: true },
  { key: 'division', label: 'Division', visible: true, sortable: true },
];

export default function ProductCatalog() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState<ProductCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [columns, setColumns] = useState<ColumnConfig[]>(defaultColumns);
  const [showCustomizeFields, setShowCustomizeFields] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    category: 'all',
    subCategory: 'all',
    class: 'all',
    subClass: 'all',
    division: 'all',
    productType: 'all'
  });

  // Sorting state
  const [sortConfig, setSortConfig] = useState<{
    key: keyof ProductCatalogItem;
    direction: 'asc' | 'desc';
  } | null>(null);

  // Filter options extracted from data
  const [filterOptions, setFilterOptions] = useState({
    categories: [] as string[],
    subCategories: [] as string[],
    classes: [] as string[],
    subClasses: [] as string[],
    divisions: [] as string[]
  });

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductCatalogItem | null>(null);
  const [editFormData, setEditFormData] = useState<ProductCatalogItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  const { toast } = useToast();

  // API functions
  const updateProductAPI = async (sku: string, updates: Partial<ProductCatalogItem>) => {
    // Simulate API call - replace with actual backend call
    const response = await fetch(`/api/products/${sku}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(updates)
    });
    
    if (!response.ok) {
      throw new Error('Failed to update product');
    }
    
    return response.json();
  };

  // Initialize data loading
  useEffect(() => {
    setLoading(true);
    
    // Mock product data
    const mockProducts: ProductCatalogItem[] = [
      {
        sku: 'SKU001',
        asin: 'B08N5WRWNW',
        description: 'Premium Wireless Headphones',
        purchaseCost: 45.99,
        mrp: 99.99,
        status: 'Active',
        category: 'Electronics',
        subCategory: 'Audio',
        class: 'Headphones',
        subClass: 'Wireless',
        division: 'Consumer Electronics'
      },
      {
        sku: 'SKU002',
        asin: 'B07FZ8S74R',
        description: 'Smartphone Case with Stand',
        purchaseCost: 8.99,
        mrp: 24.99,
        status: 'Active',
        category: 'Accessories',
        subCategory: 'Mobile',
        class: 'Cases',
        subClass: 'Protective',
        division: 'Mobile Accessories'
      },
      {
        sku: 'SKU003',
        asin: 'B09JQTNF32',
        description: 'Bluetooth Speaker Portable',
        purchaseCost: 29.99,
        mrp: 79.99,
        status: 'Active',
        category: 'Electronics',
        subCategory: 'Audio',
        class: 'Speakers',
        subClass: 'Portable',
        division: 'Consumer Electronics'
      },
      {
        sku: 'SKU004',
        asin: 'B08L5KQZG9',
        description: 'USB-C Charging Cable',
        purchaseCost: 3.99,
        mrp: 12.99,
        status: 'Active',
        category: 'Accessories',
        subCategory: 'Cables',
        class: 'Charging',
        subClass: 'USB-C',
        division: 'Electronics Accessories'
      },
      {
        sku: 'SKU005',
        asin: 'B07ZPKN6YR',
        description: 'Wireless Mouse Gaming',
        purchaseCost: 22.99,
        mrp: 49.99,
        status: 'Active',
        category: 'Electronics',
        subCategory: 'Computer',
        class: 'Input Devices',
        subClass: 'Gaming',
        division: 'Computer Accessories'
      }
    ];
    
    // Simulate API delay
    setTimeout(() => {
      setProducts(mockProducts);
      
      // Extract unique filter options
      const categories = [...new Set(mockProducts.map(p => p.category))];
      const subCategories = [...new Set(mockProducts.map(p => p.subCategory))];
      const classes = [...new Set(mockProducts.map(p => p.class))];
      const subClasses = [...new Set(mockProducts.map(p => p.subClass).filter(Boolean))];
      const divisions = [...new Set(mockProducts.map(p => p.division).filter(Boolean))];
      
      setFilterOptions({
        categories,
        subCategories,
        classes,
        subClasses,
        divisions
      });
      
      setLoading(false);
    }, 500);
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesFilters = 
      (filters.category === 'all' || product.category === filters.category) &&
      (filters.subCategory === 'all' || product.subCategory === filters.subCategory) &&
      (filters.class === 'all' || product.class === filters.class) &&
      (filters.subClass === 'all' || product.subClass === filters.subClass) &&
      (filters.division === 'all' || product.division === filters.division);
      
    return matchesSearch && matchesFilters;
  });

  // Apply sorting
  const sortedProducts = React.useMemo(() => {
    if (!sortConfig) return filteredProducts;
    
    return [...filteredProducts].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      const aStr = String(aValue || '').toLowerCase();
      const bStr = String(bValue || '').toLowerCase();
      
      if (sortConfig.direction === 'asc') {
        return aStr.localeCompare(bStr);
      }
      return bStr.localeCompare(aStr);
    });
  }, [filteredProducts, sortConfig]);

  const handleSort = (key: keyof ProductCatalogItem) => {
    setSortConfig(current => ({
      key,
      direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleColumnToggle = (columnKey: keyof ProductCatalogItem, visible: boolean) => {
    setColumns(prev => prev.map(col => 
      col.key === columnKey ? { ...col, visible } : col
    ));
  };

  const visibleColumns = columns.filter(col => col.visible);

  // Pagination calculations
  const totalItems = sortedProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = sortedProducts.slice(startIndex, endIndex);

  // Edit modal handlers
  const openEditModal = (product: ProductCatalogItem) => {
    setEditingProduct(product);
    setEditFormData({ ...product });
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setEditingProduct(null);
    setEditFormData(null);
  };

  const handleFormChange = (key: keyof ProductCatalogItem, value: string | number) => {
    if (!editFormData) return;
    
    setEditFormData(prev => ({
      ...prev!,
      [key]: value
    }));
  };

  const handleSaveProduct = async () => {
    if (!editFormData || !editingProduct) return;
    
    setSaving(true);
    try {
      // Call API to update product
      await updateProductAPI(editingProduct.sku, editFormData);
      
      // Update local state
      setProducts(prev => prev.map(p => 
        p.sku === editingProduct.sku ? editFormData : p
      ));
      
      toast({
        title: "Success",
        description: "Product updated successfully",
      });
      
      closeEditModal();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update product",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const refreshData = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Success",
        description: "Product catalog refreshed successfully",
      });
    }, 500);
  };

  return (
    <div className="min-h-screen bg-background pt-14">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      
      <Sidebar 
        isOpen={sidebarOpen} 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/50 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className={cn(
        "transition-all duration-300 ease-in-out pt-8 pb-8 px-8",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)]"
      )}>
        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-sm border border-primary/20">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-foreground to-primary/70 bg-clip-text text-transparent">
                  Product Catalog
                </h1>
                <p className="text-muted-foreground">
                  Manage and track your product inventory
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Popover open={showCustomizeFields} onOpenChange={setShowCustomizeFields}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="bg-background/60 backdrop-blur-sm border-border/50 hover:bg-muted/80"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Customize Fields
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="end">
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">Visible Table Columns</h3>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setColumns(prev => prev.map(col => ({ ...col, visible: true })))}
                        >
                          All
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setColumns(prev => prev.map(col => ({ ...col, visible: false })))}
                        >
                          None
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {columns.map((column) => (
                        <div key={column.key} className="flex items-center space-x-2">
                          <Checkbox
                            id={column.key}
                            checked={column.visible}
                            onCheckedChange={(checked) => 
                              handleColumnToggle(column.key, checked as boolean)
                            }
                          />
                          <label 
                            htmlFor={column.key}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {column.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={refreshData}
                disabled={loading}
                className="bg-background/60 backdrop-blur-sm border-border/50 hover:bg-muted/80 transition-all duration-200"
              >
                <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
                Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="bg-background/60 backdrop-blur-sm border-border/50 hover:bg-muted/80"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                className="bg-background/60 backdrop-blur-sm border-border/50 hover:bg-muted/80"
              >
                <Upload className="h-4 w-4 mr-2" />
                Import CSV
              </Button>
            </div>
          </div>

          {/* Search and Filters Section */}
          <Card className="border-border/50 bg-background/60 backdrop-blur-sm shadow-lg">
            <CardContent className="p-6 space-y-4">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search Catalog..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-background/60 backdrop-blur-sm border-border/50"
                />
              </div>
              
              <div>
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">Filter by Segments</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Category</label>
                    <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {filterOptions.categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Sub Category</label>
                    <Select value={filters.subCategory} onValueChange={(value) => setFilters(prev => ({ ...prev, subCategory: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {filterOptions.subCategories.map(subCat => (
                          <SelectItem key={subCat} value={subCat}>{subCat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Class</label>
                    <Select value={filters.class} onValueChange={(value) => setFilters(prev => ({ ...prev, class: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {filterOptions.classes.map(cls => (
                          <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Sub Class</label>
                    <Select value={filters.subClass} onValueChange={(value) => setFilters(prev => ({ ...prev, subClass: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {filterOptions.subClasses.map(subCls => (
                          <SelectItem key={subCls} value={subCls}>{subCls}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Division</label>
                    <Select value={filters.division} onValueChange={(value) => setFilters(prev => ({ ...prev, division: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {filterOptions.divisions.map(div => (
                          <SelectItem key={div} value={div}>{div}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Product Type</label>
                    <Select value={filters.productType} onValueChange={(value) => setFilters(prev => ({ ...prev, productType: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Products Table */}
          <Card className="border-border/50 bg-background/60 backdrop-blur-sm shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Product Inventory
                <Badge variant="secondary" className="ml-auto">
                  {sortedProducts.length} Products
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="h-6 w-6 animate-spin text-primary mr-3" />
                  <span className="text-muted-foreground">Loading products...</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/50 bg-muted/30 hover:bg-muted/50">
                        <TableHead className="px-2 py-3">
                          <Checkbox />
                        </TableHead>
                        {visibleColumns.map((column) => (
                          <TableHead 
                            key={column.key}
                            className="px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors select-none"
                            onClick={() => column.sortable && handleSort(column.key)}
                          >
                            <div className="flex items-center justify-between">
                              <span>{column.label}</span>
                              {column.sortable && (
                                <div className="flex flex-col ml-2">
                                  <ChevronUp 
                                    className={cn(
                                      "h-3 w-3 -mb-1",
                                      sortConfig?.key === column.key && sortConfig.direction === 'asc' 
                                        ? "text-primary" 
                                        : "text-muted-foreground/50"
                                    )}
                                  />
                                  <ChevronDown 
                                    className={cn(
                                      "h-3 w-3",
                                      sortConfig?.key === column.key && sortConfig.direction === 'desc' 
                                        ? "text-primary" 
                                        : "text-muted-foreground/50"
                                    )}
                                  />
                                </div>
                              )}
                            </div>
                          </TableHead>
                        ))}
                        <TableHead className="px-6 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                     <TableBody>
                       {paginatedProducts.map((product) => (
                         <TableRow 
                           key={product.sku}
                           className="border-border/50 hover:bg-muted/20 transition-colors"
                         >
                           <TableCell className="px-2 py-3">
                             <Checkbox />
                           </TableCell>
                           {visibleColumns.map((column) => (
                             <TableCell key={column.key} className="px-6 py-3 text-sm">
                               {column.key === 'category' || column.key === 'subCategory' || column.key === 'class' ? (
                                 <Badge variant="secondary">{product[column.key]}</Badge>
                               ) : column.key === 'purchaseCost' || column.key === 'mrp' ? (
                                 product[column.key] ? `$${product[column.key]?.toFixed(2)}` : ''
                               ) : column.key === 'status' ? (
                                 <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                                   {product[column.key]}
                                 </Badge>
                               ) : (
                                 product[column.key] || ''
                               )}
                             </TableCell>
                           ))}
                           <TableCell className="px-6 py-3">
                             <Button 
                               variant="outline" 
                               size="sm"
                               onClick={() => openEditModal(product)}
                               className="hover:bg-primary/10 hover:border-primary"
                             >
                               <Edit3 className="h-4 w-4 mr-1" />
                               Edit
                             </Button>
                           </TableCell>
                         </TableRow>
                       ))}
                     </TableBody>
                  </Table>
                  {sortedProducts.length === 0 && (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        {searchTerm || Object.values(filters).some(f => f !== 'all') 
                          ? 'No products match your search criteria' 
                          : 'No products found'
                        }
                      </p>
                    </div>
                  )}
                 </div>
               )}
             </CardContent>
             
             {/* Pagination */}
             {!loading && totalPages > 1 && (
               <div className="px-6 py-4 border-t border-border/50 bg-muted/20">
                 <div className="flex items-center justify-between">
                   <div className="text-sm text-muted-foreground">
                     Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} products
                   </div>
                   <div className="flex items-center gap-2">
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                       disabled={currentPage === 1}
                       className="bg-background/60"
                     >
                       <ChevronLeft className="h-4 w-4" />
                       Previous
                     </Button>
                     
                     <div className="flex items-center gap-1">
                       {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                         <Button
                           key={page}
                           variant={currentPage === page ? "default" : "ghost"}
                           size="sm"
                           onClick={() => setCurrentPage(page)}
                           className={cn(
                             "w-8 h-8 p-0",
                             currentPage === page && "bg-primary text-primary-foreground"
                           )}
                         >
                           {page}
                         </Button>
                       ))}
                     </div>
                     
                     <Button
                       variant="outline"
                       size="sm"
                       onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                       disabled={currentPage === totalPages}
                       className="bg-background/60"
                     >
                       Next
                       <ChevronRight className="h-4 w-4" />
                     </Button>
                   </div>
                 </div>
               </div>
             )}
           </Card>
         </div>
       </main>
       
       {/* Edit Product Modal */}
       <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
         <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <Edit3 className="h-5 w-5" />
               Edit Product - {editingProduct?.sku}
             </DialogTitle>
           </DialogHeader>
           
           {editFormData && (
             <div className="space-y-4 py-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <Label htmlFor="sku">SKU</Label>
                   <Input
                     id="sku"
                     value={editFormData.sku}
                     disabled
                     className="bg-muted"
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="asin">ASIN</Label>
                   <Input
                     id="asin"
                     value={editFormData.asin || ''}
                     onChange={(e) => handleFormChange('asin', e.target.value)}
                   />
                 </div>
                 
                 <div className="space-y-2 md:col-span-2">
                   <Label htmlFor="description">Description</Label>
                   <Textarea
                     id="description"
                     value={editFormData.description}
                     onChange={(e) => handleFormChange('description', e.target.value)}
                     rows={3}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="purchaseCost">Purchase Cost ($)</Label>
                   <Input
                     id="purchaseCost"
                     type="number"
                     step="0.01"
                     value={editFormData.purchaseCost || ''}
                     onChange={(e) => handleFormChange('purchaseCost', parseFloat(e.target.value) || 0)}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="mrp">MRP ($)</Label>
                   <Input
                     id="mrp"
                     type="number"
                     step="0.01"
                     value={editFormData.mrp || ''}
                     onChange={(e) => handleFormChange('mrp', parseFloat(e.target.value) || 0)}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="status">Status</Label>
                   <Select 
                     value={editFormData.status || ''} 
                     onValueChange={(value) => handleFormChange('status', value)}
                   >
                     <SelectTrigger>
                       <SelectValue placeholder="Select status" />
                     </SelectTrigger>
                     <SelectContent>
                       <SelectItem value="Active">Active</SelectItem>
                       <SelectItem value="Inactive">Inactive</SelectItem>
                       <SelectItem value="Discontinued">Discontinued</SelectItem>
                     </SelectContent>
                   </Select>
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="category">Category</Label>
                   <Select 
                     value={editFormData.category} 
                     onValueChange={(value) => handleFormChange('category', value)}
                   >
                     <SelectTrigger>
                       <SelectValue placeholder="Select category" />
                     </SelectTrigger>
                     <SelectContent>
                       {filterOptions.categories.map(cat => (
                         <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="subCategory">Sub Category</Label>
                   <Input
                     id="subCategory"
                     value={editFormData.subCategory}
                     onChange={(e) => handleFormChange('subCategory', e.target.value)}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="class">Class</Label>
                   <Input
                     id="class"
                     value={editFormData.class}
                     onChange={(e) => handleFormChange('class', e.target.value)}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="subClass">Sub Class</Label>
                   <Input
                     id="subClass"
                     value={editFormData.subClass || ''}
                     onChange={(e) => handleFormChange('subClass', e.target.value)}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="division">Division</Label>
                   <Input
                     id="division"
                     value={editFormData.division || ''}
                     onChange={(e) => handleFormChange('division', e.target.value)}
                   />
                 </div>
               </div>
               
               <div className="flex justify-end gap-3 pt-4 border-t">
                 <Button 
                   variant="outline" 
                   onClick={closeEditModal}
                   disabled={saving}
                 >
                   <X className="h-4 w-4 mr-1" />
                   Cancel
                 </Button>
                 <Button 
                   onClick={handleSaveProduct}
                   disabled={saving}
                   className="bg-primary hover:bg-primary/90"
                 >
                   <Save className="h-4 w-4 mr-1" />
                   {saving ? "Saving..." : "Save Changes"}
                 </Button>
               </div>
             </div>
           )}
         </DialogContent>
        </Dialog>
      </div>
    );
  }