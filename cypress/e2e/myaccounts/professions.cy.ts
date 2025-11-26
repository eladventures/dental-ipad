describe('My Accounts - Professions', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/accounts/profile/professions');
  });

  it('should load the professions page', () => {
    cy.url().should('include', '/settings/accounts/profile/professions');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
