describe('LIS - Specimen ID Configuration', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/specimen-id-configuration');
  });

  it('should load the specimen ID configuration page', () => {
    cy.url().should('include', '/settings/lis/specimen-id-configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
