describe('Inventory - Product Types', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/inventory/product-types');
  });

  it('should load the product types page', () => {
    cy.url().should('include', '/settings/inventory/product-types');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
