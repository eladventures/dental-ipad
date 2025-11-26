import { startOfDay, endOfDay, subDays } from 'date-fns';
import { ref, computed, readonly } from 'vue';
import { watchDebounced } from '@vueuse/core';
import { useSdk } from '@lfh/sdk/core';
import { useQuery } from '@tanstack/vue-query';
import { useActiveOrganization } from '@lfh/sdk/organizations';

export function useAnalytics(opts?: any) {
  opts = Object.assign({}, opts);

  // defaults to past 30 days
  const dateRange = ref({
    start: subDays(startOfDay(new Date()), 30).toISOString().split('T')[0],
    end: endOfDay(new Date()).toISOString().split('T')[0],
  });
  const dateRangeAdjusted = computed(() => ({
    start: startOfDay(new Date(dateRange.value.start)),
    end: endOfDay(new Date(dateRange.value.end)),
  }));
  const dateRangeQueryOp = computed(() => ({
    $gte: dateRangeAdjusted.value.start.getTime(),
    $lte: dateRangeAdjusted.value.end.getTime(),
  }));

  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();

  // Clinic Tab Data
  const { data: patientSexDistributionData } = useQuery({
    queryKey: ['patient-sex-distribution', dateRangeAdjusted],
    queryFn: async () => {
      const query = {
        $aggregate: 'patient-sex-distribution',
        facility: activeOrganization.value.id,
        createdAt: dateRangeQueryOp.value,
      };
      const res = await sdk.get('medical-encounters', query);
      const map = res.reduce(
        (acc, r) => {
          acc.male += r.male || 0;
          acc.female += r.female || 0;
          acc.unknown += r.unknown || 0;
          return acc;
        },
        { male: 0, female: 0, unknown: 0 },
      );
      return [
        { name: 'Male', total: map.male },
        { name: 'Female', total: map.female },
        { name: 'Unknown', total: map.unknown },
      ];
    },
  });
  const { data: patientAgeSummaryData } = useQuery({
    queryKey: ['patient-age-summary', dateRangeAdjusted],
    queryFn: async () => {
      const query = {
        $aggregate: {
          type: 'patient-age-group-distribution',
          ageInterval: 5,
        },
        facility: activeOrganization.value.id,
        createdAt: dateRangeQueryOp.value,
      };
      const res = await sdk.get('medical-encounters', query);
      return Object.entries(
        res.reduce((acc, r) => {
          Object.entries(r).forEach(([key, value]) => {
            if (key === 'date') return;
            acc[key] = (acc[key] || 0) + value;
          });
          return acc;
        }, {}),
      ).map(([name, total]) => ({ name, total }));
    },
  });
  // TODO: make backend aggregation
  const patientTopDiagnosisData = ref([
    { name: 'Diagnosis 1', count: 50 },
    { name: 'Diagnosis 2', count: 52 },
    { name: 'Diagnosis 3', count: 19 },
    { name: 'Diagnosis 4', count: 35 },
    { name: 'Diagnosis 5', count: 28 },
    { name: 'Diagnosis 6', count: 42 },
    { name: 'Diagnosis 7', count: 23 },
    { name: 'Diagnosis 8', count: 31 },
    { name: 'Diagnosis 9', count: 17 },
    { name: 'Diagnosis 10', count: 39 },
  ]);
  // TODO: make backend aggregation
  const patientDispositionSummaryData = ref([
    { name: 'Follow-up', count: 50 },
    { name: 'Discharged', count: 5 },
  ]);
  const { data: patientVisitSummaryData } = useQuery({
    queryKey: ['patient-visit-summary', dateRangeAdjusted],
    queryFn: async () => {
      const query = {
        $aggregate: 'return-type',
        facility: activeOrganization.value.id,
        createdAt: dateRangeQueryOp.value,
      };
      const res = await sdk.get('medical-encounters', query);
      return [
        { name: 'New', count: res.firstTime },
        { name: 'Returning', count: res.returning },
      ];
    },
  });

  // Billing Tab Data
  // TODO: make backend aggregation
  const totalGrossRevenue = ref(150000);
  // TODO: make backend aggregation
  const totalNetRevenue = ref(120000);
  // TODO: make backend aggregation
  const totalTransactions = ref(500);
  // TODO: make backend aggregation
  const totalOutstandingPayments = ref(30000);
  // TODO: make backend aggregation
  const operationalExpenses = ref(60000);
  // NOTE: we don't have data for this
  const revenuePerDepartment = ref([
    { name: 'Cardiology', amount: 45000 },
    { name: 'Neurology', amount: 32000 },
    { name: 'Orthopedics', amount: 28000 },
    { name: 'Pediatrics', amount: 20000 },
    { name: 'General', amount: 25000 },
  ]);
  // NOTE: we don't have data for this
  const revenueByServices = ref([
    { name: 'Consultations', amount: 55000 },
    { name: 'Procedures', amount: 40000 },
    { name: 'Tests', amount: 25000 },
    { name: 'Medications', amount: 15000 },
    { name: 'Other', amount: 15000 },
  ]);
  const { data: paymentMethods } = useQuery({
    queryKey: ['payment-methods', dateRangeAdjusted],
    queryFn: async () => {
      const query = {
        $aggregate: 'payment-method-name-total-distribution',
        facility: activeOrganization.value.id,
        createdAt: dateRangeQueryOp.value,
      };
      const res = await sdk.get('billing-payments', query);
      return res.map(r => ({
        name: r.paymentMethodName,
        amount: r.amount,
      }));
    },
  });
  const { data: servicesVSProducts } = useQuery({
    queryKey: ['services-vs-products', dateRangeAdjusted],
    queryFn: async () => {
      const query = {
        $aggregate: 'item-type-total-distribution',
        facility: activeOrganization.value.id,
        createdAt: dateRangeQueryOp.value,
        itemType: { $in: ['inventory-variant', 'service'] },
      };
      const res = await sdk.get('billing-payments', query);
      return res.map(r => ({
        name: r.itemType === 'service' ? 'Services' : 'Products',
        count: r.amount,
      }));
    },
  });
  // NOTE: we don't have data for this
  const distributionOfServices = ref([
    { name: 'Primary Care', count: 150 },
    { name: 'Specialist Care', count: 100 },
    { name: 'Diagnostics', count: 120 },
    { name: 'Procedures', count: 80 },
    { name: 'Follow-ups', count: 50 },
  ]);

  // Laboratory Tab Data
  // NOTE: we don't have data for this
  const testsVolume = ref(450);
  // TODO: make backend aggregation
  const testsCompleted = ref(380);
  // TODO: make backend aggregation
  const testsPending = ref(70);
  // TODO: make backend aggregation
  const testsTurnaroundTime = ref(45.5); // in minutes
  // TODO: make backend aggregation
  const testsTopPerformed = ref([
    { name: 'CBC', count: 120 },
    { name: 'CMP', count: 85 },
    { name: 'Lipid Panel', count: 60 },
    { name: 'HbA1c', count: 45 },
    { name: 'Urinalysis', count: 40 },
    { name: 'Thyroid Panel', count: 30 },
  ]);
  // TODO: make backend aggregation
  const testsTopSendOuts = ref([
    { name: 'Genetic Testing', count: 25 },
    { name: 'Specialized Immunology', count: 18 },
    { name: 'Toxicology', count: 15 },
    { name: 'Infectious Disease PCR', count: 12 },
    { name: 'Autoimmune Panel', count: 10 },
  ]);
  // TODO: make backend aggregation
  const testsSummary = ref([
    { date: 'Mon', completed: 75, pending: 15, failed: 5 },
    { date: 'Tue', completed: 82, pending: 10, failed: 3 },
    { date: 'Wed', completed: 68, pending: 20, failed: 7 },
    { date: 'Thu', completed: 90, pending: 12, failed: 2 },
    { date: 'Fri', completed: 65, pending: 13, failed: 4 },
  ]);

  // Imaging Tab Data
  // TODO: make backend aggregation
  const totalImagingVolume = ref(320);
  // TODO: make backend aggregation
  const totalImagingCompleted = ref(280);
  // TODO: make backend aggregation
  const totalImagingPending = ref(40);
  // TODO: make backend aggregation
  const totalImagingTurnaroundTime = ref(60.2); // in minutes
  // TODO: make backend aggregation
  const totalImagingTopPerformed = ref([
    { name: 'X-Ray', count: 95 },
    { name: 'Ultrasound', count: 78 },
    { name: 'CT Scan', count: 55 },
    { name: 'MRI', count: 40 },
    { name: 'Mammogram', count: 30 },
    { name: 'Echocardiogram', count: 22 },
  ]);
  // TODO: make backend aggregation
  const totalImagingTopSendOuts = ref([
    { name: 'PET Scan', count: 18 },
    { name: 'Nuclear Medicine', count: 15 },
    { name: 'Interventional Radiology', count: 12 },
    { name: 'Bone Density', count: 10 },
    { name: 'Fluoroscopy', count: 8 },
  ]);
  // TODO: make backend aggregation
  const totalImagingSummary = ref([
    { date: 'Mon', completed: 55, pending: 8, failed: 2 },
    { date: 'Tue', completed: 60, pending: 7, failed: 1 },
    { date: 'Wed', completed: 52, pending: 12, failed: 3 },
    { date: 'Thu', completed: 65, pending: 6, failed: 2 },
    { date: 'Fri', completed: 48, pending: 7, failed: 1 },
  ]);

  // Inventory Tab Data
  const stockAvailability = ref(85); // percentage
  // TODO: make backend aggregation
  const lowStock = ref(18);
  // TODO: make backend aggregation
  const expiringItems = ref(12);
  // TODO: make backend aggregation
  const patientVisitSummary = ref([
    { date: '2023-01-01', count: 45 },
    { date: '2023-01-02', count: 52 },
    { date: '2023-01-03', count: 48 },
    { date: '2023-01-04', count: 60 },
    { date: '2023-01-05', count: 55 },
    { date: '2023-01-06', count: 30 },
    { date: '2023-01-07', count: 25 },
  ]);
  // TODO: make backend aggregation
  const topProductsSold = ref([
    { name: 'Pain Relievers', count: 145 },
    { name: 'Antibiotics', count: 120 },
    { name: 'Vitamins', count: 95 },
    { name: 'Bandages', count: 80 },
    { name: 'Cold Medicine', count: 75 },
  ]);
  // TODO: make backend aggregation
  const topSuppliesUsed = ref([
    { name: 'Gloves', count: 250 },
    { name: 'Syringes', count: 180 },
    { name: 'Gauze', count: 150 },
    { name: 'Disinfectants', count: 120 },
    { name: 'IV Sets', count: 90 },
  ]);
  // TODO: make backend aggregation
  const leastProductsSold = ref([
    { name: 'Specialized Braces', count: 5 },
    { name: 'Prescription Eyewear', count: 8 },
    { name: 'Hearing Aid Batteries', count: 10 },
    { name: 'Specialty Creams', count: 12 },
    { name: 'Foot Care Products', count: 15 },
  ]);
  // TODO: make backend aggregation
  const leastSuppliesUsed = ref([
    { name: 'Specialty Catheters', count: 3 },
    { name: 'Surgical Lasers', count: 5 },
    { name: 'ECG Electrodes', count: 8 },
    { name: 'Cast Materials', count: 10 },
    { name: 'Surgical Staplers', count: 12 },
  ]);

  // Staff Tab Data
  // TODO: make backend aggregation
  const staffAttendanceRate = ref(92); // percentage
  // TODO: make backend aggregation
  const staffProductivityData = ref([
    { name: 'Dr. Johnson', count: 28 },
    { name: 'Dr. Smith', count: 24 },
    { name: 'Dr. Garcia', count: 22 },
    { name: 'Dr. Chen', count: 20 },
    { name: 'Dr. Patel', count: 18 },
    { name: 'Nurse Williams', count: 32 },
    { name: 'Nurse Brown', count: 30 },
    { name: 'Nurse Davis', count: 26 },
  ]);

  const onRefetch = async () =>
    Promise.allSettled([
      // TODO: implement
    ]).then(res => {
      const errors = res.filter(r => r.status === 'error').map(r => r.reason);
      if (!errors?.length) return;
      console.error('Failed to fetch analytics:', errors);
    });
  watchDebounced(dateRangeAdjusted, onRefetch, {
    debounce: 300,
    immediate: true,
  });

  return {
    dateRange,

    patientSexDistributionData: readonly(patientSexDistributionData),
    patientAgeSummaryData: readonly(patientAgeSummaryData),
    patientTopDiagnosisData: readonly(patientTopDiagnosisData),
    patientDispositionSummaryData: readonly(patientDispositionSummaryData),
    patientVisitSummaryData: readonly(patientVisitSummaryData),

    totalGrossRevenue: readonly(totalGrossRevenue),
    totalNetRevenue: readonly(totalNetRevenue),
    totalTransactions: readonly(totalTransactions),
    totalOutstandingPayments: readonly(totalOutstandingPayments),
    operationalExpenses: readonly(operationalExpenses),
    revenuePerDepartment: readonly(revenuePerDepartment),
    revenueByServices: readonly(revenueByServices),
    paymentMethods: readonly(paymentMethods),
    servicesVSProducts: readonly(servicesVSProducts),
    distributionOfServices: readonly(distributionOfServices),

    testsVolume: readonly(testsVolume),
    testsCompleted: readonly(testsCompleted),
    testsPending: readonly(testsPending),
    testsTurnaroundTime: readonly(testsTurnaroundTime),
    testsTopPerformed: readonly(testsTopPerformed),
    testsTopSendOuts: readonly(testsTopSendOuts),
    testsSummary: readonly(testsSummary),

    totalImagingVolume: readonly(totalImagingVolume),
    totalImagingCompleted: readonly(totalImagingCompleted),
    totalImagingPending: readonly(totalImagingPending),
    totalImagingTurnaroundTime: readonly(totalImagingTurnaroundTime),
    totalImagingTopPerformed: readonly(totalImagingTopPerformed),
    totalImagingTopSendOuts: readonly(totalImagingTopSendOuts),
    totalImagingSummary: readonly(totalImagingSummary),

    stockAvailability: readonly(stockAvailability),
    lowStock: readonly(lowStock),
    expiringItems: readonly(expiringItems),

    patientVisitSummary: readonly(patientVisitSummary),
    topProductsSold: readonly(topProductsSold),
    topSuppliesUsed: readonly(topSuppliesUsed),
    leastProductsSold: readonly(leastProductsSold),
    leastSuppliesUsed: readonly(leastSuppliesUsed),

    staffAttendanceRate: readonly(staffAttendanceRate),
    staffProductivityData: readonly(staffProductivityData),
  };
}
