export type ChartType = "bar" | "line" | "area" | "pie" | "scatter" | "table";

export type JoinAggregation = "sum" | "avg" | "max" | "min" | "count";

export interface JoinConfig {
  leftTable: string;
  rightTable: string;
  leftKey: string;
  rightKey: string;
  xCol: string;
  yCol: string;
  agg: JoinAggregation;
  leftColumns: string[];
  rightColumns: string[];
}

export interface VisualConfig {
  xField?: string;
  yField?: string;
  labelField?: string;
  valueField?: string;
  aggregation?: JoinAggregation;
  join?: JoinConfig;
}

export interface VisualLayout {
  colStart?: number;
  colSpan: number;
  height: number;
}

export interface Visual {
  id: string;
  type: ChartType;
  title: string;
  library: string;
  dataSource: string;
  config: VisualConfig;
  layout?: VisualLayout;
}
