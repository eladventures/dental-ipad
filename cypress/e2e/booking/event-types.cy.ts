describe('Booking - Event Types', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/booking/event-types');
  });

  it('should load the event types page', () => {
    cy.url().should('include', '/settings/booking/event-types');
  });
});
