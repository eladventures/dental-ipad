describe('Inventory - Configuration', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/inventory/configuration');
  });

  it('should load the inventory configuration page', () => {
    cy.url().should('include', '/settings/inventory/configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
