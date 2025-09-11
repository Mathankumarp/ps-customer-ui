import Papa from "papaparse";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Search, Download, Upload, RefreshCw, Package, Settings, ChevronUp, ChevronDown, Edit3, Save, X, ChevronLeft, ChevronRight, Check, Plus, LoaderIcon} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { getFilterOptions, fetchProductCatalog, saveUpdateProduct } from "@/lib/productCatalogApi";

// Product data structure matching your backend
export interface ProductCatalogItem {
  id?: string;
  sku: string;
  asin?: string;
  shortdescription: string;
  purchasecost?: number;
  mrp?: number;
  category: string;
  subcategory: string;
  class: string;
  subclass?: string;
  division?: string;
  producttype?: string;
  status?: string;
}

// Response structure matching your backend
export interface ProductCatalogResponse {
  success: boolean;
  data: ProductCatalogItem[];
  message: string;
  total?: number;
  page?: number;
  limit?: number;
}

interface ColumnConfig {
  key: keyof ProductCatalogItem;
  label: string;
  visible: boolean;
  sortable: boolean;
}

const defaultColumns: ColumnConfig[] = [
  { key: 'sku', label: 'SKU', visible: true, sortable: true },
  { key: 'asin', label: 'ASIN', visible: false, sortable: true },
  { key: 'shortdescription', label: 'Description', visible: true, sortable: true },
  { key: 'purchasecost', label: 'Purchase Cost', visible: false, sortable: true },
  { key: 'mrp', label: 'MRP', visible: false, sortable: true },
  { key: 'status', label: 'Status', visible: false, sortable: true },
  { key: 'category', label: 'Category', visible: true, sortable: true },
  { key: 'subcategory', label: 'Sub Category', visible: true, sortable: true },
  { key: 'class', label: 'Class', visible: true, sortable: true },
  { key: 'subclass', label: 'Sub Class', visible: true, sortable: true },
  { key: 'division', label: 'Division', visible: true, sortable: true },
  { key: 'producttype', label: 'Product Type', visible: true, sortable: true },
];

