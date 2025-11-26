describe('LIS - Packages', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/packages');
  });

  it('should load the packages page', () => {
    cy.url().should('include', '/settings/lis/packages');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
