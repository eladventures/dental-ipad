describe('Booking - Schedules', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/booking/schedules');
  });

  it('should load the schedules page', () => {
    cy.url().should('include', '/settings/booking/schedules');
  });
});
