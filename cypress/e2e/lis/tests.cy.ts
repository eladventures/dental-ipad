describe('LIS - Tests', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/tests');
  });

  it('should load the tests page', () => {
    cy.url().should('include', '/settings/lis/tests');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
