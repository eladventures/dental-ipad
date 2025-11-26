describe('LIS - Templates', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/templates');
  });

  it('should load the templates page', () => {
    cy.url().should('include', '/settings/lis/templates');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
