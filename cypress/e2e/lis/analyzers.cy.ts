describe('LIS - Analyzers', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/analyzers');
  });

  it('should load the analyzers page', () => {
    cy.url().should('include', '/settings/lis/analyzers');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
