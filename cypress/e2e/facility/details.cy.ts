describe('Facility - Details', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/facility/details');
  });

  it('should load the facility details page', () => {
    cy.url().should('include', '/settings/facility/details');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
