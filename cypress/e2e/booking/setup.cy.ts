describe('Booking - Setup', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/booking/setup');
  });

  it('should load the booking setup page', () => {
    cy.url().should('include', '/settings/booking/setup');
  });
});
