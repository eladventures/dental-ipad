describe('Registration - Queue Boards', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/queue-boards');
  });

  it('should load the queue boards page', () => {
    cy.url().should('include', '/settings/registration/queue-boards');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
