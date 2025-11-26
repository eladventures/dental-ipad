import { ref } from 'vue';
import { useRouter } from 'vue-router';

interface Clinic {
  id: string;
  name: string;
  address?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

const clinics = ref<Clinic[]>([]);
const currentClinic = ref<Clinic | null>(null);
const currentUser = ref<User | null>(null);

export function useAuth() {
  const router = useRouter();

  /**
   * Fetch current user info
   */
  async function fetchUser() {
    try {
      // TODO: Replace with actual API call
      // const response = await sdk.service('users').get('me');
      // currentUser.value = response;

      // Mock data for now
      currentUser.value = {
        id: '1',
        name: 'Dr. Juan dela Cruz',
        email: 'juan@clinic.com',
        role: 'Dentist',
        avatarUrl: undefined,
      };
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  }

  /**
   * Fetch list of clinics/organizations for the current user
   */
  async function fetchClinics() {
    try {
      // TODO: Replace with actual API call
      // const response = await sdk.service('users').get('me/organizations');
      // clinics.value = response.data;

      // Mock data for now
      clinics.value = [
        { id: '1', name: 'Main Dental Clinic', address: '123 Main St, Manila' },
        { id: '2', name: 'Downtown Dental', address: '456 Downtown Ave, Makati' },
        { id: '3', name: 'Eastside Dental Care', address: '789 East Road, Quezon City' },
      ];

      // Set current clinic from localStorage or first clinic
      const storedClinicId = localStorage.getItem('current_clinic_id');
      if (storedClinicId) {
        currentClinic.value = clinics.value.find(c => c.id === storedClinicId) || clinics.value[0];
      } else {
        currentClinic.value = clinics.value[0];
      }
    } catch (error) {
      console.error('Failed to fetch clinics:', error);
    }
  }

  /**
   * Switch to a different clinic context
   */
  async function switchClinic(clinicId: string) {
    try {
      // TODO: Replace with actual API call
      // await sdk.service('auth').create({ action: 'switch-organization', organizationId: clinicId });

      // Mock implementation
      const clinic = clinics.value.find(c => c.id === clinicId);
      if (!clinic) throw new Error('Clinic not found');

      currentClinic.value = clinic;
      localStorage.setItem('current_clinic_id', clinicId);

      // Invalidate TanStack Query cache
      // queryClient.invalidateQueries();

      // Show success toast
      // toast.success(`Switched to ${clinic.name}`);

      // Navigate to home to refresh data
      router.push('/');
    } catch (error: any) {
      console.error('Failed to switch clinic:', error);
      // toast.error('Failed to switch clinics. Try again.');
      throw error;
    }
  }

  /**
   * Verify JWT token validity
   */
  async function verifyToken(): Promise<boolean> {
    const token = localStorage.getItem('jwt_token');
    if (!token) return false;

    try {
      // TODO: Replace with actual API call
      // await sdk.service('auth').get('verify');

      // Mock: assume token is valid for now
      return true;
    } catch (error) {
      // Token invalid, try refresh
      return await refreshToken();
    }
  }

  /**
   * Refresh JWT token using refresh token
   */
  async function refreshToken(): Promise<boolean> {
    const refreshTokenValue = localStorage.getItem('refresh_token');
    if (!refreshTokenValue) return false;

    try {
      // TODO: Replace with actual API call
      // const response = await sdk.service('auth').create({
      //   action: 'refresh',
      //   refreshToken: refreshTokenValue
      // });
      // localStorage.setItem('jwt_token', response.token);
      // localStorage.setItem('refresh_token', response.refreshToken);

      // Mock: assume refresh succeeds
      return true;
    } catch (error) {
      // Refresh failed, logout
      logout();
      return false;
    }
  }

  /**
   * Logout user
   */
  function logout() {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('current_clinic_id');
    currentClinic.value = null;
    currentUser.value = null;
    router.push('/login');
  }

  return {
    currentUser,
    clinics,
    currentClinic,
    fetchUser,
    fetchClinics,
    switchClinic,
    verifyToken,
    refreshToken,
    logout,
  };
}
