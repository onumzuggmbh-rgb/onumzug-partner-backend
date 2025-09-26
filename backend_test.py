import requests
import sys
import json
from datetime import datetime, timedelta
import uuid

class OnUmzugPartnerAPITester:
    def __init__(self, base_url="https://movers-hub-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.admin_token = None
        self.partner_token = None
        self.admin_user = None
        self.partner_user = None
        self.test_job_id = None
        self.test_message_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
    def make_request(self, method, endpoint, data=None, token=None, expected_status=200):
        """Make HTTP request with proper headers"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'
            
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)
            
            success = response.status_code == expected_status
            return success, response.json() if response.content else {}, response.status_code
            
        except Exception as e:
            return False, {"error": str(e)}, 0

    def test_admin_registration(self):
        """Test admin user registration"""
        admin_data = {
            "email": f"admin_{uuid.uuid4().hex[:8]}@onumzug.com",
            "password": "AdminPass123!",
            "full_name": "Test Admin",
            "role": "admin",
            "company_name": "On Umzug Management",
            "phone": "+49123456789"
        }
        
        success, response, status = self.make_request('POST', 'auth/register', admin_data, expected_status=200)
        
        if success and 'access_token' in response:
            self.admin_token = response['access_token']
            self.admin_user = response['user']
            self.log_test("Admin Registration", True)
            return True
        else:
            self.log_test("Admin Registration", False, f"Status: {status}, Response: {response}")
            return False

    def test_partner_registration(self):
        """Test partner user registration"""
        partner_data = {
            "email": f"partner_{uuid.uuid4().hex[:8]}@partner.com",
            "password": "PartnerPass123!",
            "full_name": "Test Partner",
            "role": "partner",
            "company_name": "Moving Partner GmbH",
            "phone": "+49987654321"
        }
        
        success, response, status = self.make_request('POST', 'auth/register', partner_data, expected_status=200)
        
        if success and 'access_token' in response:
            self.partner_token = response['access_token']
            self.partner_user = response['user']
            self.log_test("Partner Registration", True)
            return True
        else:
            self.log_test("Partner Registration", False, f"Status: {status}, Response: {response}")
            return False

    def test_admin_login(self):
        """Test admin login"""
        if not self.admin_user:
            self.log_test("Admin Login", False, "No admin user to test login")
            return False
            
        login_data = {
            "email": self.admin_user['email'],
            "password": "AdminPass123!"
        }
        
        success, response, status = self.make_request('POST', 'auth/login', login_data, expected_status=200)
        
        if success and 'access_token' in response:
            self.log_test("Admin Login", True)
            return True
        else:
            self.log_test("Admin Login", False, f"Status: {status}, Response: {response}")
            return False

    def test_partner_login(self):
        """Test partner login"""
        if not self.partner_user:
            self.log_test("Partner Login", False, "No partner user to test login")
            return False
            
        login_data = {
            "email": self.partner_user['email'],
            "password": "PartnerPass123!"
        }
        
        success, response, status = self.make_request('POST', 'auth/login', login_data, expected_status=200)
        
        if success and 'access_token' in response:
            self.log_test("Partner Login", True)
            return True
        else:
            self.log_test("Partner Login", False, f"Status: {status}, Response: {response}")
            return False

    def test_get_current_user(self):
        """Test getting current user info"""
        # Test admin
        success, response, status = self.make_request('GET', 'auth/me', token=self.admin_token)
        admin_success = success and response.get('role') == 'admin'
        self.log_test("Get Current User (Admin)", admin_success, f"Status: {status}" if not admin_success else "")
        
        # Test partner
        success, response, status = self.make_request('GET', 'auth/me', token=self.partner_token)
        partner_success = success and response.get('role') == 'partner'
        self.log_test("Get Current User (Partner)", partner_success, f"Status: {status}" if not partner_success else "")
        
        return admin_success and partner_success

    def test_create_job_admin(self):
        """Test job creation by admin"""
        job_data = {
            "title": "Test Moving Job",
            "description": "Moving from Berlin to Munich",
            "client_name": "John Doe",
            "client_email": "john.doe@example.com",
            "client_phone": "+49123456789",
            "moving_date": (datetime.now() + timedelta(days=7)).isoformat(),
            "from_address": "Berlin, Germany",
            "to_address": "Munich, Germany",
            "estimated_price": 1500.00
        }
        
        success, response, status = self.make_request('POST', 'jobs', job_data, token=self.admin_token, expected_status=200)
        
        if success and 'id' in response:
            self.test_job_id = response['id']
            self.log_test("Create Job (Admin)", True)
            return True
        else:
            self.log_test("Create Job (Admin)", False, f"Status: {status}, Response: {response}")
            return False

    def test_create_job_partner_forbidden(self):
        """Test that partner cannot create jobs"""
        job_data = {
            "title": "Unauthorized Job",
            "description": "This should fail",
            "client_name": "Test Client",
            "client_email": "test@example.com",
            "client_phone": "+49123456789",
            "moving_date": (datetime.now() + timedelta(days=7)).isoformat(),
            "from_address": "Test Address",
            "to_address": "Test Destination"
        }
        
        success, response, status = self.make_request('POST', 'jobs', job_data, token=self.partner_token, expected_status=403)
        
        if status == 403:
            self.log_test("Create Job Forbidden (Partner)", True)
            return True
        else:
            self.log_test("Create Job Forbidden (Partner)", False, f"Expected 403, got {status}")
            return False

    def test_get_jobs_admin(self):
        """Test getting jobs as admin (should see all jobs)"""
        success, response, status = self.make_request('GET', 'jobs', token=self.admin_token)
        
        if success and isinstance(response, list):
            self.log_test("Get Jobs (Admin)", True, f"Found {len(response)} jobs")
            return True
        else:
            self.log_test("Get Jobs (Admin)", False, f"Status: {status}, Response: {response}")
            return False

    def test_get_jobs_partner(self):
        """Test getting jobs as partner (should see only assigned jobs)"""
        success, response, status = self.make_request('GET', 'jobs', token=self.partner_token)
        
        if success and isinstance(response, list):
            # Partner should see empty list initially (no jobs assigned)
            self.log_test("Get Jobs (Partner)", True, f"Found {len(response)} assigned jobs")
            return True
        else:
            self.log_test("Get Jobs (Partner)", False, f"Status: {status}, Response: {response}")
            return False

    def test_assign_job_to_partner(self):
        """Test assigning job to partner"""
        if not self.test_job_id or not self.partner_user:
            self.log_test("Assign Job to Partner", False, "Missing job ID or partner user")
            return False
            
        success, response, status = self.make_request(
            'POST', 
            f'jobs/{self.test_job_id}/assign/{self.partner_user["id"]}', 
            token=self.admin_token,
            expected_status=200
        )
        
        if success:
            self.log_test("Assign Job to Partner", True)
            return True
        else:
            self.log_test("Assign Job to Partner", False, f"Status: {status}, Response: {response}")
            return False

    def test_update_job_status_partner(self):
        """Test partner updating job status"""
        if not self.test_job_id:
            self.log_test("Update Job Status (Partner)", False, "Missing job ID")
            return False
            
        update_data = {"status": "in_progress"}
        
        success, response, status = self.make_request(
            'PUT', 
            f'jobs/{self.test_job_id}', 
            update_data, 
            token=self.partner_token,
            expected_status=200
        )
        
        if success and response.get('status') == 'in_progress':
            self.log_test("Update Job Status (Partner)", True)
            return True
        else:
            self.log_test("Update Job Status (Partner)", False, f"Status: {status}, Response: {response}")
            return False

    def test_get_partners_admin(self):
        """Test getting partners list as admin"""
        success, response, status = self.make_request('GET', 'partners', token=self.admin_token)
        
        if success and isinstance(response, list):
            self.log_test("Get Partners (Admin)", True, f"Found {len(response)} partners")
            return True
        else:
            self.log_test("Get Partners (Admin)", False, f"Status: {status}, Response: {response}")
            return False

    def test_get_partners_partner_forbidden(self):
        """Test that partner cannot access partners list"""
        success, response, status = self.make_request('GET', 'partners', token=self.partner_token, expected_status=403)
        
        if status == 403:
            self.log_test("Get Partners Forbidden (Partner)", True)
            return True
        else:
            self.log_test("Get Partners Forbidden (Partner)", False, f"Expected 403, got {status}")
            return False

    def test_send_message(self):
        """Test sending message from admin to partner"""
        if not self.partner_user:
            self.log_test("Send Message", False, "No partner user available")
            return False
            
        message_data = {
            "recipient_id": self.partner_user['id'],
            "subject": "Test Message",
            "content": "This is a test message from admin to partner."
        }
        
        success, response, status = self.make_request('POST', 'messages', message_data, token=self.admin_token)
        
        if success and 'id' in response:
            self.test_message_id = response['id']
            self.log_test("Send Message", True)
            return True
        else:
            self.log_test("Send Message", False, f"Status: {status}, Response: {response}")
            return False

    def test_get_messages(self):
        """Test getting messages"""
        # Test admin getting messages
        success, response, status = self.make_request('GET', 'messages', token=self.admin_token)
        admin_success = success and isinstance(response, list)
        self.log_test("Get Messages (Admin)", admin_success, f"Found {len(response) if admin_success else 0} messages")
        
        # Test partner getting messages
        success, response, status = self.make_request('GET', 'messages', token=self.partner_token)
        partner_success = success and isinstance(response, list)
        self.log_test("Get Messages (Partner)", partner_success, f"Found {len(response) if partner_success else 0} messages")
        
        return admin_success and partner_success

    def test_analytics_admin(self):
        """Test analytics dashboard for admin"""
        success, response, status = self.make_request('GET', 'analytics/dashboard', token=self.admin_token)
        
        expected_keys = ['total_jobs', 'pending_jobs', 'completed_jobs', 'total_partners', 'completion_rate']
        has_all_keys = all(key in response for key in expected_keys) if success else False
        
        if success and has_all_keys:
            self.log_test("Analytics Dashboard (Admin)", True, f"Analytics: {response}")
            return True
        else:
            self.log_test("Analytics Dashboard (Admin)", False, f"Status: {status}, Missing keys or error")
            return False

    def test_analytics_partner_forbidden(self):
        """Test that partner cannot access analytics"""
        success, response, status = self.make_request('GET', 'analytics/dashboard', token=self.partner_token, expected_status=403)
        
        if status == 403:
            self.log_test("Analytics Forbidden (Partner)", True)
            return True
        else:
            self.log_test("Analytics Forbidden (Partner)", False, f"Expected 403, got {status}")
            return False

    def test_unauthorized_access(self):
        """Test accessing protected endpoints without token"""
        endpoints = ['auth/me', 'jobs', 'partners', 'messages', 'analytics/dashboard']
        
        all_forbidden = True
        for endpoint in endpoints:
            success, response, status = self.make_request('GET', endpoint, expected_status=401)
            if status != 401:
                all_forbidden = False
                print(f"   Endpoint {endpoint} returned {status} instead of 401")
        
        self.log_test("Unauthorized Access Protection", all_forbidden)
        return all_forbidden

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting On Umzug Partner Platform API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Authentication Tests
        print("\n📝 Authentication Tests")
        if not self.test_admin_registration():
            print("❌ Admin registration failed - stopping tests")
            return False
            
        if not self.test_partner_registration():
            print("❌ Partner registration failed - stopping tests")
            return False
            
        self.test_admin_login()
        self.test_partner_login()
        self.test_get_current_user()
        
        # Authorization Tests
        print("\n🔒 Authorization Tests")
        self.test_unauthorized_access()
        
        # Job Management Tests
        print("\n💼 Job Management Tests")
        self.test_create_job_admin()
        self.test_create_job_partner_forbidden()
        self.test_get_jobs_admin()
        self.test_get_jobs_partner()
        self.test_assign_job_to_partner()
        self.test_update_job_status_partner()
        
        # Partner Management Tests
        print("\n👥 Partner Management Tests")
        self.test_get_partners_admin()
        self.test_get_partners_partner_forbidden()
        
        # Messaging Tests
        print("\n💬 Messaging Tests")
        self.test_send_message()
        self.test_get_messages()
        
        # Analytics Tests
        print("\n📊 Analytics Tests")
        self.test_analytics_admin()
        self.test_analytics_partner_forbidden()
        
        # Final Results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed! Backend API is working correctly.")
            return True
        else:
            failed_tests = self.tests_run - self.tests_passed
            print(f"⚠️  {failed_tests} test(s) failed. Please check the issues above.")
            return False

def main():
    tester = OnUmzugPartnerAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())