describe('Facility - Branches', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/facility/branches');
  });

  it('should load the branches page', () => {
    cy.url().should('include', '/settings/facility/branches');
  });
});
