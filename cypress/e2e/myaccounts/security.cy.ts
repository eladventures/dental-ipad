describe('My Accounts - Security', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/accounts/security');
  });

  it('should load the security page', () => {
    cy.url().should('include', '/settings/accounts/security');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
