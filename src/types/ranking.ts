export interface RankingDataResponse {
  success: boolean;
  message: string;
  data: {
    ranking_data: RankingDataItem[];
    filters: FilterOptions;
    date_info: DateInfo;
    metadata: Metadata;
  };
  isLiveData?: boolean;
}

export interface RankingDataItem {
  sku: string;
  asin: string;
  main_category: string;
  sub_category: string;
  
  // Weekly columns
  main_category_rank_current_week?: number | string;
  main_category_rank_last_week?: number | string;
  main_category_rank_2_weeks_ago?: number | string;
  main_category_rank_3_weeks_ago?: number | string;
  sub_category_rank_current_week?: number | string;
  sub_category_rank_last_week?: number | string;
  sub_category_rank_2_weeks_ago?: number | string;
  sub_category_rank_3_weeks_ago?: number | string;
  
  // Today mode columns (uses current date as reference)
  main_category_rank_today?: number | string;
  main_category_rank_yesterday?: number | string;
  main_category_rank_2_days_ago?: number | string;
  main_category_rank_3_days_ago?: number | string;
  main_category_rank_4_days_ago?: number | string;
  main_category_rank_5_days_ago?: number | string;
  main_category_rank_6_days_ago?: number | string;
  sub_category_rank_today?: number | string;
  sub_category_rank_yesterday?: number | string;
  sub_category_rank_2_days_ago?: number | string;
  sub_category_rank_3_days_ago?: number | string;
  sub_category_rank_4_days_ago?: number | string;
  sub_category_rank_5_days_ago?: number | string;
  sub_category_rank_6_days_ago?: number | string;
  
  // Daily mode columns (uses selected date as reference)
  main_category_rank_selected_date?: number | string;
  main_category_rank_1_day_ago?: number | string;
  main_category_rank_2_days_ago?: number | string;
  main_category_rank_3_days_ago?: number | string;
  main_category_rank_4_days_ago?: number | string;
  main_category_rank_5_days_ago?: number | string;
  main_category_rank_6_days_ago?: number | string;
  sub_category_rank_selected_date?: number | string;
  sub_category_rank_1_day_ago?: number | string;
  sub_category_rank_2_days_ago?: number | string;
  sub_category_rank_3_days_ago?: number | string;
  sub_category_rank_4_days_ago?: number | string;
  sub_category_rank_5_days_ago?: number | string;
  sub_category_rank_6_days_ago?: number | string;
  
  // Trend fields (shared across all modes)
  main_cat_trend_arrow?: 'up' | 'down' | 'stable';
  main_cat_trend_value?: number;
  sub_cat_trend_arrow?: 'up' | 'down' | 'stable';
  sub_cat_trend_value?: number;
}

export interface FilterOptions {
  main_categories: string[];
  sub_categories: string[];
}

export interface DateInfo {
  date_range: 'weekly' | 'today' | 'daily';
  reference_date: string;
  columns: DateColumn[];
}

export interface DateColumn {
  date: string;
  display: string;
  label: string;
}

export interface Metadata {
  total_columns: number;
  total_records: number;
  org_code: string;
  main_category_filter: string;
  sub_category_filter: string;
}

export interface SortConfig {
  key: string;
  direction: 'default' | 'asc' | 'desc';
}

export interface RankingFilters {
  dateRange: 'weekly' | 'today' | 'daily';
  dateFilter?: Date;
  mainCategories: string[];
  subCategories: string[];
  searchTerm: string;
}
