describe('EMR - Prescriptions', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/emr/prescription-configuration');
  });

  it('should load the prescription configuration page', () => {
    cy.url().should('include', '/settings/emr/prescription-configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
