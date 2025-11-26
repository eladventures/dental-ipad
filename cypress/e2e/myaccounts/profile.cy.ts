describe('My Accounts - Profile', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/accounts/profile');
  });

  it('should load the profile page', () => {
    cy.url().should('include', '/settings/accounts/profile');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
