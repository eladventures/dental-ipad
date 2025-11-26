describe('Facility - Members', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/facility/members');
  });

  it('should load the members page', () => {
    cy.url().should('include', '/settings/facility/members');
  });
});
