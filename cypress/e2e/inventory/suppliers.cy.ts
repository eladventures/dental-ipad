describe('Inventory - Suppliers', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/inventory/suppliers');
  });

  it('should load the suppliers page', () => {
    cy.url().should('include', '/settings/inventory/suppliers');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
