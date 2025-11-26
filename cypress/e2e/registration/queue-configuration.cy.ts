describe('Registration - Queue Configuration', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/queue-configuration');
  });

  it('should load the queue configuration page', () => {
    cy.url().should('include', '/settings/registration/queue-configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
