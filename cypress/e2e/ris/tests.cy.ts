describe('RIS - Tests', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/ris/tests');
  });

  it('should load the tests page', () => {
    cy.url().should('include', '/settings/ris/tests');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
