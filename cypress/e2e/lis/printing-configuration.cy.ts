describe('LIS - Printing Configuration', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/printing-configuration');
  });

  it('should load the printing configuration page', () => {
    cy.url().should('include', '/settings/lis/printing-configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
