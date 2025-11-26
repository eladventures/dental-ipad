describe('Inventory - Adjustment Reasons', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/inventory/adjustment-reasons');
  });

  it('should load the adjustment reasons page', () => {
    cy.url().should('include', '/settings/inventory/adjustment-reasons');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
