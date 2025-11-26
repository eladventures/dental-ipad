describe('Billing - Configuration', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/billing/configuration');
  });

  it('should load the configuration page', () => {
    cy.url().should('include', '/settings/billing/configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
