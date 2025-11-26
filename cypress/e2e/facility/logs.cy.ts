describe('Facility - Logs', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/facility/logs');
  });

  it('should load the logs page', () => {
    cy.url().should('include', '/settings/facility/logs');
  });
});
