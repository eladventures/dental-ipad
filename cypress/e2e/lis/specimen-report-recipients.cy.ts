describe('LIS - Specimen Report Recipients', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/lis/specimen-report-recipients');
  });

  it('should load the specimen report recipients page', () => {
    cy.url().should('include', '/settings/lis/specimen-report-recipients');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
