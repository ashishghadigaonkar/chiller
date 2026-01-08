import pandas as pd
import openpyxl
from typing import Dict, List, Any, Optional
import io
from datetime import datetime

class ExcelParser:
    """Parse chiller plant Excel/CSV files"""
    
    def __init__(self):
        self.sheet_types = {
            'chiller': ['ch', 'chiller'],
            'pump': ['pump'],
            'cooling_tower': ['ct', 'cooling tower', 'tower'],
            'consumption': ['consumption', 'energy'],
            'baseline': ['baseline', 'm&v', 'mv'],
            'roi': ['roi', 'financial', 'payback'],
            'spc': ['spc', 'ifplv', 'iplv']
        }
    
    def detect_sheet_type(self, sheet_name: str) -> Optional[str]:
        """Auto-detect sheet type based on name"""
        sheet_lower = sheet_name.lower()
        
        for sheet_type, keywords in self.sheet_types.items():
            if any(keyword in sheet_lower for keyword in keywords):
                return sheet_type
        
        return 'unknown'
    
    def parse_excel(self, file_content: bytes, filename: str) -> Dict[str, Any]:
        """Parse Excel file and extract data
        
        Returns:
            Dictionary with parsed data by sheet type
        """
        result = {
            'filename': filename,
            'upload_time': datetime.utcnow().isoformat(),
            'sheets': {},
            'summary': {}
        }
        
        try:
            # Try reading as Excel
            if filename.endswith('.csv'):
                df = pd.read_csv(io.BytesIO(file_content))
                result['sheets']['data'] = self._process_dataframe(df, 'data')
                result['summary']['total_records'] = len(df)
            else:
                # Read Excel with all sheets
                excel_file = pd.ExcelFile(io.BytesIO(file_content))
                total_records = 0
                
                for sheet_name in excel_file.sheet_names:
                    df = pd.read_excel(excel_file, sheet_name=sheet_name)
                    sheet_type = self.detect_sheet_type(sheet_name)
                    
                    processed_data = self._process_dataframe(df, sheet_type)
                    result['sheets'][sheet_name] = {
                        'type': sheet_type,
                        'data': processed_data,
                        'records': len(processed_data) if isinstance(processed_data, list) else 0
                    }
                    
                    total_records += len(processed_data) if isinstance(processed_data, list) else 0
                
                result['summary']['total_sheets'] = len(excel_file.sheet_names)
                result['summary']['total_records'] = total_records
                result['summary']['sheets_by_type'] = {
                    k: len([s for s in result['sheets'].values() if s['type'] == k])
                    for k in self.sheet_types.keys()
                }
        
        except Exception as e:
            result['error'] = str(e)
            result['status'] = 'failed'
            return result
        
        result['status'] = 'success'
        return result
    
    def _process_dataframe(self, df: pd.DataFrame, sheet_type: str) -> List[Dict[str, Any]]:
        """Process and normalize dataframe"""
        # Drop rows that are completely empty
        df = df.dropna(how='all')
        
        # Find header row (first row with most non-null values)
        if len(df) > 0:
            # Reset index and use first row as header if needed
            df = df.reset_index(drop=True)
        
        # Convert to list of dictionaries
        # Replace NaN with None for JSON serialization
        records = df.where(pd.notnull(df), None).to_dict(orient='records')
        
        return records
    
    def extract_plant_data(self, parsed_data: Dict[str, Any]) -> Dict[str, Any]:
        """Extract and structure plant data for analysis
        
        Returns:
            Structured plant data with chillers, pumps, towers, etc.
        """
        plant_data = {
            'chillers': [],
            'pumps': [],
            'cooling_towers': [],
            'consumption': [],
            'baseline': [],
            'metadata': {
                'upload_time': parsed_data.get('upload_time'),
                'filename': parsed_data.get('filename')
            }
        }
        
        sheets = parsed_data.get('sheets', {})
        
        for sheet_name, sheet_data in sheets.items():
            sheet_type = sheet_data.get('type')
            records = sheet_data.get('data', [])
            
            if sheet_type == 'chiller':
                plant_data['chillers'].extend(self._extract_chiller_data(records, sheet_name))
            elif sheet_type == 'pump':
                plant_data['pumps'].extend(self._extract_pump_data(records, sheet_name))
            elif sheet_type == 'cooling_tower':
                plant_data['cooling_towers'].extend(self._extract_tower_data(records, sheet_name))
            elif sheet_type == 'consumption':
                plant_data['consumption'].extend(records)
            elif sheet_type == 'baseline':
                plant_data['baseline'].extend(records)
        
        return plant_data
    
    def _extract_chiller_data(self, records: List[Dict], chiller_name: str) -> List[Dict[str, Any]]:
        """Extract chiller-specific data"""
        extracted = []
        
        for record in records:
            # Try to extract common chiller fields
            try:
                data = {
                    'name': chiller_name,
                    'timestamp': record.get('timestamp') or record.get('date') or datetime.utcnow().isoformat(),
                    'load_rt': self._safe_float(record.get('load') or record.get('rt') or record.get('tons')),
                    'kw': self._safe_float(record.get('kw') or record.get('power')),
                    'chws': self._safe_float(record.get('chws') or record.get('supply_temp')),
                    'chwr': self._safe_float(record.get('chwr') or record.get('return_temp')),
                    'status': record.get('status', 'running')
                }
                
                # Calculate kW/TR if both available
                if data['load_rt'] and data['kw'] and data['load_rt'] > 0:
                    data['kw_tr'] = round(data['kw'] / data['load_rt'], 3)
                
                extracted.append(data)
            except Exception:
                continue
        
        return extracted
    
    def _extract_pump_data(self, records: List[Dict], pump_name: str) -> List[Dict[str, Any]]:
        """Extract pump data"""
        extracted = []
        
        for record in records:
            try:
                data = {
                    'name': pump_name,
                    'timestamp': record.get('timestamp') or datetime.utcnow().isoformat(),
                    'kw': self._safe_float(record.get('kw') or record.get('power')),
                    'flow': self._safe_float(record.get('flow')),
                    'status': record.get('status', 'running')
                }
                extracted.append(data)
            except Exception:
                continue
        
        return extracted
    
    def _extract_tower_data(self, records: List[Dict], tower_name: str) -> List[Dict[str, Any]]:
        """Extract cooling tower data"""
        extracted = []
        
        for record in records:
            try:
                data = {
                    'name': tower_name,
                    'timestamp': record.get('timestamp') or datetime.utcnow().isoformat(),
                    'kw': self._safe_float(record.get('kw') or record.get('fan_power')),
                    'wbt': self._safe_float(record.get('wbt') or record.get('wet_bulb')),
                    'status': record.get('status', 'running')
                }
                extracted.append(data)
            except Exception:
                continue
        
        return extracted
    
    def _safe_float(self, value: Any) -> Optional[float]:
        """Safely convert value to float"""
        if value is None:
            return None
        try:
            return float(value)
        except (ValueError, TypeError):
            return None
