describe('Inventory - Stock Rooms', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/inventory/stock-rooms');
  });

  it('should load the stock rooms page', () => {
    cy.url().should('include', '/settings/inventory/stock-rooms');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
