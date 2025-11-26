describe('EMR - Configuration', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/emr/configuration');
  });

  it('should load the EMR configuration page', () => {
    cy.url().should('include', '/settings/emr/configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