export default function ProductCatalog() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState<ProductCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [bulkEditOpen, setBulkEditOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [bulkEditFields, setBulkEditFields] = useState<Set<string>>(new Set());
  const [bulkEditValues, setBulkEditValues] = useState<Record<string, string>>({});
  const [bulkEditLoading, setBulkEditLoading] = useState(false);
  const [columns, setColumns] = useState<ColumnConfig[]>(defaultColumns);
  const [showCustomizeFields, setShowCustomizeFields] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    category: 'all',
    subcategory: 'all',
    class: 'all',
    subclass: 'all',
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
    divisions: [] as string[],
    productTypes: [] as string[]
  });

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductCatalogItem | null>(null);
  const [editFormData, setEditFormData] = useState<ProductCatalogItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Add new product form state
  const [newProductForm, setNewProductForm] = useState({
    sku: '',
    asin: '',
    shortdescription: '',
    purchasecost: '',
    mrp: '',
    status: '',
    category: '',
    subcategory: '',
    class: '',
    subclass: '',
    division: '',
    producttype: ''
  });
  const [addingProduct, setAddingProduct] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  
  // Selection state
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Searchable Select Component
  const SearchableSelect = ({ 
    value, 
    onValueChange, 
    options, 
    placeholder, 
    label 
  }: {
    value: string;
    onValueChange: (value: string) => void;
    options: string[];
    placeholder: string;
    label: string;
  }) => {
    const [open, setOpen] = useState(false);
    const [searchValue, setSearchValue] = useState('');

    const filteredOptions = options
      ?.filter(option => option && typeof option === 'string')
      ?.filter(option => option.toLowerCase().includes(searchValue.toLowerCase()))
      || [];

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-9 px-3 text-sm"
          >
            {value === 'all' ? placeholder : value}
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" side="bottom" align="start">
          <div className="p-2">
            <Input
              placeholder={`Search ${label.toLowerCase()}...`}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="mb-2 h-8 text-sm"
            />
            <div className="max-h-[200px] overflow-y-auto">
              <Button
                variant="ghost"
                className="w-full justify-start h-8 text-sm"
                onClick={() => {
                  onValueChange('all');
                  setOpen(false);
                  setSearchValue('');
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    value === 'all' ? "opacity-100" : "opacity-0"
                  )}
                />
                All
              </Button>
              {filteredOptions.map((option) => (
                <Button
                  key={option}
                  variant="ghost"
                  className="w-full justify-start h-8 text-sm"
                  onClick={() => {
                    onValueChange(option);
                    setOpen(false);
                    setSearchValue('');
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === option ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {option}
                </Button>
              ))}
              {filteredOptions.length === 0 && searchValue && (
                <div className="p-2 text-sm text-muted-foreground">
                  No {label.toLowerCase()} found.
                </div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  };
    // Bulk edit functions
  const handleBulkEditFieldToggle = (field: string, checked: boolean) => {
    const newFields = new Set(bulkEditFields);
    if (checked) {
      newFields.add(field);
    } else {
      newFields.delete(field);
      // Remove value when unchecking
      const newValues = { ...bulkEditValues };
      delete newValues[field];
      setBulkEditValues(newValues);
    }
    setBulkEditFields(newFields);
  };

  const handleBulkEditValueChange = (field: string, value: string) => {
    setBulkEditValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBulkEditSave = async () => {
    if (bulkEditFields.size === 0) return;
    
    setBulkEditLoading(true);
    try {
      // Get selected SKUs
      const selectedSkus = Array.from(selectedItems);
      
      // Create bulk update data - single API call with array of products
      const bulkUpdateData = selectedSkus.map(sku => {
        const product = products.find(p => p.sku === sku);
        if (!product) return null;
        
        // Create updated product data
        return {
          ...product,
          ...bulkEditValues
        };
      }).filter(Boolean); // Remove null values
      
      // Single API call for bulk update
      const response = await saveUpdateProduct(bulkUpdateData);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Updated ${response.data.successful} products successfully`,
        });
        
        // Refresh data
        refreshData();
        setBulkEditOpen(false);
        setSelectedItems(new Set());
        setBulkEditFields(new Set());
        setBulkEditValues({});
      } else {
        throw new Error(response.message || 'Failed to update products');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update products",
        variant: "destructive",
      });
    } finally {
      setBulkEditLoading(false);
    }
  };

  // Add new product functionality
  const handleAddProduct = async () => {
    if (!newProductForm.sku || !newProductForm.asin || !newProductForm.shortdescription) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (SKU, ASIN, and Description)",
        variant: "destructive",
      });
      return;
    }
    
    setAddingProduct(true);
    try {
      const productData: ProductCatalogItem = {
        sku: newProductForm.sku,
        asin: newProductForm.asin,
        shortdescription: newProductForm.shortdescription,
        purchasecost: newProductForm.purchasecost ? parseFloat(newProductForm.purchasecost) : 0,
        mrp: newProductForm.mrp ? parseFloat(newProductForm.mrp) : 0,
        category: newProductForm.category || "",
        subcategory: newProductForm.subcategory || "",
        class: newProductForm.class || "",
        subclass: newProductForm.subclass || "",
        division: newProductForm.division || "",
        producttype: newProductForm.producttype || "",
        status: newProductForm.status || ""
      };
      
      // Call save_update API for insert
      const response = await saveUpdateProduct(productData);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Product "${productData.sku}" added successfully`,
        });
        
        // Clear form
        setNewProductForm({
          sku: '',
          asin: '',
          shortdescription: '',
          purchasecost: '',
          mrp: '',
          status: '',
          category: '',
          subcategory: '',
          class: '',
          subclass: '',
          division: '',
          producttype: ''
        });
        
        // Switch back to products tab and refresh data
        setActiveTab('products');
        refreshData();
      } else {
        throw new Error(response.message || 'Failed to add product');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add product",
        variant: "destructive",
      });
    } finally {
      setAddingProduct(false);
    }
  };

  // Search functionality - only call API when search icon is clicked
  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setIsSearching(true);
    setLoading(true);
    
    try {
      const productsResponse = await fetchProductCatalog({
        search: searchTerm.trim(),
        page: 1, // Reset to first page when searching
        limit: itemsPerPage,
      });
      
      if (productsResponse.success && productsResponse.data) {
        setProducts(productsResponse.data);
        setCurrentPage(1); // Reset to first page
        if (productsResponse.message) {
          toast({
            title: "Search Results",
            description: productsResponse.message,
          });
        }
      } else {
        setProducts([]);
        toast({
          title: "No Results",
          description: "No products found for your search",
        });
      }
    } catch (error) {
      setProducts([]);
      toast({
        title: "Search Error",
        description: error instanceof Error ? error.message : "Failed to search products",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
      setLoading(false);
    }
  };

  // Initialize data loading
  useEffect(() => {
    const loadData = async () => {
    setLoading(true);
    
      try {
        // Load filter options from API
        const filterData = await getFilterOptions();
        setFilterOptions({
          categories: filterData.categories || [],
          subCategories: filterData.subCategories || [],
          classes: filterData.classes || [],
          subClasses: filterData.subClasses || [],
          divisions: filterData.divisions || [],
          productTypes: filterData.productTypes || []
        });
        
        // Load products data from API
        const productsResponse = await fetchProductCatalog({
          page: currentPage,
          limit: itemsPerPage,
          search: searchTerm,
          category: filters.category !== 'all' ? filters.category : undefined,
          subcategory: filters.subcategory !== 'all' ? filters.subcategory : undefined,
          class: filters.class !== 'all' ? filters.class : undefined,
          subclass: filters.subclass !== 'all' ? filters.subclass : undefined,
          division: filters.division !== 'all' ? filters.division : undefined,
          producttype: filters.productType !== 'all' ? filters.productType : undefined,
        });
        
        if (productsResponse.success && productsResponse.data) {
          setProducts(productsResponse.data);
          // Show success message from backend
          if (productsResponse.message) {
            toast({
              title: "Success",
              description: productsResponse.message,
            });
          }
        }
        
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to load data",
          variant: "destructive",
        });
      } finally {
      setLoading(false);
      }
    };
    
    loadData();
  }, [filters, toast]);

  // Show backend response directly - no client-side filtering
  const filteredProducts = products;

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
      // Call unified save/update API
      const response = await saveUpdateProduct(editFormData);
      
      if (response.success) {
      // Update local state
      setProducts(prev => prev.map(p => 
        p.sku === editingProduct.sku ? editFormData : p
      ));
      
      toast({
        title: "Success",
          description: response.message || "Product saved successfully",
      });
      
      closeEditModal();
      } else {
        throw new Error(response.message || 'Failed to save product');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save product",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const refreshData = async () => {
    setLoading(true);
    try {
      // Reload filter options from API
      const filterData = await getFilterOptions();
      setFilterOptions(filterData);
      
      // Reload products data from API
      const productsResponse = await fetchProductCatalog({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        category: filters.category !== 'all' ? filters.category : undefined,
        subcategory: filters.subcategory !== 'all' ? filters.subcategory : undefined,
        class: filters.class !== 'all' ? filters.class : undefined,
      });
      
      if (productsResponse.success && productsResponse.data) {
        setProducts(productsResponse.data);
        // Show success message from backend
        if (productsResponse.message) {
          toast({
            title: "Success",
            description: productsResponse.message,
          });
        } else {
      toast({
        title: "Success",
        description: "Product catalog refreshed successfully",
      });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to refresh product catalog",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Select all filtered products, not just current page
      const allSkus = filteredProducts.map(product => product.sku);
      setSelectedItems(new Set(allSkus));
    } else {
      setSelectedItems(new Set());
    }
  };

  const handleSelectItem = (sku: string, checked: boolean) => {
    const newSelected = new Set(selectedItems);
    if (checked) {
      newSelected.add(sku);
    } else {
      newSelected.delete(sku);
    }
    setSelectedItems(newSelected);
  };

  const isAllSelected = filteredProducts.length > 0 && selectedItems.size === filteredProducts.length;

  // Import functionality with proper validation
  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);

    try {
      const text = await file.text();
      
      // Parse CSV with Papa Parse
      const result = Papa.parse<ProductCatalogItem>(text, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
      });

      // Check for required fields
      const normalizedFields = result.meta.fields?.map(field => field.trim().toLowerCase()) || [];
      const requiredFields = ['sku', 'asin', 'description'];

      const hasRequired = requiredFields.every(field =>
        normalizedFields.includes(field)
      );

      if (!hasRequired) {
        throw new Error(`CSV file must contain required columns: ${requiredFields.join(', ')}`);
      }

      // Normalize each row's keys to lowercase
      const normalizedData = result.data.map(row => {
        const normalizedRow: Record<string, any> = {};
        for (const key in row) {
          normalizedRow[key.trim().toLowerCase()] = row[key];
        }
        return normalizedRow;
      });

      // Filter out rows with missing required fields
      const validData = normalizedData.filter(item => 
        item['sku'] && item['asin'] && item['description']
      );

      if (validData.length === 0) {
        throw new Error('No valid data found. All rows must have SKU, ASIN, and Description.');
      }

      // Transform data to match our interface
      const importData = validData.map(item => {
        const product: ProductCatalogItem = {
          sku: item['sku'] || '',
          asin: item['asin'] || '',
          shortdescription: item['description'] || '',
          purchasecost: item['purchase cost'] ? parseFloat(item['purchase cost'].toString()) : 0,
          mrp: item['mrp'] ? parseFloat(item['mrp'].toString()) : 0,
          category: item['category'] || '',
          subcategory: item['sub category'] || '',
          class: item['class'] || '',
          subclass: item['sub class'] || '',
          division: item['division'] || '',
          producttype: item['product type'] || 'Others',
          status: item['status'] || 'Active',
        };
        return product;
      });  

      // Send all data to save_update API
      const response = await saveUpdateProduct(importData);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Imported ${response.data.successful} products successfully. ${validData.length - response.data.successful} rows were skipped due to missing required fields.`,
        });
        
        // Refresh data to show updated products
        refreshData();
      } else {
        throw new Error(response.message || 'Import failed');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to import products",
        variant: "destructive",
      });
    }
    finally {
      setIsLoading(false); // Stop loading
      event.target.value = '';
    }
  };

  // Export functionality
  const handleExport = () => {
    const csvContent = [
      // CSV Headers
      ['SKU', 'ASIN', 'Description', 'Purchase Cost', 'MRP', 'Category', 'Sub Category', 'Class', 'Sub Class', 'Division','Product Type', 'Status'].join(','),
      // CSV Data
      ...products.map(product => [
        product.sku,
        product.asin || '',
        `"${product.shortdescription}"`,
        product.purchasecost || '',
        product.mrp || '',
        product.category,
        product.subcategory,
        product.class,
        product.subclass || '',
        product.division || '',
        product.producttype || '',
        product.status || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'product_catalog.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Success",
      description: "Product catalog exported successfully",
    });
  };

  return (
    <div className="min-h-screen bg-background pt-14">
      <Header 
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      <Sidebar 
        isOpen={sidebarOpen} 
        activeTab="products" 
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
        <div >
        {/* Tab Navigation */}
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
              {activeTab === "products" && (
                <>
              <Popover open={showCustomizeFields} onOpenChange={setShowCustomizeFields}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm"
                        className="bg-background/60 backdrop-blur-sm border-border/50">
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
                    className="bg-background/60 backdrop-blur-sm border-border/50 transition-all duration-200"
              >
                <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
                Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                    onClick={handleExport}
                    className="bg-background/60 backdrop-blur-sm border-border/50 border-black-100">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleImport}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      id="csv-import"
                    />
              <Button disabled={isLoading}
                variant="outline" 
                size="sm"
                      className="bg-background/60 backdrop-blur-sm border-border/50 border-black-100"
                      onClick={() => document.getElementById("csv-import")?.click()}>
                {isLoading ? (
                  <span className="flex items-center gap-2">
                  <LoaderIcon className="animate-spin h-4 w-4" />
                  Importing...
                </span>
                ) : (
                <>
                <Upload className="h-4 w-4 mr-2" />
                Import CSV
                </>
                )}
              </Button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-6">
            <Button
              variant={activeTab === 'products' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('products')}
              className="border border-border/50"
            >
              <Package className="h-4 w-4 mr-2" />
              Products
            </Button>
            <Button
              variant={activeTab === 'addItem' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('addItem')}
              className="border border-border/50"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          {/* Products Tab Content */}
          {activeTab === 'products' && (
            <div className={cn(
              "transition-all duration-300 ease-in-out pt-6 pb-4",
              "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)]"
            )}>
            <div className="space-y-6">

          {/* Search and Filters Section */}
          <Card className="border-border/50 bg-background/60 backdrop-blur-sm shadow-lg">
            <CardContent className="p-6 space-y-4">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search SKU(Comma separated)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 pr-16 bg-background/60 backdrop-blur-sm border-border/50"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSearch}
                  disabled={isSearching || !searchTerm.trim()}
                  className="absolute right-8 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-muted/50"
                >
                  <Search className="h-4 w-4" />
                </Button>
                {searchTerm && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchTerm('');
                      // Refetch all data when clearing search
                      const loadAllData = async () => {
                        setLoading(true);
                        try {
                          const productsResponse = await fetchProductCatalog({
                            page: 1,
                            limit: itemsPerPage,
                          });
                          
                          if (productsResponse.success && productsResponse.data) {
                            setProducts(productsResponse.data);
                            setCurrentPage(1);
                            if (productsResponse.message) {
                              toast({
                                title: "Success",
                                description: productsResponse.message,
                              });
                            }
                          }
                        } catch (error) {
                          toast({
                            title: "Error",
                            description: error instanceof Error ? error.message : "Failed to load data",
                            variant: "destructive",
                          });
                        } finally {
                          setLoading(false);
                        }
                      };
                      loadAllData();
                    }}
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-muted/50"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-muted-foreground">Filter by Segments</h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setFilters({
                      category: 'all',
                      subcategory: 'all',
                      class: 'all',
                      subclass: 'all',
                      division: 'all',
                      productType: 'all'
                    })}
                    className="text-xs h-7 px-2"
                  >
                    Clear Filters
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Category</label>
                    <SearchableSelect
                      value={filters.category}
                      onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
                      options={filterOptions.categories || []}
                      placeholder="All Categories"
                      label="Category"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Sub Category</label>
                    <SearchableSelect
                      value={filters.subcategory}
                      onValueChange={(value) => setFilters(prev => ({ ...prev, subcategory: value }))}
                      options={filterOptions.subCategories || []}
                      placeholder="All Sub Categories"
                      label="Sub Category"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Class</label>
                    <SearchableSelect
                      value={filters.class}
                      onValueChange={(value) => setFilters(prev => ({ ...prev, class: value }))}
                      options={filterOptions.classes || []}
                      placeholder="All Classes"
                      label="Class"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Sub Class</label>
                    <SearchableSelect
                      value={filters.subclass}
                      onValueChange={(value) => setFilters(prev => ({ ...prev, subclass: value }))}
                      options={filterOptions.subClasses || []}
                      placeholder="All Sub Classes"
                      label="Sub Class"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Division</label>
                    <SearchableSelect
                      value={filters.division}
                      onValueChange={(value) => setFilters(prev => ({ ...prev, division: value }))}
                      options={filterOptions.divisions || []}
                      placeholder="All Divisions"
                      label="Division"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1 block">Product Type</label>
                    <SearchableSelect
                      value={filters.productType}
                      onValueChange={(value) => setFilters(prev => ({ ...prev, productType: value }))}
                      options={filterOptions.productTypes || []}
                      placeholder="All Product Types"
                      label="Product Type"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-background/60 backdrop-blur-sm shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Product Inventory
                <Badge variant="secondary" className="ml-auto">
                  {sortedProducts.length} Products
                </Badge>
                {selectedItems.size > 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBulkEditOpen(true);
                    }}
                    className="ml-2">
                    <Edit3 className="h-4 w-4 mr-1" />
                      Bulk Edit {selectedItems.size}
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            {/* Products Table */}
             {/* Top Pagination */}
             {!loading && totalPages > 1 && (
               <div className="px-6 py-4 border-t border-border/50 bg-muted/20">
                 <div className="flex items-center justify-center">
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
                       {/* Show first page */}
                       {currentPage > 3 && (
                         <>
                           <Button
                             key={1}
                             variant="ghost"
                             size="sm"
                             onClick={() => setCurrentPage(1)}
                             className="w-8 h-8 p-0"
                           >
                             1
                           </Button>
                           {currentPage > 4 && <span className="px-2 text-muted-foreground">...</span>}
                         </>
                       )}
                       
                       {/* Show pages around current page */}
                       {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                         const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                         const page = startPage + i;
                         if (page > totalPages) return null;
                         return (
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
                         );
                       })}
                       
                       {/* Show last page */}
                       {currentPage < totalPages - 2 && (
                         <>
                           {currentPage < totalPages - 3 && <span className="px-2 text-muted-foreground">...</span>}
                           <Button
                             key={totalPages}
                             variant="ghost"
                             size="sm"
                             onClick={() => setCurrentPage(totalPages)}
                             className="w-8 h-8 p-0"
                           >
                             {totalPages}
                           </Button>
                         </>
                       )}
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
                        <TableRow className="border-border/50 bg-muted/30 hover:bg-muted/50 border-b-2">
                        <TableHead className="px-2">
                            <Checkbox 
                              checked={isAllSelected}
                              onCheckedChange={handleSelectAll}
                            />
                        </TableHead>
                        {visibleColumns.map((column) => (
                          <TableHead 
                            key={column.key}
                              className="px-1 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors select-none"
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
                          <TableHead className="px-1 py-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                      <TableBody className="mt-2">
                       {paginatedProducts.map((product) => (
                         <TableRow 
                           key={product.sku}
                           className="border-border/50 hover:bg-muted/20 transition-colors border-b"
                         >
                           <TableCell className="px-2">
                             <Checkbox 
                               checked={selectedItems.has(product.sku)}
                               onCheckedChange={(checked) => handleSelectItem(product.sku, checked as boolean)}
                             />
                           </TableCell>
                           {visibleColumns.map((column) => (
                             <TableCell key={column.key} className="px-1 py-3 text-sm">
                                                            {column.key === 'status' ? (
                               product[column.key] ? (
                                 <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-700 px-3 py-1 text-xs font-medium">
                                   {product[column.key]}
                                 </Badge>
                               ) : ''
                             ) : column.key === 'producttype' ? (
                               product[column.key] ? (
                                 <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-green-800 dark:text-green-200 border-blue-200 dark:border-green-700 px-3 py-1 text-xs font-medium">
                                   {product[column.key]}
                                 </Badge>
                               ) : ''
                             ) : column.key === 'purchasecost' || column.key === 'mrp' ? (
                               <div className="text-right">
                                 {product[column.key] ? `${product[column.key]?.toFixed(2)}` : ''}
                               </div>
                             ) : column.key === 'shortdescription' ? (
                               <TooltipProvider>
                                 <Tooltip>
                                   <TooltipTrigger asChild>
                                     <span className="cursor-default truncate block max-w-[200px]">
                                       {product[column.key]}
                                     </span>
                                   </TooltipTrigger>
                                   <TooltipContent>
                                     <p className="max-w-xs">{product[column.key]}</p>
                                   </TooltipContent>
                                 </Tooltip>
                               </TooltipProvider>
                               ) : (
                                 product[column.key] || ''
                               )}
                             </TableCell>
                           ))}
                           <TableCell className="px-1 py-3">
                             <Button 
                               variant="secondary" 
                               size="sm"
                               onClick={() => openEditModal(product)}
                               className="bg-blue-100 dark:bg-profit-blue dark:text-white-900 border-blue-200 dark:border-white hover:bg-yellow-500 hover:text-yellow-800 dark:hover:bg-yellow-500 dark:hover:text-yellow-900"
                             >
                               <Edit3 className="h-2 w-2 mr-1" />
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
                        No catalog data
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
                     
                     <div className="flex items-center gap-1 overflow-x-auto max-w-[300px]">
                       {/* Show first page */}
                       {currentPage > 3 && (
                         <>
                           <Button
                             key={1}
                             variant="ghost"
                             size="sm"
                             onClick={() => setCurrentPage(1)}
                             className="w-8 h-8 p-0"
                           >
                             1
                           </Button>
                           {currentPage > 4 && <span className="px-2 text-muted-foreground">...</span>}
                         </>
                       )}
                       
                       {/* Show pages around current page */}
                       {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                         const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                         const page = startPage + i;
                         if (page > totalPages) return null;
                         return (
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
                         );
                       })}
                       
                       {/* Show last page */}
                       {currentPage < totalPages - 2 && (
                         <>
                           {currentPage < totalPages - 3 && <span className="px-2 text-muted-foreground">...</span>}
                           <Button
                             key={totalPages}
                             variant="ghost"
                             size="sm"
                             onClick={() => setCurrentPage(totalPages)}
                             className="w-8 h-8 p-0"
                           >
                             {totalPages}
                           </Button>
                         </>
                       )}
                     </div>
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
               )}
            </Card>
                 </div>
               </div>
             )}
       {/* Add Item Tab Content */}
       {activeTab === 'addItem' && (
         <div className="space-y-6">
           <div>
             <Card className="border-border/50 bg-background/60 backdrop-blur-sm shadow-lg">
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <Plus className="h-5 w-5 text-primary" />
                   Add New Product
                 </CardTitle>
               </CardHeader>
               <CardContent className="space-y-6">
                 {/* Required Fields */}
                 <div className="space-y-4">
                   <h3 className="text-lg font-semibold text-foreground">Required Fields</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label htmlFor="new-sku">SKU *</Label>
                       <Input
                         id="new-sku"
                         value={newProductForm.sku}
                         onChange={(e) => setNewProductForm(prev => ({ ...prev, sku: e.target.value }))}
                         placeholder="Enter SKU"
                         required
                       />
                     </div>
                     
                     <div className="space-y-2">
                       <Label htmlFor="new-asin">ASIN *</Label>
                       <Input
                         id="new-asin"
                         value={newProductForm.asin}
                         onChange={(e) => setNewProductForm(prev => ({ ...prev, asin: e.target.value }))}
                         placeholder="Enter ASIN"
                         required
                       />
                     </div>
                     
                     <div className="space-y-2">
                       <Label htmlFor="new-description">Short Description *</Label>
                       <Textarea
                         id="new-description"
                         value={newProductForm.shortdescription}
                         onChange={(e) => setNewProductForm(prev => ({ ...prev, shortdescription: e.target.value }))}
                         placeholder="Enter product description"
                         rows={3}
                         required
                       />
                     </div>
                     <div className="space-y-2">
                       <Label htmlFor="new-status">Status</Label>
                       <Select 
                         value={newProductForm.status} 
                         onValueChange={(value) => setNewProductForm(prev => ({ ...prev, status: value }))}>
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
                   </div>
                 </div>
                 
                 {/* Optional Fields */}
                 <div className="space-y-4">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-2">
                       <Label htmlFor="new-mrp">MRP</Label>
                       <Input
                         id="new-mrp"
                         type="number"
                         step="0.01"
                         value={newProductForm.mrp}
                         onChange={(e) => setNewProductForm(prev => ({ ...prev, mrp: e.target.value }))}
                         placeholder="Enter MRP"
                         className="text-right"
                       />
                     </div>
                     <div className="space-y-2">
                       <Label htmlFor="new-purchasecost">Purchase Cost</Label>
                       <Input
                         id="new-purchasecost"
                         type="number"
                         step="0.01"
                         value={newProductForm.purchasecost}
                         onChange={(e) => setNewProductForm(prev => ({ ...prev, purchasecost: e.target.value }))}
                         placeholder="Enter purchase cost"
                         className="text-right"
                       />
                     </div>
                     <div className="space-y-2">
                       <Label htmlFor="new-category">Category</Label>
                       <SearchableSelect 
                         value={newProductForm.category || "all"} 
                         onValueChange={(value) => setNewProductForm(prev => ({ ...prev, category: value === "all" ? "" : value }))} 
                         options={filterOptions.categories || []} 
                         placeholder="Select category" 
                         label="Category" 
                       />
                     </div>
                     
                     <div className="space-y-2">
                       <Label htmlFor="new-subcategory">Sub Category</Label>
                       <SearchableSelect 
                         value={newProductForm.subcategory || "all"} 
                         onValueChange={(value) => setNewProductForm(prev => ({ ...prev, subcategory: value === "all" ? "" : value }))} 
                         options={filterOptions.subCategories || []} 
                         placeholder="Select sub category" 
                         label="Sub Category" 
                       />
                      </div>
                      <div className="space-y-2">
                       <Label htmlFor="new-class">Class</Label>
                       <SearchableSelect 
                         value={newProductForm.class || "all"} 
                         onValueChange={(value) => setNewProductForm(prev => ({ ...prev, class: value === "all" ? "" : value }))} 
                         options={filterOptions.classes || []} 
                         placeholder="Select class" 
                         label="Class" 
                       />
                     </div>
                     <div className="space-y-2">
                       <Label htmlFor="new-subclass">Sub Class</Label>
                       <SearchableSelect 
                         value={newProductForm.subclass || "all"} 
                         onValueChange={(value) => setNewProductForm(prev => ({ ...prev, subclass: value === "all" ? "" : value }))} 
                         options={filterOptions.subClasses || []} 
                         placeholder="Select sub class" 
                         label="Sub Class" 
                       />
                     </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-division">Division</Label>
                        <SearchableSelect 
                         value={newProductForm.division || "all"} 
                         onValueChange={(value) => setNewProductForm(prev => ({ ...prev, division: value === "all" ? "" : value }))} 
                         options={filterOptions.divisions || []} 
                         placeholder="Select division" 
                         label="Division" 
                       />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-producttype">Product Type</Label>
                        <SearchableSelect 
                          value={newProductForm.producttype || "all"} 
                          onValueChange={(value) => setNewProductForm(prev => ({ ...prev, producttype: value === "all" ? "" : value }))} 
                          options={filterOptions.productTypes || []} 
                          placeholder="Select product type" 
                          label="Product Type" 
                        />
                      </div>
                   </div>
                 </div>
                 
                 {/* Form Actions */}
                 <div className="flex justify-end gap-3 pt-4 border-t">
                   <Button 
                     variant="outline" 
                     onClick={() => {
                       setNewProductForm({
                         sku: '',
                         asin: '',
                         shortdescription: '',
                         purchasecost: '',
                         mrp: '',
                         status: '',
                         category: '',
                         subcategory: '',
                         class: '',
                         subclass: '',
                         division: '',
                         producttype: ''
                       });
                     }}
                     disabled={addingProduct}
                   >
                     <X className="h-4 w-4 mr-1" />
                     Clear Form
                   </Button>
                   <Button 
                     onClick={handleAddProduct}
                     disabled={addingProduct || !newProductForm.sku || !newProductForm.asin || !newProductForm.shortdescription}
                     className="bg-primary hover:bg-primary/90"
                   >
                     <Plus className="h-4 w-4 mr-1" />
                     {addingProduct ? "Adding..." : "Add Product"}
                   </Button>
                 </div>
               </CardContent>
           </Card>
           </div>
         </div>
       )}
         </div>
       </main>
       
       {/* Edit Product Modal */}
       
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
            <>
             <div className="space-y-4 py-2 flex-1 overflow-y-auto">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <Label htmlFor="sku">SKU</Label>
                   <Input
                     id="sku"
                     value={editFormData.sku}
                     onChange={(e) => handleFormChange('sku', e.target.value)}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="asin">ASIN</Label>
                   <Input
                     id="asin"
                     disabled
                     value={editFormData.asin}
                      className="bg-muted"               
                   />
                 </div>
                 
                 <div className="space-y-2 md:col-span-2">
                   <Label htmlFor="description">Description</Label>
                   <Textarea
                     id="description"
                     value={editFormData.shortdescription}
                     onChange={(e) => handleFormChange('shortdescription', e.target.value)}
                     rows={3}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="purchaseCost">Purchase Cost</Label>
                   <Input
                     id="purchaseCost"
                     type="number"
                     step="0.01"
                     value={editFormData.purchasecost || ''}
                     onChange={(e) => handleFormChange('purchasecost', parseFloat(e.target.value) || 0)}
                     className="text-right"
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="mrp">MRP</Label>
                   <Input
                     id="mrp"
                     type="number"
                     step="0.01"
                     value={editFormData.mrp || ''}
                     onChange={(e) => handleFormChange('mrp', parseFloat(e.target.value) || 0)}
                     className="text-right"
                   />
                 </div>
                 
                 <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                    <SearchableSelect 
                      value={editFormData.category || "all"} 
                      onValueChange={(value) => handleFormChange("category", value === "all" ? "" : value)} 
                      options={filterOptions.categories || []} 
                      placeholder="Select category" 
                      label="Category" 
                    />
                  </div>
                 <div className="space-y-2">
                   <Label htmlFor="subcategory">Sub Category</Label>
                   <SearchableSelect 
                      value={editFormData.subcategory || "all"} 
                      onValueChange={(value) => handleFormChange("subcategory", value === "all" ? "" : value)} 
                      options={filterOptions.subCategories || []} 
                      placeholder="Select Sub category" 
                      label="Sub Category" 
                    />
                 </div>
                 <div className="space-y-2">
                 <Label htmlFor="class">Class</Label>
                 <SearchableSelect 
                      value={editFormData.class || "all"} 
                      onValueChange={(value) => handleFormChange("class", value === "all" ? "" : value)} 
                      options={filterOptions.classes || []} 
                      placeholder="Select Class" 
                      label="Class" 
                    />
                  </div>
                 <div className="space-y-2">
                   <Label htmlFor="subClass">Sub Class</Label>
                   <SearchableSelect 
                      value={editFormData.subclass || "all"} 
                      onValueChange={(value) => handleFormChange("subclass", value === "all" ? "" : value)} 
                      options={filterOptions.subClasses || []} 
                      placeholder="Select Sub Class" 
                      label="Sub Class" 
                    />
                 </div>
                 
                 <div className="space-y-2">
                   <Label htmlFor="division">Division</Label>
                   <SearchableSelect 
                      value={editFormData.division || "all"} 
                      onValueChange={(value) => handleFormChange("division", value === "all" ? "" : value)} 
                      options={filterOptions.subClasses || []} 
                      placeholder="Select Division" 
                      label="Division" 
                    />
                 </div>
                 <div className="space-y-2">
                   <Label htmlFor="producttype">Product Type</Label>
                   <SearchableSelect 
                      value={editFormData.producttype || "all"} 
                      onValueChange={(value) => handleFormChange("producttype", value === "all" ? "" : value)} 
                      options={filterOptions.productTypes || []} 
                      placeholder="Select Product Type" 
                      label="Product Type" 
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
            </>
           )}
        </DialogContent>
       </Dialog>
       
       {/* Bulk Edit Dialog */}
       <Dialog open={bulkEditOpen} onOpenChange={setBulkEditOpen}>
         <DialogContent className="w-96 max-h-[80vh] overflow-y-auto">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <Edit3 className="h-5 w-5" />
               Bulk Edit Products
               <Badge variant="secondary">{selectedItems.size} selected</Badge>
             </DialogTitle>
           </DialogHeader>
           
           <div className="space-y-4">
             <div className="space-y-3">
               <p className="text-sm text-muted-foreground">Select fields to be updated with same value for selected SKU:</p>
               
               <div className="grid grid-cols-2 gap-3">
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-category"
                     checked={bulkEditFields.has('category')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('category', checked as boolean)}
                   />
                   <label htmlFor="bulk-category" className="text-sm">Category</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-subcategory"
                     checked={bulkEditFields.has('subcategory')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('subcategory', checked as boolean)}
                   />
                   <label htmlFor="bulk-subcategory" className="text-sm">Sub Category</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-class"
                     checked={bulkEditFields.has('class')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('class', checked as boolean)}
                   />
                   <label htmlFor="bulk-class" className="text-sm">Class</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-producttype"
                     checked={bulkEditFields.has('producttype')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('producttype', checked as boolean)}
                   />
                   <label htmlFor="bulk-producttype" className="text-sm">Product Type</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-status"
                     checked={bulkEditFields.has('status')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('status', checked as boolean)}
                   />
                   <label htmlFor="bulk-status" className="text-sm">Status</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-purchasecost"
                     checked={bulkEditFields.has('purchasecost')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('purchasecost', checked as boolean)}
                   />
                   <label htmlFor="bulk-purchasecost" className="text-sm">Purchase Cost</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-mrp"
                     checked={bulkEditFields.has('mrp')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('mrp', checked as boolean)}
                   />
                   <label htmlFor="bulk-mrp" className="text-sm">MRP</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-subclass"
                     checked={bulkEditFields.has('subclass')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('subclass', checked as boolean)}
                   />
                   <label htmlFor="bulk-subclass" className="text-sm">Sub Class</label>
                 </div>
                 
                 <div className="flex items-center space-x-2">
                   <Checkbox
                     id="bulk-division"
                     checked={bulkEditFields.has('division')}
                     onCheckedChange={(checked) => handleBulkEditFieldToggle('division', checked as boolean)}
                   />
                   <label htmlFor="bulk-division" className="text-sm">Division</label>
                 </div>
               </div>
             </div>
             
             {bulkEditFields.size > 0 && (
               <div className="space-y-3">
                 <p className="text-sm text-muted-foreground">Enter new values:</p>
                 
                 {bulkEditFields.has('category') && (
                 <div className="space-y-2">
                     <Label htmlFor="bulk-category-value">Category</Label>
                     <Input
                       id="bulk-category-value"
                       value={bulkEditValues.category || ''}
                       onChange={(e) => handleBulkEditValueChange('category', e.target.value)}
                       placeholder="Enter new category"
                     />
                   </div>
                 )}
                 
                 {bulkEditFields.has('subcategory') && (
                   <div className="space-y-2">
                     <Label htmlFor="bulk-subcategory-value">Sub Category</Label>
                     <Input
                       id="bulk-subcategory-value"
                       value={bulkEditValues.subcategory || ''}
                       onChange={(e) => handleBulkEditValueChange('subcategory', e.target.value)}
                       placeholder="Enter new sub category"
                     />
                   </div>
                 )}
                 
                 {bulkEditFields.has('class') && (
                   <div className="space-y-2">
                     <Label htmlFor="bulk-class-value">Class</Label>
                     <Input
                       id="bulk-class-value"
                       value={bulkEditValues.class || ''}
                       onChange={(e) => handleBulkEditValueChange('class', e.target.value)}
                       placeholder="Enter new class"
                     />
                   </div>
                 )}
                 
                 {bulkEditFields.has('producttype') && (
                   <div className="space-y-2">
                     <Label htmlFor="bulk-producttype-value">Product Type</Label>
                     <Input
                       id="bulk-producttype-value"
                       value={bulkEditValues.producttype || ''}
                       onChange={(e) => handleBulkEditValueChange('producttype', e.target.value)}
                       placeholder="Enter new product type"
                     />
                   </div>
                 )}
                 
                 {bulkEditFields.has('status') && (
                   <div className="space-y-2">
                     <Label htmlFor="bulk-status-value">Status</Label>
                   <Select 
                       value={bulkEditValues.status || ''}
                       onValueChange={(value) => handleBulkEditValueChange('status', value)}
                   >
                     <SelectTrigger>
                         <SelectValue placeholder="Select status" />
                     </SelectTrigger>
                   </Select>
                 </div>
                 )}
                 
                 {bulkEditFields.has('purchasecost') && (
                 <div className="space-y-2">
                     <Label htmlFor="bulk-purchasecost-value">Purchase Cost</Label>
                   <Input
                       id="bulk-purchasecost-value"
                       type="number"
                       step="0.01"
                       value={bulkEditValues.purchasecost || ''}
                       onChange={(e) => handleBulkEditValueChange('purchasecost', e.target.value)}
                       placeholder="Enter new purchase cost"
                       className="text-right"
                   />
                 </div>
                 )}
                 
                 {bulkEditFields.has('mrp') && (
                 <div className="space-y-2">
                     <Label htmlFor="bulk-mrp-value">MRP</Label>
                   <Input
                       id="bulk-mrp-value"
                       type="number"
                       step="0.01"
                       value={bulkEditValues.mrp || ''}
                       onChange={(e) => handleBulkEditValueChange('mrp', e.target.value)}
                       placeholder="Enter new MRP"
                       className="text-right"
                   />
                 </div>
                 )}
                 
                 {bulkEditFields.has('subclass') && (
                 <div className="space-y-2">
                     <Label htmlFor="bulk-subclass-value">Sub Class</Label>
                   <Input
                       id="bulk-subclass-value"
                       value={bulkEditValues.subclass || ''}
                       onChange={(e) => handleBulkEditValueChange('subclass', e.target.value)}
                       placeholder="Enter new sub class"
                   />
                 </div>
                 )}
                 
                 {bulkEditFields.has('division') && (
                 <div className="space-y-2">
                     <Label htmlFor="bulk-division-value">Division</Label>
                   <Input
                       id="bulk-division-value"
                       value={bulkEditValues.division || ''}
                       onChange={(e) => handleBulkEditValueChange('division', e.target.value)}
                       placeholder="Enter new division"
                   />
                 </div>
                 )}
               </div>
             )}
               
               <div className="flex justify-end gap-3 pt-4 border-t">
                 <Button 
                   variant="outline" 
                 onClick={() => {
                   setBulkEditOpen(false);
                   setBulkEditFields(new Set());
                   setBulkEditValues({});
                 }}
                 disabled={bulkEditLoading}
               >
                   Cancel
                 </Button>
                 <Button 
                 onClick={handleBulkEditSave}
                 disabled={bulkEditLoading || bulkEditFields.size === 0}
                   className="bg-primary hover:bg-primary/90"
                 >
                 {bulkEditLoading ? "Updating..." : "Update Changes"}
                 </Button>
               </div>
             </div>
         </DialogContent>
        </Dialog>
      </div>
    );
  }

  