describe('EMR - Templates', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/emr/form-templates');
  });

  it('should load the templates page', () => {
    cy.url().should('include', '/settings/emr/form-templates');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
