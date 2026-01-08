import requests
import sys
import json
from datetime import datetime

class ChillerDashboardAPITester:
    def __init__(self, base_url="https://cooldash.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status=200, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Array with ' + str(len(response_data)) + ' items'}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append(f"{name}: Expected {expected_status}, got {response.status_code}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append(f"{name}: {str(e)}")
            return False, {}

    def test_kpi_endpoints(self):
        """Test KPI related endpoints"""
        print("\n" + "="*50)
        print("TESTING KPI ENDPOINTS")
        print("="*50)
        
        # Test current KPIs
        success, data = self.run_test("Current KPIs", "GET", "api/kpis/current")
        if success and data:
            # Validate structure
            required_keys = ['timestamp', 'total_rt', 'plant_kw', 'plant_kw_tr', 'plant_cop', 'chillers']
            missing_keys = [key for key in required_keys if key not in data]
            if missing_keys:
                print(f"   ⚠️  Missing keys: {missing_keys}")
            else:
                print(f"   ✅ All required KPI keys present")
                print(f"   📊 Total RT: {data.get('total_rt')}, Plant kW: {data.get('plant_kw')}")
                
                # Check chillers data
                chillers = data.get('chillers', [])
                print(f"   🏭 Found {len(chillers)} chillers")
                for chiller in chillers:
                    print(f"      - {chiller.get('name')}: {chiller.get('status')} ({chiller.get('loading_percent')}% load)")

        # Test historical KPIs
        success, data = self.run_test("Historical KPIs (24h)", "GET", "api/kpis/history", params={'hours': 24})
        if success and data:
            print(f"   📈 Historical data points: {len(data)}")

    def test_optimization_endpoints(self):
        """Test optimization related endpoints"""
        print("\n" + "="*50)
        print("TESTING OPTIMIZATION ENDPOINTS")
        print("="*50)
        
        success, data = self.run_test("Optimization Recommendation", "GET", "api/optimization/recommend")
        if success and data:
            required_keys = ['recommended_sequence', 'current_sequence', 'energy_penalty_percent']
            missing_keys = [key for key in required_keys if key not in data]
            if missing_keys:
                print(f"   ⚠️  Missing keys: {missing_keys}")
            else:
                print(f"   ✅ All required optimization keys present")
                print(f"   ⚡ Energy penalty: {data.get('energy_penalty_percent')}%")
                print(f"   💰 Cost penalty: ${data.get('cost_penalty', 0):.2f}")

    def test_baseline_endpoints(self):
        """Test baseline and M&V endpoints"""
        print("\n" + "="*50)
        print("TESTING BASELINE & M&V ENDPOINTS")
        print("="*50)
        
        # Test baseline comparison
        success, data = self.run_test("Baseline Comparison (30 days)", "GET", "api/baseline/comparison", params={'days': 30})
        if success and data:
            print(f"   📊 Baseline comparison data points: {len(data)}")
            if data:
                sample = data[0]
                print(f"   📈 Sample data keys: {list(sample.keys())}")

        # Test baseline summary
        success, data = self.run_test("Baseline Summary", "GET", "api/baseline/summary")
        if success and data:
            required_keys = ['total_savings_kwh', 'avg_savings_percent', 'total_cost_savings']
            missing_keys = [key for key in required_keys if key not in data]
            if missing_keys:
                print(f"   ⚠️  Missing keys: {missing_keys}")
            else:
                print(f"   ✅ All required baseline summary keys present")
                print(f"   💡 Total savings: {data.get('total_savings_kwh')} kWh ({data.get('avg_savings_percent')}%)")

    def test_financial_endpoints(self):
        """Test financial analysis endpoints"""
        print("\n" + "="*50)
        print("TESTING FINANCIAL ENDPOINTS")
        print("="*50)
        
        # Test financial metrics
        success, data = self.run_test("Financial Metrics", "GET", "api/financial/metrics")
        if success and data:
            required_keys = ['total_investment', 'annual_savings', 'simple_payback', 'irr']
            missing_keys = [key for key in required_keys if key not in data]
            if missing_keys:
                print(f"   ⚠️  Missing keys: {missing_keys}")
            else:
                print(f"   ✅ All required financial keys present")
                print(f"   💰 Investment: ${data.get('total_investment'):,}, Payback: {data.get('simple_payback')} years")

        # Test cashflow
        success, data = self.run_test("Cashflow (10 years)", "GET", "api/financial/cashflow", params={'years': 10})
        if success and data:
            print(f"   📈 Cashflow data points: {len(data)}")

    def test_alerts_endpoints(self):
        """Test alerts endpoints"""
        print("\n" + "="*50)
        print("TESTING ALERTS ENDPOINTS")
        print("="*50)
        
        success, data = self.run_test("Active Alerts", "GET", "api/alerts/active")
        if success:
            print(f"   🚨 Active alerts: {len(data)}")
            for alert in data:
                print(f"      - {alert.get('type')}: {alert.get('message')}")

    def test_settings_endpoints(self):
        """Test settings endpoints"""
        print("\n" + "="*50)
        print("TESTING SETTINGS ENDPOINTS")
        print("="*50)
        
        success, data = self.run_test("Threshold Settings", "GET", "api/settings/thresholds")
        if success and data:
            print(f"   ⚙️  Settings keys: {list(data.keys())}")

    def test_upload_endpoints(self):
        """Test upload endpoints"""
        print("\n" + "="*50)
        print("TESTING UPLOAD ENDPOINTS")
        print("="*50)
        
        success, data = self.run_test("Get Uploads", "GET", "api/uploads")
        if success:
            print(f"   📁 Upload history: {len(data)} items")

    def test_export_endpoints(self):
        """Test export endpoints"""
        print("\n" + "="*50)
        print("TESTING EXPORT ENDPOINTS")
        print("="*50)
        
        success, data = self.run_test("Export KPIs", "GET", "api/export/kpis")
        if success and data:
            print(f"   📊 Export KPIs: {data.get('filename', 'No filename')}")

        success, data = self.run_test("Export Baseline", "GET", "api/export/baseline")
        if success and data:
            print(f"   📈 Export Baseline: {data.get('filename', 'No filename')}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Chiller Dashboard API Tests")
        print(f"🌐 Base URL: {self.base_url}")
        
        # Run all test suites
        self.test_kpi_endpoints()
        self.test_optimization_endpoints()
        self.test_baseline_endpoints()
        self.test_financial_endpoints()
        self.test_alerts_endpoints()
        self.test_settings_endpoints()
        self.test_upload_endpoints()
        self.test_export_endpoints()

        # Print final results
        print("\n" + "="*60)
        print("FINAL TEST RESULTS")
        print("="*60)
        print(f"📊 Tests passed: {self.tests_passed}/{self.tests_run}")
        
        if self.failed_tests:
            print(f"\n❌ Failed tests:")
            for failure in self.failed_tests:
                print(f"   - {failure}")
        else:
            print(f"\n✅ All tests passed!")

        return self.tests_passed == self.tests_run

def main():
    tester = ChillerDashboardAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())