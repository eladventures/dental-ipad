<script setup lang="ts">
import { AnalyticsTab } from '@lfh/ui/components/dashboard/analytics';
import { useAnalytics } from '#/composables/analytics';

const {
  dateRange,

  patientSexDistributionData,
  patientAgeSummaryData,
  patientTopDiagnosisData,
  patientDispositionSummaryData,
  patientVisitSummaryData,

  totalGrossRevenue,
  totalNetRevenue,
  totalTransactions,
  totalOutstandingPayments,
  operationalExpenses,
  revenuePerDepartment,
  revenueByServices,
  paymentMethods,
  servicesVSProducts,
  distributionOfServices,

  testsVolume,
  testsCompleted,
  testsPending,
  testsTurnaroundTime,
  testsTopPerformed,
  testsTopSendOuts,
  testsSummary,

  totalImagingVolume,
  totalImagingCompleted,
  totalImagingPending,
  totalImagingTurnaroundTime,
  totalImagingTopPerformed,
  totalImagingTopSendOuts,
  totalImagingSummary,

  stockAvailability,
  lowStock,
  expiringItems,

  patientVisitSummary,
  topProductsSold,
  topSuppliesUsed,
  leastProductsSold,
  leastSuppliesUsed,

  staffAttendanceRate,
  staffProductivityData,
} = useAnalytics();

const onDateRangeChange = range => {
  if (!range?.start || !range.end) return;
  dateRange.value = range;
};
</script>

<template>
  <AnalyticsTab
    v-model:date-range="dateRange"
    clinic-tab-title="Clinic"
    :patient-sex-distribution-data="patientSexDistributionData"
    :patient-age-summary-data="patientAgeSummaryData"
    :patient-top-diagnosis-data="patientTopDiagnosisData"
    :patient-disposition-summary-data="patientDispositionSummaryData"
    :patient-visit-summary-data="patientVisitSummaryData"
    :total-gross-revenue="totalGrossRevenue"
    :total-net-revenue="totalNetRevenue"
    :total-transactions="totalTransactions"
    :total-outstanding-payments="totalOutstandingPayments"
    :operational-expenses="operationalExpenses"
    :revenue-per-department="revenuePerDepartment"
    :revenue-by-services="revenueByServices"
    :payment-methods="paymentMethods"
    :services-v-s-products="servicesVSProducts"
    :distribution-of-services="distributionOfServices"
    :tests-volume="testsVolume"
    :tests-completed="testsCompleted"
    :tests-pending="testsPending"
    :tests-turnaround-time="testsTurnaroundTime"
    :tests-top-performed="testsTopPerformed"
    :tests-top-send-outs="testsTopSendOuts"
    :tests-summary="testsSummary"
    :total-imaging-volume="totalImagingVolume"
    :total-imaging-completed="totalImagingCompleted"
    :total-imaging-pending="totalImagingPending"
    :total-imaging-turnaround-time="totalImagingTurnaroundTime"
    :total-imaging-top-performed="totalImagingTopPerformed"
    :total-imaging-top-send-outs="totalImagingTopSendOuts"
    :total-imaging-summary="totalImagingSummary"
    :stock-availability="stockAvailability"
    :low-stock="lowStock"
    :expiring-items="expiringItems"
    :patient-visit-summary="patientVisitSummary"
    :top-products-sold="topProductsSold"
    :top-supplies-used="topSuppliesUsed"
    :least-products-sold="leastProductsSold"
    :least-supplies-used="leastSuppliesUsed"
    :staff-attendance-rate="staffAttendanceRate"
    :staff-productivity-data="staffProductivityData"
    @date-change="onDateRangeChange"
  />
</template>
