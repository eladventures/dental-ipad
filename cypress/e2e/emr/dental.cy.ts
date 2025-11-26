describe('EMR - Dental', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/emr/dental-statuses');
  });

  it('should load the dental statuses page', () => {
    cy.url().should('include', '/settings/emr/dental-statuses');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
